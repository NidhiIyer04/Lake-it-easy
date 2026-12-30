// Surfaces for the village: soft clay, painted rock and grass, and the wooden signs.
import {
  CanvasTexture,
  Color,
  DoubleSide,
  Group,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three';
import { mixed } from './kit.js';

export const NOISE = `
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=mat2(.8,.6,-.6,.8)*p*2.03+3.1;a*=.5;}return v;}`;

// shared by every surface, so changing the hour or season changes all of them
export const mood = {
  rim: { value: new Color('#fff') },
  rimPower: { value: 0.4 },
  snow: { value: 0 },
  grass: { value: new Color() },
  bloom: { value: new Color() },
  stoneA: { value: new Color() },
  stoneB: { value: new Color() },
};

// snow settles on whatever faces up
const SNOW = `{float up=inverseTransformDirection(normal,viewMatrix).y;
  float s=smoothstep(.45,.75,up+(n(vW.xz*5.)-.5)*.35)*snow;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,1.)*diffuse,s);}`;
// The red of the vertex colour holds the height of this step's edge, so grass can spill over it.
const LAND = `{vec3 nw=inverseTransformDirection(normal,viewMatrix);
  float below=vColor.r*20.-vW.y,a=vW.x*.9+vW.z*.6;
  float strata=n(vec2(a*.45,vW.y*2.6+n(vec2(a*.8,1.))*1.2)),grain=fbm(vec2(a*2.2,vW.y*3.4));
  vec3 rock=mix(stoneA,stoneB,smoothstep(.2,.8,strata*.6+grain*.5));
  rock*=1.-.3*smoothstep(.56,.72,n(vec2(a*3.1,vW.y*.9+4.)));
  rock*=mix(1.,.62,smoothstep(1.2,3.4,below));
  float spill=.12+.62*pow(n(vec2(a*2.6,vColor.r*50.)),2.)+.14*n(vec2(a*9.,3.));
  rock*=mix(.6,1.,smoothstep(0.,.32,below-spill));
  float patch_=fbm(vW.xz*1.1+2.);
  vec3 green=grass*mix(.8,1.16,patch_)*mix(.92,1.06,n(vW.xz*14.));
  vec2 c=floor(vW.xz*4.5);float r=h(c),d=length(fract(vW.xz*4.5)-vec2(.3+h(c+3.)*.4,.3+h(c+9.)*.4));
  green=mix(green,bloom,step(.8,r)*smoothstep(.17,.1,d)*(1.-snow*.8));
  float top=smoothstep(.5,.7,nw.y);
  vec3 k=mix(rock,green*mix(1.,.78,smoothstep(0.,.5,below)),max(top,1.-smoothstep(spill-.03,spill+.03,below)));
  k=mix(k,vec3(.84,.9,1.),snow*.72*top*smoothstep(.3,.55,patch_+.12));
  diffuseColor.rgb=k*diffuse;}`;

export function clay({ snow = false, land = false, ...rest } = {}) {
  const m = new MeshLambertMaterial({ vertexColors: true, ...rest });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, mood);
    s.vertexShader = s.vertexShader
      .replace('void main() {', 'varying vec3 vW;\nvoid main() {')
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;',
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        'void main() {',
        `varying vec3 vW;uniform vec3 rim,grass,bloom,stoneA,stoneB;uniform float rimPower,snow;${NOISE}\nvoid main() {`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>\n${land ? LAND : snow ? SNOW : ''}`,
      )
      .replace(
        '#include <opaque_fragment>',
        `outgoingLight+=rim*rimPower*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.)*(.35+.65*diffuseColor.rgb);\n#include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => (land ? 'land' : snow ? 'snow' : 'clay');
  return m;
}

