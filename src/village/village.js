// The village on the lake. The page hands it a plain description of the day and gets back
// where each thing is on screen, so the buttons over it stay ordinary HTML.
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  Fog,
  Group,
  HemisphereLight,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  OrthographicCamera,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  ShaderMaterial,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { ball, box, cone, cyl, dome, join, mixed, part, ring, rnd } from './kit.js';
import { plan } from './buildings.js';

const TIMES = {
  night: {
    sky: ['#15123a', '#4b3180', '#c96f93'],
    water: '#231d52',
    sun: ['#b9b8ff', 1.5],
    fill: ['#9a8cff', '#40234f', 1.25],
    dim: '#7468a0',
    stars: 1,
  },
  dusk: {
    sky: ['#33256b', '#b8567f', '#ffbd86'],
    water: '#4c2f66',
    sun: ['#ffb27d', 2.3],
    fill: ['#e7a4d0', '#55305f', 1.35],
    dim: '#93799f',
    stars: 0.5,
  },
  dawn: {
    sky: ['#7d8fd6', '#eeb0c8', '#ffe6c4'],
    water: '#8493c4',
    sun: ['#ffe0bd', 2.2],
    fill: ['#fff0f5', '#a183a8', 1.6],
    dim: '#b9aec6',
    stars: 0,
  },
  day: {
    sky: ['#4fa5d6', '#a2d8e6', '#fff0d2'],
    water: '#4f9fb5',
    sun: ['#fff4da', 2.6],
    fill: ['#eafaff', '#9caa9a', 1.6],
    dim: '#b7bccb',
    stars: 0,
  },
};
const LAND = {
  winter: ['#9dbfb0', '#dfe9ea', '#c8d9e0'],
  spring: ['#93bf82', '#f3a9bf', '#f8cbd6'],
  summer: ['#8dbb6c', '#e6a45c', '#7fb36a'],
  monsoon: ['#5fa377', '#4f936f', '#79b98a'],
  autumn: ['#b2a860', '#e08a4c', '#d4654a'],
};

const NOISE = `
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=mat2(.8,.6,-.6,.8)*p*2.03+3.1;a*=.5;}return v;}`;

export function openVillage(canvas, place) {
  const gl = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false });
  gl.outputColorSpace = SRGBColorSpace;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = PCFSoftShadowMap;
  gl.shadowMap.autoUpdate = false;

  const scene = new Scene(),
    cam = new PerspectiveCamera(26, 1, 1, 200),
    sun = new DirectionalLight('#fff', 1),
    fill = new HemisphereLight('#fff', '#888', 1);
  scene.add(sun, sun.target, fill);
  scene.fog = new Fog('#888', 30, 80);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 17, bottom: -9, near: 1, far: 70 });
  sun.shadow.bias = -0.002;
  sun.shadow.normalBias = 0.05;

  // ---- the sky is painted on the whole screen, behind everything
  const backScene = new Scene(),
    backCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const sky = new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      a: { value: new Color() },
      b: { value: new Color() },
      c: { value: new Color() },
      stars: { value: 0 },
      pearl: { value: 0 },
      milky: { value: 0 },
      hz: { value: 0.55 },
      T: { value: 0 },
      A: { value: 1 },
      M: { value: new Vector3(0.6, 0.8, 0.07) },
      age: { value: 0.5 },
      sunny: { value: 0 },
      dark: { value: 1 },
    },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 u;uniform vec3 a,b,c,M;uniform float hz,stars,pearl,milky,T,A,age,sunny,dark;${NOISE}