// ---- a wooden board with a painted name
const UNIT = 150; // canvas pixels for one step of the village
const FONT = (px) => `700 ${px}px Gaegu, "Gowun Dodum", cursive`;
function lines(g, text, most) {
  if (g.measureText(text).width <= most) return [text];
  const words = text.split(' ');
  let best = null;
  for (let i = 1; i < words.length; i++) {
    const two = [words.slice(0, i).join(' '), words.slice(i).join(' ')],
      w = Math.max(...two.map((t) => g.measureText(t).width));
    if (!best || w < best[0]) best = [w, two];
  }
  const cut = (t) => {
    if (g.measureText(t).width <= most) return t;
    while (t.length > 1 && g.measureText(t + '…').width > most) t = t.slice(0, -1);
    return t.trimEnd() + '…';
  };
  return (best ? best[1] : [text]).map(cut);
}
export function sign(most = 3) {
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    group = new Group(),
    front = new MeshBasicMaterial({ transparent: true, side: DoubleSide }),
    back = new MeshBasicMaterial({ transparent: true, color: '#3a2340' }),
    face = new Mesh(new PlaneGeometry(1, 1), front),
    edge = new Mesh(new PlaneGeometry(1, 1), back);
  edge.position.set(0.02, -0.055, -0.03);
  group.add(edge, face);
  let now = '';
  return {
    group,
    front,
    size: [1, 1],
    write(text, note, on, size = 0.47) {
      const key = [text, note, on, document.fonts?.check(FONT(20)) ?? true].join('|');
      if (key === now) return;
      now = key;
      const px = size * UNIT;
      g.font = FONT(px);
      const say = lines(g, text, most * UNIT),
        small = px * 0.78,
        wide = Math.max(...say.map((t) => g.measureText(t).width));
      g.font = FONT(small);
      const extra = note ? g.measureText(note).width + px * 0.4 : 0,
        w = Math.ceil(wide + extra + px * 0.95),
        h = Math.ceil(say.length * px * 0.86 + px * 0.52);
      c.width = w;
      c.height = h;
      const wood = on ? '#f6d59c' : '#7d5560',
        ink = on ? '#4a2540' : '#fff1dc';
      // a board with slightly uneven ends
      g.beginPath();
      g.moveTo(9, 5);
      g.lineTo(w - 12, 3);
      g.quadraticCurveTo(w - 2, 4, w - 3, 13);
      g.lineTo(w - 5, h - 11);
      g.quadraticCurveTo(w - 5, h - 3, w - 14, h - 3);
      g.lineTo(12, h - 5);
      g.quadraticCurveTo(3, h - 5, 4, h - 14);
      g.lineTo(2, 13);
      g.quadraticCurveTo(2, 5, 9, 5);
      g.closePath();
      const f = g.createLinearGradient(0, 0, 0, h);
      f.addColorStop(0, mixed(wood, '#ffffff', on ? 0.35 : 0.14));
      f.addColorStop(0.25, wood);
      f.addColorStop(1, mixed(wood, '#4a2340', on ? 0.16 : 0.3));
      g.fillStyle = f;
      g.fill();
      g.save();
      g.clip();
      g.strokeStyle = on ? '#b9784e33' : '#2f1a3440';
      g.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const y = ((i + 0.6) / 7) * h;
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(w * 0.3, y - 7 + ((i * 5) % 11), w * 0.6, y + 8 - ((i * 7) % 12), w, y + 2);
        g.stroke();
      }
      g.restore();
      g.fillStyle = on ? '#a9683f' : '#d9b7a0';
      for (const x of [px * 0.21, w - px * 0.21])
        g.fillRect(Math.round(x - 2.5), Math.round(h / 2 - 2.5), 5, 5);
      g.fillStyle = ink;
      g.textBaseline = 'middle';
      g.textAlign = 'center';
      g.font = FONT(px);
      const mid = (w - extra) / 2;
      say.forEach((t, i) =>
        g.fillText(t, mid, h / 2 + (i - (say.length - 1) / 2) * px * 0.86 + px * 0.03),
      );
      if (note) {
        g.font = FONT(small);
        g.globalAlpha = 0.85;
        g.textAlign = 'right';
        g.fillText(note, w - px * 0.45, h / 2 + px * 0.05);
        g.globalAlpha = 1;
      }
      const map = new CanvasTexture(c);
      map.colorSpace = SRGBColorSpace;
      map.minFilter = LinearFilter;
      map.generateMipmaps = false;
      front.map?.dispose();
      front.map = back.map = map;
      front.needsUpdate = back.needsUpdate = true;
      this.size = [w / UNIT, h / UNIT];
      face.scale.set(...this.size, 1);
      edge.scale.set(...this.size, 1);
    },
  };
}