void main(){
  float y=u.y;vec3 k=mix(c,b,smoothstep(hz-.02,hz+.24,y));k=mix(k,a,smoothstep(hz+.16,1.,y));
  vec2 q=vec2(u.x*A,y);
  if(stars>0.){vec2 g=q*46.;vec2 i=floor(g);float r=h(i);vec2 o=vec2(h(i+7.),h(i+13.))*.7+.15;float d=length(fract(g)-o);
    float tw=.6+.4*sin(T*(1.+r*2.)+r*40.);k+=vec3(1.,.95,.85)*step(.82,r)*smoothstep(.09*r,.0,d)*tw*stars*smoothstep(.5,.8,y);}
  if(milky>0.){float m=(q.x-A*.5)*.8+(y-.8)*1.1;float f=fbm(q*5.+2.);k+=vec3(.75,.6,1.)*smoothstep(.22,0.,abs(m+f*.16-.08))*f*.75*smoothstep(.45,.75,y)*milky;}
  if(pearl>0.){vec2 p=vec2(q.x*1.6+T*.012,y*5.-q.x*.7)+pearl*7.3;vec2 w=vec2(fbm(p+T*.01),fbm(p+vec2(5.2,1.3)));float f=fbm(p*vec2(.7,1.2)+w*1.4);
    float band=smoothstep(.55,.68,y)*(1.-smoothstep(.86,1.,y));float d=smoothstep(.42,.66,f)*band;
    float t=f*1.9+w.x*.9+y*1.4;vec3 z=.77+.19*cos(6.2832*(t+vec3(0.,.34,.64)));z=mix(z,vec3(1.,.76,.88),.42);
    float rim=smoothstep(.41,.48,f)*(1.-smoothstep(.5,.6,f));z=mix(z,vec3(1.,.68,.5),rim*.6*(1.-smoothstep(.62,.85,y)));z=pow(z,vec3(2.3));k=mix(k,z,d*.72);}
  vec2 m=(vec2(u.x*A,y)-vec2(M.x*A,M.y))/M.z;float r=length(m);
  float light=.5-.5*cos(6.2832*age);
  vec3 warm=vec3(1.,.8,.55);
  k+=warm*(sunny>.5?.55:.10+.5*light)*exp(-r*r*.16)*.62;
  if(r<1.04){float e=smoothstep(1.04,.98,r);
    float s=age<.5?1.:-1.;float f=age<.5?age:1.-age;float edge=cos(6.2832*f)*sqrt(max(0.,1.-m.y*m.y));
    float lit=smoothstep(edge-.05,edge+.05,m.x*s);
    float cr=fbm(m*2.2+3.);vec3 face=mix(vec3(1.,.9,.72),vec3(.8,.6,.45),smoothstep(.42,.7,cr)*.7);
    vec3 shade=mix(k,mix(b,vec3(.12,.09,.26),.6),.6*dark+.12);
    vec3 disc=sunny>.5?vec3(1.,.95,.8):mix(shade,face,lit);
    k=mix(k,disc,e);}
  gl_FragColor=vec4(k,1.);
  #include <colorspace_fragment>
}`,
  });
  backScene.add(new Mesh(new PlaneGeometry(2, 2), sky));

  // ---- soft round light, used for every glow
  const dot = document.createElement('canvas');
  dot.width = dot.height = 64;
  const dc = dot.getContext('2d'),
    dg = dc.createRadialGradient(32, 32, 0, 32, 32, 32);
  dg.addColorStop(0, '#ffffffff');
  dg.addColorStop(0.25, '#ffffff8c');
  dg.addColorStop(1, '#ffffff00');
  dc.fillStyle = dg;
  dc.fillRect(0, 0, 64, 64);
  const soft = new CanvasTexture(dot);
  const glow = (c, s, o = 1) => {
    const g = new Sprite(
      new SpriteMaterial({
        map: soft,
        color: c,
        transparent: true,
        opacity: o,
        depthWrite: false,
        blending: AdditiveBlending,
        fog: false,
      }),
    );
    g.scale.setScalar(s);
    return g;
  };

  const flow = new ShaderMaterial({
    uniforms: { T: { value: 0 }, c: { value: new Color('#6fc3e0') } },
    vertexShader:
      'varying vec2 u;varying vec3 w;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform float T;uniform vec3 c;varying vec2 u;varying vec3 w;${NOISE}
void main(){float s=w.y*1.2-w.z*.8;float a=n(vec2(u.x*7.,s*1.6+T*2.2)),b=n(vec2(u.x*15.,s*3.+T*3.4));
 float edge=smoothstep(0.,.14,u.x)*smoothstep(1.,.86,u.x);vec3 k=mix(c,vec3(.93,.98,1.),smoothstep(.45,.85,a*.6+b*.5)*.8);k=mix(vec3(.8,.93,.98),k,edge);
 gl_FragColor=vec4(k,1.);
 #include <colorspace_fragment>
}`,
  });
  const solid = new MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const world = new Group();
  scene.add(world);
  let S = null, // the day as described by the page
    look = null, // what the landscape was built for
    homes = [],
    spots = {},
    spinners = [],
    puffs = [],
    lanterns = [],
    fire = null,
    boat = null,
    cat = null,
    water = null,
    W = 0,
    H = 0,
    wide = false,
    yaw = 0,
    yawTo = 0,
    age = null,
    box3 = { w: 9.6, h: 15, y: 6 };

  // ---- water
  function lake(P) {
    if (water) {
      world.remove(water);
      water.dispose();
      water.geometry.dispose();
    }
    water = new Reflector(new PlaneGeometry(160, 110), {
      textureWidth: 512,
      textureHeight: 512,
      clipBias: 0.02,
      shader: {
        name: 'Lake',
        uniforms: {
          color: { value: null },
          tDiffuse: { value: null },
          textureMatrix: { value: null },
          T: { value: 0 },
          deep: { value: new Color(P.water) },
          haze: { value: new Color(P.sky[2]) },
          shine: { value: new Color(mixed(P.sky[2], '#ffffff', 0.35)) },
        },
        vertexShader:
          'uniform mat4 textureMatrix;varying vec4 r;varying vec3 w;void main(){r=textureMatrix*vec4(position,1.);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
        fragmentShader: `uniform sampler2D tDiffuse;uniform vec3 deep,haze,shine;uniform float T;varying vec4 r;varying vec3 w;${NOISE}
void main(){
  vec2 p=w.xz;float a=n(p*vec2(.9,2.6)+vec2(T*.25,T*.35)),b=n(p*vec2(2.1,6.)-vec2(T*.3,T*.2));
  vec4 q=r;q.x+=(a-.5)*.55+(b-.5)*.22;q.y+=(a-.5)*.7+(b-.5)*.3;
  vec3 m=texture2DProj(tDiffuse,q).rgb;
  float far=smoothstep(-4.,-42.,w.z);
  vec3 k=mix(deep,m,.62);
  k+=shine*smoothstep(.72,.95,a*.55+b*.55)*.34*(1.-far);
  k=mix(k,haze,far);
  gl_FragColor=vec4(k,1.);
  #include <colorspace_fragment>
}`,
      },
    });
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0, -20);
    world.add(water);
  }

  // ---- land: a hill cut into steps, with a stair up the middle
  function slots(n) {
    const out = [],
      cols = wide ? 4 : 2,
      rows = Math.max(1, Math.ceil(n / cols)),
      up = wide ? 3 : 2.82,
      back = wide ? 2.9 : 2.5;
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols),
        inRow = Math.min(cols, n - row * cols),
        col = i % cols,
        gap = wide ? 4.1 : 4.5,
        x =
          (col - (inRow - 1) / 2) * gap + (wide ? (row % 2 ? 0.7 : -0.7) : row % 2 ? 0.35 : -0.35);
      out.push([
        inRow === 1 && !wide ? 1.6 * (row % 2 ? 1 : -1) : x,
        0.7 + row * up,
        3.6 - row * back,
        row,
      ]);
    }
    return { out, rows, up, back };
  }
  const oval = (rx, rz, y0, y1, top, side, seed) => {
    const N = 40,
      g = cyl(1, 1.05, 1, N);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        z = pos.getZ(i),
        r = Math.hypot(x, z);
      if (r < 0.01) continue;
      const a = Math.round((Math.atan2(z, x) / (Math.PI * 2)) * N),
        k = 1 + (rnd(((a + N) % N) + seed * 50) - 0.5) * 0.07 + Math.sin(a * 0.9 + seed) * 0.02;
      pos.setX(i, x * k);
      pos.setZ(i, z * k);
    }
    const out = part(g, '#fff', [0, (y0 + y1) / 2, 0], [0, 0, 0], [rx, y1 - y0, rz]),
      nor = out.attributes.normal,
      p = out.attributes.position,
      col = out.attributes.color,
      c = new Color();
    for (let i = 0; i < p.count; i++) {
      const flat = nor.getY(i) > 0.6,
        t = (p.getY(i) - y0) / (y1 - y0);
      c.set(flat ? top : mixed(side[0], side[1], t));
      const j = 0.94 + rnd(Math.floor(i / 3) + seed * 9) * 0.12;
      col.setXYZ(i, c.r * j, c.g * j, c.b * j);
    }
    return out;
  };
  const tree = (x, y, z, s, kind, tones, i) => {
    const c = mixed(tones[i % 2 ? 1 : 2], tones[0], rnd(i + 3) * 0.35);
    return kind
      ? [
          part(cyl(0.05, 0.08, 0.5, 6), '#7a5058', [x, y + 0.22 * s, z], [0, 0, 0], s),
          part(ball(0.42, 1), c, [x, y + 0.75 * s, z], [i, i * 2, 0], [s, s * 0.92, s]),
          part(
            ball(0.28, 1),
            mixed(c, '#ffffff', 0.12),
            [x + 0.26 * s, y + 0.95 * s, z + 0.1 * s],
            [i, 0, 1],
            s,
          ),
          part(
            ball(0.24, 1),
            mixed(c, '#4a2f6d', 0.12),
            [x - 0.28 * s, y + 0.62 * s, z + 0.12 * s],
            [0, i, 1],
            s,
          ),
        ]
      : [
          part(cyl(0.05, 0.07, 0.4, 6), '#7a5058', [x, y + 0.18 * s, z], [0, 0, 0], s),
          ...[0, 1, 2].map((j) =>
            part(
              cone(0.46 - j * 0.11, 0.62, 8),
              mixed('#3f7f78', tones[0], 0.18 + j * 0.16),
              [x, y + (0.5 + j * 0.34) * s, z],
              [0, j + i, 0],
              s,
            ),
          ),
        ];
  };
  function build() {
    for (const o of [...world.children]) {
      if (o === water) continue;
      world.remove(o);
      o.traverse((q) => q.geometry?.dispose());
    }
    const P = TIMES[S.sky],
      tones = LAND[S.season],
      { out, rows, up, back } = slots(S.homes.length || 1),
      halfW = wide ? 9.4 : 5.1,
      side = ['#5d3f73', '#c78f9a'],
      grass = tones[0],
      land = [],
      streamX = wide ? 0.25 : 0.62;
    spinners = [];
    puffs = [];
    homes = [];
    // terraces, each one standing behind and above the last
    for (let r = rows - 1; r >= 0; r--) {
      const y = 0.7 + r * up,
        front = 3.6 - r * back + 1.55,
        rx = halfW * (1 - r * (wide ? 0.12 : 0.05)),
        rz = 5.6 - r * 0.5;
      const g = oval(rx, rz, -1.2, y, grass, side, r + 1);
      g.translate(0, 0, front - rz);
      const lip = oval(
        rx * 1.018,
        rz * 1.022,
        y - 0.2,
        y + 0.015,
        grass,
        [mixed(grass, '#2f5f6b', 0.5), mixed(grass, '#2f5f6b', 0.25)],
        r + 1,
      );
      lip.translate(0, 0, front - rz);
      land.push(g, lip);
      // moss and flowers hanging over the edge
      for (let i = 0; i < (wide ? 40 : 26); i++) {
        const x = (rnd(i * 3.1 + r) * 2 - 1) * rx * 0.96;
        if (Math.abs(x - streamX) < 0.5) continue;
        const z = front - rz + rz * Math.sqrt(1 - (x / rx) ** 2),
          hang = rnd(i + r * 7) ** 2,
          c = i % 6 === 0 ? tones[1] : mixed(grass, '#2f6b6b', 0.15 + hang * 0.5);
        land.push(
          part(
            ball(0.1 + rnd(i * 5) * 0.14, 1),
            c,
            [x, y - 0.08 - hang * 0.75, z + 0.1],
            [i, i, 0],
            [1, 1.15, 0.7],
          ),
        );
      }
    }
    const peak = oval(
      halfW * 0.7,
      3,
      -1,
      0.7 + rows * up - 1.75,
      mixed(grass, '#ffffff', 0.12),
      side,
      9,
    );
    peak.translate(0.4, 0, 3.6 - rows * back - 1.2);
    land.push(peak);
    // stairs and lamps
    const lamps = [];
    for (let r = 0; r < rows - 1; r++) {
      const y = 0.7 + r * up,
        z = 3.6 - (r + 1) * back + 1.5,
        sx = wide ? -0.95 : -0.42;
      for (let i = 0; i < 9; i++)
        land.push(
          part(box(0.85, up / 9, 0.24), i % 2 ? '#f0d9cf' : '#e3c6c6', [
            sx,
            y + (i + 0.5) * (up / 9),
            z + 1 - i * 0.12,
          ]),
        );
      lamps.push([sx - 0.62, y, z + 1.15], [sx - 0.62, y + up, z - 0.35]);
    }
    for (const [x, y, z] of lamps) {
      land.push(part(cyl(0.025, 0.035, 0.62, 5), '#4a2f4d', [x, y + 0.31, z]));
      const l = new Mesh(ball(0.085, 1), new MeshBasicMaterial({ color: '#ffdf9e' }));
      l.position.set(x, y + 0.68, z);
      const g = glow('#ffb45e', 1.1, 0.5 + P.stars * 0.4);
      g.position.copy(l.position);
      world.add(l, g);
    }
    // a stream that falls from step to step
    for (let r = rows - 1; r >= 0; r--) {
      const y = 0.7 + r * up,
        z = 3.6 - r * back + 1.55,
        drop = r ? up : 0.75,
        first = r === rows - 1;
      const run = new Mesh(new PlaneGeometry(0.62, first ? 1.5 : back + 0.1), flow);
      run.rotation.x = -Math.PI / 2;
      run.position.set(streamX, y + 0.03, z - (first ? 0.7 : back / 2 - 0.03));
      const fall = new Mesh(new PlaneGeometry(0.62, drop), flow);
      fall.position.set(streamX, y + 0.03 - drop / 2, z + 0.1);
      const mist = glow('#dff4ff', 1.5, 0.32);
      mist.position.set(streamX, y - drop + 0.2, z + 0.4);
      world.add(run, fall, mist);
    }
    // trees along the edges, clear of the buildings
    let k = 0;
    for (let r = 0; r < rows; r++) {
      const y = 0.7 + r * up,
        z = 3.6 - r * back,
        rx = halfW * (1 - r * (wide ? 0.12 : 0.05));
      const at = wide
        ? [
            [-rx + 0.8, z - 0.2, 1],
            [rx - 0.9, z + 0.1, 0.95],
            [-rx + 1.8, z - 0.9, 0.8],
            [rx - 1.9, z - 0.8, 1.1],

            [-4.6, z - 1, 0.85],
            [4.9, z - 1, 0.8],
          ]
        : [
            [-rx + 0.55, z - 0.5, 0.92],
            [rx - 0.6, z - 0.35, 0.88],
            [-0.8, z - 1.05, 0.62],
          ];
      for (const [x, zz, s] of at)
        land.push(...tree(x, y, zz, s * (0.9 + rnd(k + 5) * 0.3), (k + r) % 3 !== 0, tones, k++));
      for (let i = 0; i < 7; i++) {
        const x = (rnd(k * 3 + i) - 0.5) * 2 * (rx - 1);
        land.push(
          part(ball(0.06 + rnd(i + k) * 0.05), ['#fff0dc', tones[1], '#f7c873'][i % 3], [
            x,
            y + 0.05,
            z + 1.15 + rnd(i * 7 + k) * 0.25,
          ]),
        );
      }
    }
    for (let i = 0; i < 6; i++)
      land.push(
        ...tree(
          (i - 2.5) * (wide ? 1.9 : 1),
          0.7 + rows * up - 1.8,
          3.6 - rows * back - 0.4 - rnd(i) * 0.8,
          0.75 + rnd(i + 2) * 0.35,
          i % 2,
          tones,
          i + 40,
        ),
      );
    // rocks at the waterline
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * (0.06 + (i / 11) * 0.88);
      land.push(
        part(
          ball(0.28 + rnd(i) * 0.3, 0),
          mixed('#8d6a8f', '#c79aa5', rnd(i + 4)),
          [Math.cos(a) * (halfW + 0.25), 0.02, 3.6 + 1.55 - 5.6 + Math.sin(a) * 5.9],
          [i, i * 2, 0],
        ),
      );
    }
    // jetty with a boat, and a small shore with a fire
    const jx = wide ? -6.4 : -2.3,
      fx = wide ? 6.6 : 2.55,
      sz = 5.5;
    for (let i = 0; i < 6; i++)
      land.push(
        part(box(0.95, 0.08, 0.25), i % 2 ? '#a9716a' : '#94605f', [jx, 0.34, sz + 0.05 + i * 0.3]),
      );
    for (const x of [-0.44, 0.44])
      for (const z of [0.3, 1.5])
        land.push(part(cyl(0.05, 0.05, 0.8, 6), '#6b4358', [jx + x, 0.15, sz + z]));
    const isle = oval(1.5, 0.95, -0.8, 0.3, '#f0cfa8', ['#7a567c', '#d8a596'], 12);
    isle.translate(fx, 0, sz + 0.75);
    land.push(isle);
    for (let i = 0; i < 7; i++)
      land.push(
        part(ball(0.09, 0), '#7d6378', [
          fx - 0.45 + Math.cos(i * 0.9) * 0.27,
          0.34,
          sz + 0.75 + Math.sin(i * 0.9) * 0.27,
        ]),
      );
    land.push(
      part(cyl(0.04, 0.04, 0.42, 5), '#7a4a3e', [fx - 0.45, 0.4, sz + 0.75], [1.2, 0.3, 0]),
      part(cyl(0.04, 0.04, 0.42, 5), '#7a4a3e', [fx - 0.45, 0.4, sz + 0.75], [1.2, 1.7, 0]),
    );
    const ground = new Mesh(join(land), solid);
    ground.castShadow = ground.receiveShadow = true;
    world.add(ground);

    boat = new Group();
    boat.add(
      new Mesh(
        join([
          part(
            cone(0.42, 1.5, 4),
            '#fff0dc',
            [0, 0.12, 0],
            [Math.PI / 2, Math.PI / 4, 0],
            [1, 1, 0.42],
          ),
          part(
            cone(0.42, 1.5, 4),
            '#f6c98d',
            [0, 0.12, -0.02],
            [-Math.PI / 2, Math.PI / 4, 0],
            [1, 1, 0.42],
          ),
          part(cyl(0.025, 0.03, 1.35, 6), '#6b4358', [0, 0.85, 0]),
          part(cone(0.5, 1.1, 3), '#fff6ea', [0.03, 0.98, 0.22], [0, 0.52, 0], [0.12, 1, 1]),
        ]),
        solid,
      ),
    );
    boat.position.set(jx + (wide ? 1.4 : 1.35), 0.05, sz + 1.5);
    boat.rotation.y = 0.9;
    world.add(boat);

    cat = new Group();
    cat.add(
      new Mesh(
        join([
          part(ball(0.26, 2), '#e9a06d', [0, 0.16, 0], [0, 0, 0], [1.35, 0.72, 0.95]),
          part(ball(0.17, 2), '#f0b080', [0.27, 0.2, 0.1]),
          part(cone(0.06, 0.12, 4), '#e9a06d', [0.2, 0.37, 0.1]),
          part(cone(0.06, 0.12, 4), '#e9a06d', [0.35, 0.36, 0.1]),
          part(ring(0.2, 0.05, 10, 2.4), '#d98b58', [-0.16, 0.1, 0.14], [Math.PI / 2, 0, 1.6]),
        ]),
        solid,
      ),
    );
    cat.position.set(fx + 0.45, 0.3, sz + 0.85);
    cat.scale.setScalar(1.25);
    world.add(cat);
    fire = new Group();
    const flame = new Mesh(
      join([
        part(cone(0.15, 0.5, 6), '#ffb45e', [0, 0.28, 0]),
        part(cone(0.08, 0.3, 6), '#fff2b8', [0, 0.22, 0.06]),
      ]),
      new MeshBasicMaterial({ vertexColors: true }),
    );
    fire.add(flame, glow('#ff8a3c', 3.4, 0.6));
    fire.children[1].position.y = 0.3;
    fire.position.set(fx - 0.45, 0.36, sz + 0.75);
    world.add(fire);

    // the buildings themselves
    S.homes.forEach((h, i) => {
      const [x, y, z] = out[i],
        p = plan(h.kind, h.hue),
        g = new Group(),
        body = new MeshLambertMaterial({ vertexColors: true, flatShading: true }),
        win = new MeshBasicMaterial({ vertexColors: true });
      g.position.set(x, y, z);
      g.scale.setScalar(wide ? 1.12 : 1.08);
      const m = new Mesh(p.body, body);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
      if (p.win) g.add(new Mesh(p.win, win));
      for (const t of p.turns) {
        const q = new Mesh(t.geometry, body);
        q.castShadow = true;
        q.position.set(...t.at);
        g.add(q);
        spinners.push({ q, t, i });
      }
      let level = null;
      if (p.tank) {
        level = new Mesh(
          cyl(p.tank.r * 0.97, p.tank.r * 0.97, 1, 20),
          new MeshBasicMaterial({
            color: mixed(h.hue, '#2b6fd0', 0.35),
            transparent: true,
            opacity: 0.92,
          }),
        );
        const jar = new Mesh(
          cyl(p.tank.r, p.tank.r, p.tank.h, 20),
          new MeshLambertMaterial({
            color: '#dff4ff',
            transparent: true,
            opacity: 0.32,
            depthWrite: false,
          }),
        );
        jar.position.y = p.tank.y + p.tank.h / 2;
        g.add(level, jar);
      }
      if (p.glass) {
        const j = new Mesh(
          dome(p.glass.r, 20, 8),
          new MeshLambertMaterial({
            color: '#dffcf0',
            transparent: true,
            opacity: 0.24,
            depthWrite: false,
            side: DoubleSide,
          }),
        );
        j.position.y = p.glass.y;
        g.add(j);
      }
      if (p.smoke)
        for (let s = 0; s < 4; s++) {
          const q = new Mesh(
            ball(0.13, 1),
            new MeshLambertMaterial({
              color: '#fff4ee',
              transparent: true,
              opacity: 0.7,
              depthWrite: false,
            }),
          );
          g.add(q);
          puffs.push({ q, at: p.smoke, s, i });
        }
      // it grows: a flower or shrub for every few days kept
      const grown = Array.from({ length: Math.min(9, Math.floor(h.total / 2)) }, (_, j) => {
        const a = 0.5 + j * 0.83,
          rr = 1.02 + rnd(j + i) * 0.14;
        return part(
          ball(j % 3 ? 0.1 : 0.17),
          j % 3 ? [h.hue, '#fff0dc', '#f7c873'][j % 3] : mixed(grass, '#3f7f78', 0.4),
          [Math.cos(a) * rr, 0.1, Math.sin(a) * rr * 0.85],
        );
      });
      if (grown.length) g.add(new Mesh(join(grown), solid));
      const lampG = glow(mixed(h.hue, '#ffb45e', 0.6), 4.6, 0);
      lampG.position.set(0, 0.9, 0.9);
      g.add(lampG);
      world.add(g);
      homes.push({
        g,
        body,
        win,
        level,
        tank: p.tank,
        light: lampG,
        v: h.on ? 1 : 0,
        hop: 0,
        fillAt: h.full || 0,
        top: p.top,
        base: [x, y, z],
      });
    });
    spots = {
      boat: { o: boat, up: 1.5, r: 0.8 },
      cat: { o: cat, up: 0.7, r: 0.7 },
    };
    box3 = wide
      ? { w: 20.5, h: rows * up + 5.6, y: (rows * up + 1.9) / 2 }
      : { w: 10.4, h: rows * up + 7.2, y: (rows * up + 1.5) / 2 };
    far(P);
    extras(P);
  }

  // ---- hills in the haze, and whatever is in the sky tonight
  function far(P) {
    const N = 60;
    for (const [z, amp, y, t, seed] of [
      [-60, 8.5, 0, 0.28, 1],
      [-44, 5.5, -0.6, 0.55, 5],
    ]) {
      const v = [];
      const at = (i) => {
        const x = (i / N - 0.5) * 130;
        return [
          x,
          y +
            amp *
              (0.5 + 0.35 * Math.sin(x * 0.13 + seed) + 0.25 * Math.sin(x * 0.31 + seed * 2)) *
              (0.55 + 0.45 * Math.min(1, Math.abs(x) / 16)),
        ];
      };
      for (let i = 0; i < N; i++) {
        const [a, b] = at(i),
          [c, d] = at(i + 1);
        v.push(a, -1, 0, c, -1, 0, c, d, 0, a, -1, 0, c, d, 0, a, b, 0);
      }
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3));
      const m = new Mesh(
        g,
        new MeshBasicMaterial({ color: mixed(P.sky[2], P.sky[1], t), fog: false }),
      );
      m.position.z = z;
      world.add(m);
    }
  }
  let falling = null,
    flies = null,
    planet = null,
    comet = null,
    streaks = [];
  function extras(P) {
    falling = flies = planet = comet = null;
    streaks = [];
    lanterns = [];
    const pts = (n, spread, size, c, o) => {
      const a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++)
        a.set(
          [
            (rnd(i) - 0.5) * spread[0],
            rnd(i + 0.3) * spread[1],
            (rnd(i + 0.7) - 0.5) * spread[2] + 3,
          ],
          i * 3,
        );
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(a, 3));
      const p = new Points(
        g,
        new PointsMaterial({
          size,
          map: soft,
          color: c,
          transparent: true,
          opacity: o,
          depthWrite: false,
          fog: false,
        }),
      );
      p.frustumCulled = false;
      world.add(p);
      return p;
    };
    if (P.stars) flies = pts(26, [halfOf() * 1.8, 11, 7], 0.34, '#ffe9a0', 0.9);
    if (S.weather === 'snow') falling = pts(220, [26, 20, 16], 0.24, '#ffffff', 0.9);
    if (S.weather === 'rain') falling = pts(260, [26, 20, 16], 0.16, '#cfe4ff', 0.75);
    if (S.weather === 'spring') falling = null;
    if (S.event === 'saturn') {
      planet = new Group();
      const c = [];
      for (let i = 0; i < 5; i++) c.push('#e6b98d');
      planet.add(
        new Mesh(
          part(ball(1.9, 3), (x, y) => (Math.sin(y * 4) > 0.2 ? '#f0cda0' : '#dba57f')),
          new MeshLambertMaterial({ vertexColors: true, fog: false }),
        ),
        new Mesh(
          part(ring(3.1, 0.34, 60), '#ffe6c2', [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 0.06]),
          new MeshBasicMaterial({ vertexColors: true, fog: false }),
        ),
      );
      planet.rotation.set(0.35, 0, -0.4);
      planet.position.set(wide ? -14 : -7.4, box3.y + box3.h * (wide ? 0.3 : 0.16), -24);
      planet.scale.setScalar(wide ? 1.1 : 0.78);
      world.add(planet);
    }
    if (S.event === 'comet') {
      comet = new Group();
      for (let i = 0; i < 16; i++) {
        const g = glow(i ? '#ffd9b8' : '#ffffff', 1.5 + i * 0.16, i ? 0.42 * (1 - i / 16) : 1);
        g.position.set(-i * 0.42, i * 0.24, 0);
        comet.add(g);
      }
      comet.position.set(wide ? -8 : -2.4, box3.y + box3.h * (wide ? 0.38 : 0.3), -22);
      world.add(comet);
    }
    if (S.event === 'meteors')
      for (let i = 0; i < 3; i++) {
        const g = new BufferGeometry();
        g.setAttribute(
          'position',
          new BufferAttribute(new Float32Array([0, 0, 0, 2.6, 1.5, 0]), 3),
        );
        const l = new Line(
          g,
          new LineBasicMaterial({ color: '#fff6dc', transparent: true, fog: false }),
        );
        world.add(l);
        streaks.push(l);
      }
    // a creature in the stars
    if (P.stars && S.creature && S.event !== 'saturn' && S.event !== 'comet') {
      const v = [];
      for (const [x, y] of [...S.creature, S.creature[0]])
        v.push((x - 100) / 48, (100 - y) / 48, 0);
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3));
      const c = new Group();
      c.add(
        new Line(
          g,
          new LineBasicMaterial({ color: '#ffe9c8', transparent: true, opacity: 0.4, fog: false }),
        ),
        new Points(
          g,
          new PointsMaterial({
            size: 0.5,
            map: soft,
            color: '#fff3d8',
            transparent: true,
            depthWrite: false,
            fog: false,
          }),
        ),
      );
      c.position.set(wide ? -12 : -5.2, box3.y + box3.h * (wide ? 0.32 : 0.2), -16);
      world.add(c);
    }
    const n = S.event === 'lanterns' ? 26 : 5;
    for (let i = 0; i < n; i++) lanterns.push(lantern(i / n, false));
  }
  const halfOf = () => (wide ? 9 : 5);
  const lampShape = join([
    part(
      cyl(0.2, 0.13, 0.36, 8),
      (x, y) => mixed('#fff1c4', '#ff9d55', (y + 0.18) / 0.36),
      [0, 0, 0],
    ),
    part(dome(0.2, 8, 4), '#ff9d55', [0, 0.18, 0], [0, 0, 0], [1, 0.6, 1]),
  ]);
  const lampSkin = new MeshBasicMaterial({ vertexColors: true, fog: false });
  function lantern(at, from) {
    const g = new Group();
    g.add(new Mesh(lampShape, lampSkin), glow('#ff9d4d', 1.7, 0.55));
    world.add(g);
    const seed = Math.random() * 99;
    return from
      ? { g, up: 0, x: from[0], y: from[1], z: from[2] + 0.6, s: seed, once: true }
      : {
          g,
          up: at,
          x: (rnd(at * 71 + 2) - 0.5) * (wide ? 24 : 10),
          y: 0,
          z: -8 - rnd(at * 13) * 8,
          s: at * 40,
          k: 0.7 + rnd(at * 9) * 0.6,
        };
  }

  // ---- framing
  const v3 = new Vector3();
  function frameUp(w = W, h = H, camera = cam) {
    const a = w / h,
      tan = Math.tan((camera.fov * Math.PI) / 360),
      pad = ((S.pad || 0) * h) / H, // room at the bottom for the row of moons
      d = Math.max((box3.h * h) / (h - pad) / (2 * tan), box3.w / (2 * tan * a)),
      pitch = 0.17;
    camera.aspect = a;
    const y = box3.y - (pad / h) * d * tan;
    camera.position.set(
      Math.sin(yaw) * d * Math.cos(pitch),
      y + Math.sin(pitch) * d,
      Math.cos(yaw) * d * Math.cos(pitch),
    );
    camera.lookAt(0, y, 0);
    camera.updateProjectionMatrix();
    scene.fog.near = d - 2;
    scene.fog.far = d + 62;
    sky.uniforms.A.value = a;
    v3.set(0, 0, -44).project(camera);
    sky.uniforms.hz.value = (v3.y + 1) / 2;
  }

  function spot(x, y, z) {
    v3.set(x, y, z).project(cam);
    return [((v3.x + 1) / 2) * W, ((1 - v3.y) / 2) * H];
  }
  let placed = '';
  function tell() {
    const s = [];
    homes.forEach((h, i) => {
      const [x, y, z] = h.base,
        k = h.g.scale.x,
        a = spot(x, y - 0.12, z + 1.4),
        b = spot(x, y + h.top * k, z),
        c = spot(x + 1.05 * k, y, z),
        l = spot(x, y, z);
      s.push([S.homes[i].id, a[0], a[1], (c[0] - l[0]) * 2, a[1] - b[1]]);
    });
    for (const id in spots) {
      const o = spots[id].o.position,
        a = spot(o.x, 0, o.z + 0.4),
        b = spot(o.x, o.y + spots[id].up, o.z),
        c = spot(o.x + spots[id].r, o.y, o.z),
        l = spot(o.x, o.y, o.z);
      s.push([id, a[0], a[1], (c[0] - l[0]) * 2, a[1] - b[1]]);
    }
    const key = s.map((q) => q.slice(1).map(Math.round)).join();
    if (key !== placed) {
      placed = key;
      place(s);
    }
  }

  // ---- every frame
  const tint = new Color(),
    white = new Color('#ffffff'),
    dark = new Color(),
    lit = new Color('#ffd98c');
  let last = 0;
  function draw(t, still) {
    if (!S || !W) return;
    const dt = still ? 1 : Math.min(0.06, Math.max(0, t - last)),
      P = TIMES[S.sky],
      ease = (r) => (still ? 1 : 1 - Math.exp(-dt * r));
    last = t;
    yaw += (yawTo + (still ? 0 : Math.sin(t * 0.18) * 0.035) - yaw) * ease(5);
    if (!drag) yawTo += (0 - yawTo) * ease(0.5);
    if (age === null) age = S.age;
    age += (S.age - age) * ease(2.4);
    sky.uniforms.age.value = age;
    sky.uniforms.T.value = flow.uniforms.T.value = water.material.uniforms.T.value = still ? 0 : t;
    homes.forEach((h, i) => {
      const q = S.homes[i];
      h.v += ((q.on ? 1 : 0) - h.v) * ease(3.5);
      h.fillAt += ((q.full || 0) - h.fillAt) * ease(4);
      h.body.color.copy(dark.set(P.dim)).lerp(white, h.v);
      h.win.color.copy(tint.set('#352a55')).lerp(lit, h.v);
      h.light.material.opacity = h.v * (0.28 + P.stars * 0.34);
      if (h.level) {
        const y = Math.max(0.03, h.fillAt * h.tank.h * 0.96);
        h.level.scale.y = y;
        h.level.position.y = h.tank.y + y / 2;
      }
      h.hop = Math.max(0, h.hop - dt * 1.7);
      const b = Math.sin((1 - h.hop) * Math.PI * 2.5) * h.hop * 0.16,
        k = wide ? 1.12 : 1.08;
      h.g.scale.set(k * (1 - b * 0.6), k * (1 + b), k * (1 - b * 0.6));
    });
    for (const { q, t: r, i } of spinners) {
      const speed = 0.25 + homes[i].v;
      if (r.spin) q.rotation.z -= r.spin[2] * speed * (still ? 0 : dt);
      if (r.sway) q.rotation.y = still ? 0.5 : Math.sin(t * 0.25 + i) * r.sway;
    }
    for (const { q, at, s, i } of puffs) {
      const u = (t * 0.22 + s / 4) % 1;
      q.position.set(at[0] - u * 0.25, at[1] + u * 1.1, at[2]);
      q.scale.setScalar(0.4 + u * 1.3);
      q.material.opacity = still ? 0 : homes[i].v * 0.6 * Math.sin(u * Math.PI);
    }
    boat.position.y = 0.05 + Math.sin(t * 1.1) * 0.035;
    boat.rotation.z = Math.sin(t * 0.9) * 0.045;
    cat.scale.y = 1.25 * (1 + Math.sin(t * 1.6) * 0.025);
    fire.visible = true;
    fire.children[0].scale.set(1, 0.85 + Math.sin(t * 9) * 0.1 + Math.sin(t * 23) * 0.06, 1);
    fire.children[1].material.opacity = (S.rest ? 0.85 : 0.5) + Math.sin(t * 7) * 0.05;
    fire.scale.setScalar(S.rest ? 1.45 : 1);
    lanterns = lanterns.filter((l) => {
      l.up += dt * (l.once ? 0.11 : 0.011);
      if (l.once && l.up > 1) {
        world.remove(l.g);
        return false;
      }
      const u = l.once ? l.up : l.up % 1,
        rise = l.once ? u * u * 9 + u * 7 : u * (box3.h + 5);
      l.g.position.set(
        l.x + Math.sin(t * 0.5 + l.s) * (l.once ? u * 1.3 : 0.5),
        l.y + (l.once ? 1.8 : 1) + rise,
        l.z - (l.once ? u * 7 : 0),
      );
      l.g.scale.setScalar((l.k || 1.15) * (l.once ? Math.min(1, u * 9) : 1));
      l.g.children[1].material.opacity = 0.6 * Math.min(1, (1 - u) * 5, u * 9);
      l.g.children[0].visible = u < 0.97;
      return true;
    });
    if (flies) {
      flies.rotation.y = Math.sin(t * 0.05) * 0.2;
      flies.position.y = 0.6 + Math.sin(t * 0.4) * 0.25;
      flies.material.opacity = 0.55 + Math.sin(t * 1.3) * 0.3;
    }
    if (falling) {
      const p = falling.geometry.attributes.position,
        v = S.weather === 'rain' ? 13 : 1.3;
      for (let i = 0; i < p.count; i++) {
        let y = p.getY(i) - dt * v * (0.7 + rnd(i) * 0.6);
        if (y < 0) y += 20;
        p.setY(i, y);
      }
      p.needsUpdate = true;
    }
    if (planet) planet.children[0].rotation.y = t * 0.05;
    streaks.forEach((l, i) => {
      const u = ((t + i * 4.3) % 11) / 1.1;
      l.visible = u < 1 && !still;
      l.position.set(
        (rnd(Math.floor((t + i * 4.3) / 11) + i) - 0.2) * (wide ? 18 : 8) - u * 5,
        box3.y + box3.h * 0.42 - u * 2.8,
        -14,
      );
      l.material.opacity = Math.sin(u * Math.PI);
    });
    frameUp();
    gl.autoClear = false;
    gl.setRenderTarget(null);
    gl.clear();
    gl.render(backScene, backCam);
    gl.render(scene, cam);
    tell();
  }

  // ---- turning the village with a finger
  let drag = null;
  const hold = canvas.parentElement;
  hold.addEventListener(
    'pointerdown',
    (e) => (drag = { x: e.clientX, y: yawTo, id: e.pointerId, far: 0 }),
  );
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    drag.far = Math.max(drag.far, Math.abs(dx));
    yawTo = Math.max(-0.62, Math.min(0.62, drag.y - dx * 0.005));
  });
  const drop = () => {
    const d = drag;
    drag = null;
    if (d?.far > 9) hold.dataset.turned = performance.now();
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  hold.addEventListener(
    'click',
    (e) =>
      performance.now() - (hold.dataset.turned || -999) < 60 &&
      (e.preventDefault(), e.stopPropagation()),
    true,
  );

  return {
    set(next) {
      const first = !S;
      S = next;
      const P = TIMES[S.sky],
        key = [
          S.sky,
          S.season,
          S.weather,
          S.event,
          wide,
          S.homes.map((h) => [h.id, h.kind, h.hue, Math.min(9, Math.floor(h.total / 2))]),
        ].join();
      if (key !== look && W) {
        look = key;
        lake(P);
        build();
        sun.color.set(P.sun[0]);
        sun.intensity = P.sun[1];
        sun.position.set(wide ? 12 : 9, box3.y + 14, 16);
        sun.target.position.set(0, box3.y - 1, 0);
        fill.color.set(P.fill[0]);
        fill.groundColor.set(P.fill[1]);
        fill.intensity = P.fill[2];
        flow.uniforms.c.value.set(mixed('#6fc3e0', P.sky[1], 0.45));
        scene.fog.color.set(P.sky[2]);
        const u = sky.uniforms;
        u.a.value.set(P.sky[0]);
        u.b.value.set(P.sky[1]);
        u.c.value.set(P.sky[2]);
        u.stars.value = P.stars;
        u.pearl.value = S.event === 'pearl' ? 1 : S.event === 'pearl2' ? 4 : 0;
        u.milky.value = S.event === 'milky' ? 1 : 0;
        u.dark.value = P.stars;
        gl.shadowMap.needsUpdate = true;
        placed = '';
      }
      const big = S.event === 'moonrise';
      sky.uniforms.M.value.set(S.moon[0], S.moon[1], (wide ? 0.06 : 0.044) * (big ? 1.7 : 1));
      sky.uniforms.sunny.value = S.sunny ? 1 : 0;
      if (first) age = S.age;
    },
    size(w, h, ratio) {
      W = w;
      H = h;
      gl.setPixelRatio(ratio);
      gl.setSize(w, h, false);
      const now = w / h > 1.05;
      if (now !== wide || look === null) {
        wide = now;
        look = null;
      }
      placed = '';
      if (S) this.set(S);
    },
    draw,
    cheer(id) {
      const i = S.homes.findIndex((h) => h.id === id);
      if (i < 0) return;
      homes[i].hop = 1;
      lanterns.push(lantern(0, homes[i].base));
    },
    release() {
      homes.forEach((h, i) => setTimeout(() => lanterns.push(lantern(0, h.base)), i * 160));
    },
    // a tall picture of tonight, drawn at any size
    picture(w, h) {
      const keep = [W, H, wide];
      gl.setPixelRatio(1);
      gl.setSize(w, h, false);
      frameUp(w, h);
      gl.clear();
      gl.render(backScene, backCam);
      gl.render(scene, cam);
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d').drawImage(gl.domElement, 0, 0);
      [W, H, wide] = keep;
      return c;
    },
  };
}
window.openVillage = openVillage;
