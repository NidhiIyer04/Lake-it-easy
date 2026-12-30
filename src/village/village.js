// The village on the lake. The page hands it a plain description of the day and gets back
// where each thing is on screen, so the buttons over it stay ordinary HTML.
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  CylinderGeometry,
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
  Vector4,
  WebGLRenderer,
} from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { ball, box, cone, cyl, dome, join, mixed, part, puff, ring, rnd } from './kit.js';
import { plan } from './buildings.js';
import './planet.js';
import { clay, mood, NOISE, sign } from './paint.js';

const TIMES = {
  night: {
    sky: ['#131a47', '#3c4390', '#a58cc4'],
    water: '#28316f',
    sun: ['#cfd6ff', 2.1],
    fill: ['#949ff5', '#55507f', 1.55],
    dim: '#99a0d2',
    pane: '#3c4379',
    warm: '#fff0dc',
    rim: ['#b9c2ff', 0.38],
    stone: ['#4d588f', '#7f8bbb'],
    stars: 1,
  },
  dusk: {
    sky: ['#4b4f97', '#d08fae', '#ffd3a8'],
    water: '#7d74a8',
    sun: ['#ffd6b0', 2.3],
    fill: ['#c6b8f5', '#8f7396', 1.8],
    dim: '#c4b4d2',
    pane: '#6b5c8c',
    warm: '#fff6ea',
    rim: ['#ffd2ab', 0.42],
    stone: ['#8579ab', '#c0abc6'],
    stars: 0.5,
  },
  dawn: {
    sky: ['#8fa8e2', '#f0c6d6', '#fff0d8'],
    water: '#9fb6da',
    sun: ['#fff0da', 2.4],
    fill: ['#e6ebff', '#b3a5bd', 1.9],
    dim: '#e2dbec',
    pane: '#8f93b8',
    warm: '#ffffff',
    rim: ['#fff0e2', 0.35],
    stone: ['#a49fc4', '#d8cedb'],
    stars: 0,
  },
  day: {
    sky: ['#62b3e4', '#b5e1ee', '#fdf5e0'],
    water: '#73bccd',
    sun: ['#fff6e2', 2.6],
    fill: ['#e4f4ff', '#a9b3a4', 1.9],
    dim: '#ececf4',
    pane: '#8aa6bd',
    warm: '#ffffff',
    rim: ['#fffdf0', 0.28],
    stone: ['#a5a6b8', '#dbd4cf'],
    stars: 0,
  },
};
// grass, two colours of leaves, and flowers
const LAND = {
  winter: ['#b3ccd2', '#e4edf3', '#c6d9e2', '#ffffff'],
  spring: ['#a2d392', '#f8b6cb', '#fbd5e0', '#ffe9f1'],
  summer: ['#93cd78', '#6fb873', '#93c877', '#ffe08a'],
  monsoon: ['#66b893', '#4b9d83', '#7ac6a0', '#a9c4f7'],
  autumn: ['#c9bd74', '#eca25c', '#dc7354', '#f7d070'],
};
const SIZE = 1.05;
const GROUND = 1.2; // how high the first step stands over the water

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
  if(u.y<hz-.05){gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  return;}
  float y=u.y;vec3 k=mix(c,b,smoothstep(hz-.02,hz+.24,y));k=mix(k,a,smoothstep(hz+.16,1.,y));
  vec2 q=vec2(u.x*A,y);
  if(stars>0.){vec2 g=(q+vec2(T*.0018,0.))*46.;vec2 i=floor(g);float r=h(i);vec2 o=vec2(h(i+7.),h(i+13.))*.7+.15;float d=length(fract(g)-o);
    float tw=.6+.4*sin(T*(1.+r*2.)+r*40.);k+=vec3(1.,.95,.85)*step(.82,r)*smoothstep(.09*r,.0,d)*tw*stars*smoothstep(.5,.8,y);}
  if(milky>0.){float m=(q.x-A*.5)*.8+(y-.8)*1.1;float f=fbm(q*5.+2.);k+=vec3(.75,.6,1.)*smoothstep(.22,0.,abs(m+f*.16-.08))*f*.75*smoothstep(.45,.75,y)*milky;}
  if(pearl>0.){vec2 p=vec2(q.x*1.6+T*.012,y*5.-q.x*.7)+pearl*7.3;vec2 w=vec2(fbm(p+T*.01),fbm(p+vec2(5.2,1.3)));float f=fbm(p*vec2(.7,1.2)+w*1.4);
    float band=smoothstep(.55,.68,y)*(1.-smoothstep(.86,1.,y));float d=smoothstep(.42,.66,f)*band;
    float t=f*1.9+w.x*.9+y*1.4;vec3 z=.77+.19*cos(6.2832*(t+vec3(0.,.34,.64)));z=mix(z,vec3(1.,.76,.88),.42);
    float rim=smoothstep(.41,.48,f)*(1.-smoothstep(.5,.6,f));z=mix(z,vec3(1.,.68,.5),rim*.6*(1.-smoothstep(.62,.85,y)));z=pow(z,vec3(2.3));k=mix(k,z,d*.5);}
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
void main(){float s=-u.y;float a=n(vec2(u.x*13.,s*.6+T*1.5)),b=n(vec2(u.x*28.,s+T*2.1));
 float edge=smoothstep(0.,.16,u.x)*smoothstep(1.,.84,u.x);vec3 k=mix(c,mix(c,vec3(1.),.5),smoothstep(.35,1.,a*.65+b*.45));k=mix(mix(c,vec3(1.),.38),k,edge);
 gl_FragColor=vec4(k,1.);
 #include <colorspace_fragment>
}`,
  });
  // still water, with rings where the fall lands
  const pond = new ShaderMaterial({
    uniforms: flow.uniforms,
    vertexShader:
      'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float T;uniform vec3 c;varying vec2 u;${NOISE}
void main(){vec2 p=(u-vec2(.5,.86))*vec2(1.,.9);float d=length(p),r=length(u-.5)*2.;
 float rings=smoothstep(.55,1.,sin(d*34.-T*3.2+n(u*7.)*1.5))*smoothstep(.75,.1,d);
 float foam=smoothstep(.34,.08,d+n(u*11.+T)*.16)+smoothstep(.84,1.,r)*.45;
 gl_FragColor=vec4(mix(mix(c*.86,c,u.y),vec3(1.),clamp(rings*.2+foam*.45,0.,.6)),1.);
 #include <colorspace_fragment>
}`,
  });
  const solid = clay(),
    outdoors = clay({ snow: true }),
    rock = clay({ land: true });
  const world = new Group();
  scene.add(world);
  let frame = 0,
    every = 2,
    fresh = true;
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
    mid = false, // nearly square: three buildings to a step
    yaw = 0,
    yawTo = 0,
    age = null,
    box3 = { w: 9.6, h: 15, y: 6 };
  const boards = [],
    posts = [sign(2.4), sign(2.4)];
  posts.forEach((b) => (b.group.userData.keep = true));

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
          glint: { value: new Color(P.stars ? '#ffe2b0' : '#ffffff') },
          moon: { value: 0.7 },
          shore: { value: new Vector4(0, 0, 1, 1) },
        },
        vertexShader:
          'uniform mat4 textureMatrix;varying vec4 r;varying vec3 w;void main(){r=textureMatrix*vec4(position,1.);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
        fragmentShader: `uniform sampler2D tDiffuse;uniform vec3 deep,haze,shine,glint;uniform vec4 shore;uniform float T,moon;varying vec4 r;varying vec3 w;${NOISE}
void main(){
  vec2 p=w.xz;float a=n(p*vec2(.55,1.5)+vec2(T*.16,T*.22)),b=n(p*vec2(1.6,4.6)-vec2(T*.2,T*.14));
  vec4 q=r;q.x+=(a-.5)*.42+(b-.5)*.1;q.y+=(a-.5)*.3;
  vec3 m=(texture2DProj(tDiffuse,q).rgb*2.+texture2DProj(tDiffuse,q+vec4(0.,.1,0.,0.)).rgb+texture2DProj(tDiffuse,q-vec4(0.,.1,0.,0.)).rgb+texture2DProj(tDiffuse,q+vec4(.07,.04,0.,0.)).rgb+texture2DProj(tDiffuse,q-vec4(.07,.04,0.,0.)).rgb)/6.;
  float far=smoothstep(6.,-40.,w.z),near=smoothstep(5.,13.,w.z);
  vec3 body=mix(mix(deep,haze,.16),haze,far*far);
  vec3 k=mix(body,m,.5*(1.-near*.75)*(1.-far*.6));
  k+=shine*smoothstep(.74,1.,a*.5+b*.6)*.16*(1.-far);
  float path=1.-smoothstep(.0,.1,abs(r.x/r.w-moon+(a-.5)*.06));
  k+=glint*path*smoothstep(.45,.85,n(p*vec2(1.1,5.)+vec2(0.,T*.4)))*.3*smoothstep(2.,-14.,w.z);
  float d=(length((p-shore.xy)/shore.zw)-1.)*shore.w+(a-.5)*.3;
  k=mix(k,mix(shine,vec3(1.),.4),smoothstep(.09,0.,abs(d-.3-.08*sin(T*.7)))*.3);
  gl_FragColor=vec4(k,1.);
  #include <colorspace_fragment>
}`,
      },
    });
    // the boards stay out of the reflection, where their writing would be backwards
    const reflect = water.onBeforeRender;
    water.onBeforeRender = (...a) => {
      // the reflection moves slowly enough to be redrawn every other frame, or less on a slow phone
      if (!fresh && frame++ % every) return;
      fresh = false;
      const signs = [...boards, ...posts].map((b) => b.group);
      signs.forEach((g) => (g.visible = false));
      reflect.apply(water, a);
      signs.forEach((g) => (g.visible = true));
    };
    water.rotation.x = -Math.PI / 2;

    water.position.set(0, 0, -20);
    world.add(water);
  }

  // a strip of water through [height, depth, width] points, smoothed
  function ribbon(x, way) {
    const path = new CatmullRomCurve3(
        way.map(([y, z]) => new Vector3(0, y, z)),
        false,
        'centripetal',
      ),
      N = way.length * 8,
      v = [],
      uv = [],
      index = [];
    for (let i = 0; i <= N; i++) {
      const at = (i / N) * (way.length - 1),
        k = Math.min(way.length - 2, Math.floor(at)),
        w = way[k][2] + (way[k + 1][2] - way[k][2]) * (at - k),
        p = path.getPoint(i / N);
      for (const [side, up] of [
        [-0.5, 0],
        [0, 0.035],
        [0.5, 0],
      ]) {
        v.push(x + side * w, p.y + up, p.z + up);
        uv.push(side + 0.5, p.z * 0.8 - p.y);
      }
      if (i < N)
        for (const o of [0, 1]) {
          const a = i * 3 + o;
          index.push(a, a + 3, a + 1, a + 1, a + 3, a + 4);
        }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
    g.setIndex(index);
    return g;
  }

  // ---- a small sailing boat: a hull with real curves, a mast and one full sail
  function dinghy() {
    const N = 26,
      M = 12,
      at = (i, j, thin) => {
        const t = i / N,
          a = (j / M) * Math.PI,
          bow = Math.sin(Math.PI * Math.min(1, 0.13 + t * 0.87)) ** 0.62, // blunt stern, pointed bow
          half = 0.33 * bow * thin,
          rim = 0.3 + 0.2 * Math.abs(t - 0.42) ** 1.7 * 2.6,
          deep = (0.33 + rim) * (0.55 + 0.45 * bow) * thin;
        return [(t - 0.46) * 1.95, rim - Math.sin(a) ** 0.8 * deep, Math.cos(a) * half];
      },
      skin = (thin, flip, colour) => {
        const v = [];
        for (let i = 0; i < N; i++)
          for (let j = 0; j < M; j++) {
            const q = [
              at(i, j, thin),
              at(i + 1, j, thin),
              at(i + 1, j + 1, thin),
              at(i, j + 1, thin),
            ];
            for (const k of flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) v.push(...q[k]);
          }
        const g = new BufferGeometry();
        g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3));
        const smooth = mergeVertices(g);
        smooth.computeVertexNormals();
        return part(smooth, colour);
      },
      rail = (sd) =>
        Array.from({ length: N }, (_, i) => {
          const a = at(i, sd > 0 ? 0 : M, 1),
            b = at(i + 1, sd > 0 ? 0 : M, 1),
            l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          return part(
            cyl(0.028, 0.028, l * 1.25, 6),
            '#fff0dc',
            [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
            [
              0,
              -Math.atan2(b[2] - a[2], b[0] - a[0]),
              Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2,
            ],
          );
        });
    return join([
      skin(1, false, (x, y) => (y > 0.17 ? '#e58b73' : '#a8576a')),
      skin(0.88, true, '#c99a7c'),
      ...rail(1),
      ...rail(-1),
      part(box(0.14, 0.05, 0.5), '#e0b795', [-0.45, 0.24, 0]),
      part(cyl(0.024, 0.032, 1.75, 8), '#8a5f5c', [0.12, 1, 0]),
      part(cyl(0.018, 0.018, 0.95, 6), '#8a5f5c', [-0.34, 0.52, 0], [0, 0, Math.PI / 2 + 0.03]),
      part(ball(0.045, 2), '#f7c873', [0.12, 1.9, 0]),
      part(cyl(0.05, 0.05, 0.12, 8), '#ffd98c', [0.86, 0.6, 0]),
      part(cone(0.075, 0.07, 9), '#8a5f5c', [0.86, 0.69, 0]),
    ]);
  }
  function canvasSail() {
    const N = 12,
      v = [],
      index = [];
    for (let i = 0; i <= N; i++)
      for (let j = 0; j <= N; j++) {
        const up = i / N,
          along = (j / N) * (1 - up) * 0.92;
        v.push(
          0.09 - along,
          0.58 + up * 1.22 + along * 0.02,
          Math.sin(Math.PI * (j / N)) * 0.2 * (1 - up) ** 0.6,
        );
        if (i < N && j < N) {
          const a = i * (N + 1) + j;
          index.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1);
        }
      }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  }

  // ---- land: a hill cut into steps, with a stair up the middle
  // a value for each shape of picture: tall, nearly square, wide
  const fit = (t, m, w) => (mid ? m : wide ? w : t);
  function slots(n) {
    const out = [],
      cols = fit(2, 3, 4),
      rows = Math.max(1, Math.ceil(n / cols)),
      up = 3,
      back = fit(2.5, 2.7, 2.9);
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols),
        inRow = Math.min(cols, n - row * cols),
        col = i % cols,
        gap = wide ? 4.1 : 4.5,
        x =
          (col - (inRow - 1) / 2) * gap + (wide ? (row % 2 ? 0.7 : -0.7) : row % 2 ? 0.35 : -0.35);
      out.push([
        mid
          ? inRow === 3
            ? [-4.75, -1.15, 4.05][col] + (row % 2 ? 0.25 : -0.1)
            : inRow === 2
              ? [-2.4, 4][col]
              : -1.6
          : inRow === 1 && !wide
            ? 1.6 * (row % 2 ? 1 : -1)
            : x,
        GROUND + row * up,
        3.6 - row * back,
        row,
      ]);
    }
    return { out, rows, up, back };
  }
  // one step of the hill: uneven like rock, with a level top
  const oval = (rx, rz, y0, y1, seed, rough = 1) => {
    const g = new CylinderGeometry(1, 1.04, 1, 84, 9),
      p = g.attributes.position,
      c = new Float32Array(p.count * 3);
    g.deleteAttribute('uv');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        t = p.getY(i) + 0.5,
        far = Math.min(1, Math.hypot(x, z)),
        a = Math.atan2(z, x),
        wave = Math.sin(a * 5 + seed * 2) * 0.012 + Math.sin(a * 11 + seed) * 0.009,
        ledge =
          (Math.sin(t * 15 + Math.sin(a * 6 + seed) * 1.6) * 0.012 +
            Math.sin(a * 23 + t * 9 + seed) * 0.009) *
          rough *
          Math.min(1, (1 - t) * 6),
        k = 1 + (wave + ledge) * far;
      p.setXYZ(i, x * k * rx, y0 + t * (y1 - y0), z * k * rz);
      c[i * 3] = y1 / 20;
    }
    g.setAttribute('color', new BufferAttribute(c, 3));
    g.computeVertexNormals();
    return g;
  };
  const tree = (x, y, z, s, kind, tones, i) => {
    const c = mixed(tones[i % 2 ? 1 : 2], tones[0], rnd(i + 3) * 0.35),
      low = mixed(c, '#4a2f6d', 0.38),
      high = mixed(c, '#ffffff', 0.2);
    if (!kind)
      return [
        part(cyl(0.05, 0.08, 0.5, 7), '#7a5058', [x, y + 0.2 * s, z], [0, 0, 0], s),
        ...[0, 1, 2, 3].map((j) =>
          part(
            cone(0.47 - j * 0.1, 0.56, 14),
            [
              mixed('#2c5a66', tones[0], 0.1 + j * 0.06),
              mixed('#5b9a8b', tones[0], 0.25 + j * 0.1),
            ],
            [x, y + (0.46 + j * 0.27) * s, z],
            [0, j + i, 0],
            s,
          ),
        ),
      ];
    return [
      part(cyl(0.05, 0.09, 0.6, 7), '#7a5058', [x, y + 0.25 * s, z], [0, 0, 0], s),
      ...[
        [0, 0.78, 0, 0.4],
        [0.27, 0.68, 0.08, 0.27],
        [-0.28, 0.66, 0.06, 0.28],
        [0.08, 1.06, 0.02, 0.28],
        [-0.02, 0.64, 0.26, 0.26],
      ].map(([a, b, d, q], j) =>
        part(puff(q, i + j), [low, high], [x + a * s, y + b * s, z + d * s], [0, i + j, 0], s),
      ),
    ];
  };
  function build() {
    for (const o of [...world.children]) {
      if (o === water) continue;
      world.remove(o);
      if (!o.userData.keep) o.traverse((q) => q.geometry?.dispose());
    }
    const P = TIMES[S.sky],
      tones = LAND[S.season],
      { out, rows, up, back } = slots(S.homes.length || 1),
      halfW = fit(5.1, 7.3, 9.4),
      grass = tones[0],
      hill = [], // rock and grass
      land = [], // everything standing on it
      edge = (x, rx, rz, front) => front - rz + rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)),
      streamX = fit(0.62, 1.55, 0.25);
    spinners = [];
    puffs = [];
    homes = [];
    // terraces, each one standing behind and above the last
    for (let r = rows - 1; r >= 0; r--) {
      const y = GROUND + r * up,
        front = 3.6 - r * back + 1.55,
        rx = halfW * (1 - r * fit(0.05, 0.075, 0.12)),
        rz = 5.6 - r * 0.5;
      const g = oval(rx, rz, r ? y - up - 0.4 : -1.2, y, r + 1);
      g.translate(0, 0, front - rz);
      const lip = oval(rx * 1.02, rz * 1.025, y - 0.09, y + 0.02, r + 1, 0);
      lip.translate(0, 0, front - rz);
      hill.push(g, lip);
      // ivy, shrubs and flowers hanging over the edge
      for (let i = 0; i < fit(11, 15, 20); i++) {
        const x = (rnd(i * 3.1 + r) * 2 - 1) * rx * 0.96;
        if (Math.abs(x - streamX) < 0.55) continue;
        const z = edge(x, rx, rz, front),
          hang = rnd(i + r * 7) ** 2,
          flower = i % 6 === 0,
          c = flower ? tones[3] : mixed(grass, '#2f6b6b', 0.2 + hang * 0.45),
          q = 0.09 + rnd(i * 5) * 0.12;
        land.push(
          part(
            puff(q, i),
            [mixed(c, '#3a2a63', 0.35), mixed(c, '#ffffff', 0.12)],
            [x, y - 0.03 - hang * 0.34, z + 0.03],
            [0, i, 0],
            [1.15, 1, 0.8],
          ),
        );
      }
    }
    const peak = oval(halfW * 0.7, 3, 0, GROUND + rows * up - 1.75, 9);
    peak.translate(0.4, 0, 3.6 - rows * back - 1.2);
    hill.push(peak);
    // stairs and lamps
    const lamps = [];
    for (let r = 0; r < rows - 1; r++) {
      const y = GROUND + r * up,
        z = 3.6 - (r + 1) * back + 1.5,
        sx = fit(-0.42, 0.62, -0.95);
      for (let i = 0; i < 9; i++)
        land.push(
          part(box(0.85, up / 9, 0.24), mixed(P.stone[1], '#ffffff', 0.22 + rnd(i + r) * 0.1), [
            sx,
            y + (i + 0.5) * (up / 9),
            z + 1 - i * 0.12,
          ]),
        );
      lamps.push([sx - 0.62, y, z + 1.15]);
    }
    for (const [x, y, z] of lamps) {
      land.push(part(cyl(0.025, 0.035, 0.62, 9), '#4a2f4d', [x, y + 0.31, z]));
      const l = new Mesh(ball(0.085, 1), new MeshBasicMaterial({ color: '#ffdf9e' }));
      l.position.set(x, y + 0.68, z);
      const g = glow('#ffb45e', 1.15, 0.28 + P.stars * 0.5);
      g.position.copy(l.position);
      world.add(l, g);
    }
    // A spring under the trees fills a pool on every step and spills down to the lake.
    // It is one ribbon of water that follows the shape of the land, with stones along its banks.
    const crest = GROUND + rows * up - 1.75,
      crestZ = 3.6 - rows * back + 1.8,
      way = [
        [crest + 0.03, crestZ - 0.9, 0.3],
        [crest + 0.03, crestZ - 0.35, 0.36],
      ],
      spill = (y, z, low, w) =>
        way.push(
          [y + 0.04, z - 0.1, w * 0.9],
          [y + 0.03, z + 0.12, w * 0.9],
          [y - 0.05, z + 0.22, w * 0.92],
          [y - 0.22, z + 0.27, w],
          [(y + low) / 2, z + 0.35, w],
          [low + 0.16, z + 0.43, w * 1.1],
          [low + 0.03, z + 0.52, w * 1.25],
        );
    const stone = (x, y, z, q, i) =>
        land.push(
          part(
            puff(q, i * 1.7),
            [mixed(P.stone[0], '#2a2050', 0.15), mixed(P.stone[1], '#ffffff', 0.1 + rnd(i) * 0.15)],
            [x, y, z],
            [i, i * 2, 0],
            [1.15, 0.8, 1],
          ),
        ),
      banks = (y, from, to, w, seed) => {
        for (let z = from, i = 0; z <= to; z += 0.42, i++)
          for (const sd of [-1, 1])
            stone(
              streamX + sd * (w + 0.09 + rnd(seed + i * 3 + sd) * 0.05),
              y + 0.02,
              z,
              0.1 + rnd(seed + i + sd * 5) * 0.06,
              seed + i + sd,
            );
      };
    spill(crest, crestZ, GROUND + (rows - 1) * up, 0.36);
    banks(crest, crestZ - 1, crestZ + 0.05, 0.2, 90);
    stone(streamX, crest + 0.05, crestZ - 1.1, 0.24, 77);
    for (let r = rows - 1; r >= 0; r--) {
      const y = GROUND + r * up,
        z = 5.15 - r * back,
        poolZ = (r === rows - 1 ? crestZ : 5.15 - (r + 1) * back) + 0.68;
      way.push([y + 0.04, poolZ + 0.4, 0.42]);
      const pool = new Mesh(new CircleGeometry(1, 30), pond);
      pool.rotation.x = -Math.PI / 2;
      pool.scale.set(0.5, 0.38, 1);
      pool.position.set(streamX, y + 0.035, poolZ);
      world.add(pool);
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2 + 0.2;
        if (Math.abs(Math.sin(a)) > 0.86) continue; // where the water comes in and goes out
        stone(
          streamX + Math.cos(a) * 0.62,
          y + 0.02,
          poolZ + Math.sin(a) * 0.49,
          0.1 + rnd(i + r * 5) * 0.07,
          i + r * 13,
        );
      }
      banks(y, poolZ + 0.55, z + 0.12, 0.27, r * 31);
      spill(y, z, r ? y - up : -0.05, 0.46);
      const mist = glow('#dff4ff', 1.4, 0.2);
      mist.position.set(streamX, (r ? y - up : 0) + 0.2, z + 0.75);
      world.add(mist);
    }
    world.add(new Mesh(ribbon(streamX, way), flow));
    // trees along the edges, clear of the buildings
    let k = 0;
    for (let r = 0; r < rows; r++) {
      const y = GROUND + r * up,
        z = 3.6 - r * back,
        rx = halfW * (1 - r * fit(0.05, 0.075, 0.12));
      const at =
        wide && !mid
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
      for (let i = 0; i < 3; i++) {
        const x = (rnd(k * 3 + i) - 0.5) * 2 * (rx - 1);
        land.push(
          part(ball(0.05 + rnd(i + k) * 0.05, 1), ['#fff0dc', tones[3], '#f7c873'][i % 3], [
            x,
            y + 0.05,
            z + 0.95 + rnd(i * 7 + k) * 0.2,
          ]),
        );
      }
    }
    for (let i = 0; i < 6; i++)
      land.push(
        ...tree(
          (i - 2.5) * fit(1, 1.45, 1.9),
          GROUND + rows * up - 1.8,
          3.6 - rows * back - 0.4 - rnd(i) * 0.8,
          0.75 + rnd(i + 2) * 0.35,
          i % 2,
          tones,
          i + 40,
        ),
      );
    // rocks at the waterline
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * (0.04 + (i / 7) * 0.92);
      if (Math.abs(Math.cos(a) * (halfW + 0.25) - streamX) < 0.85) continue;
      land.push(
        part(
          puff(0.2 + rnd(i) * 0.2, i * 3),
          [mixed(P.stone[0], '#2a2050', 0.3), mixed(P.stone[1], '#ffffff', rnd(i + 4) * 0.2)],
          [Math.cos(a) * (halfW + 0.25), 0.02, 3.6 + 1.55 - 5.6 + Math.sin(a) * 5.9],
          [i, i * 2, 0],
        ),
      );
    }
    // jetty with a boat, and a small shore with a fire
    const jx = fit(-2.3, -4.6, -6.4),
      fx = fit(2.55, 4.9, 6.6),
      sz = 5.5;
    for (let i = 0; i < 6; i++)
      land.push(
        part(box(0.95, 0.08, 0.25), i % 2 ? '#a9716a' : '#94605f', [jx, 0.34, sz + 0.05 + i * 0.3]),
      );
    for (const x of [-0.44, 0.44])
      for (const z of [0.3, 1.5])
        land.push(part(cyl(0.05, 0.05, 0.8, 6), '#6b4358', [jx + x, 0.15, sz + z]));
    const isle = oval(1.5, 0.95, -0.8, 0.3, 12);
    isle.translate(fx, 0, sz + 0.75);
    hill.push(isle);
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
    for (const [parts, skin] of [
      [hill, rock],
      [land, outdoors],
    ]) {
      const m = new Mesh(join(parts), skin);
      m.castShadow = m.receiveShadow = true;
      world.add(m);
    }

    boat = new Group();
    boat.add(new Mesh(dinghy(), solid));
    const sail = new Mesh(
      canvasSail(),
      new MeshLambertMaterial({ color: '#fff6e6', emissive: '#5a4a5e', side: DoubleSide }),
    );
    const bowLamp = glow('#ffc37a', 0.9, 0.35 + P.stars * 0.45);
    bowLamp.position.set(0.86, 0.62, 0);
    boat.add(sail, bowLamp);
    boat.scale.setScalar(fit(0.8, 0.84, 1.05));
    boat.position.set(fit(jx + 1.95, 2.62, jx + 2.4), 0, sz + fit(2.05, 0.7, 1.5));
    boat.rotation.y = 0.28;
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
        body = clay({ snow: true }),
        win = new MeshBasicMaterial({ vertexColors: true });
      g.position.set(x, y, z);
      g.scale.setScalar(SIZE);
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
      const lampG = glow(mixed(h.hue, '#ffb45e', 0.6), 4.4, 0);
      lampG.position.set(0, 0.9, 0.9);
      const pool = new Mesh(
        new PlaneGeometry(3.6, 2.5),
        new MeshBasicMaterial({
          map: soft,
          color: '#ffb868',
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: AdditiveBlending,
        }),
      );
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(0, 0.045, 0.75);
      g.add(lampG, pool);
      // its name, on a board hung from the edge of the step
      const board = boards[i] || (boards[i] = sign(3.1)),
        r = out[i][3],
        rx = halfW * (1 - r * fit(0.05, 0.075, 0.12));
      board.hang = () => {
        // clear of the waterfall, and in front of the grass all along its width
        const half = board.size[0] / 2,
          bx = x > streamX ? Math.max(x, streamX + 0.4 + half) : Math.min(x, streamX - 0.36 - half),
          side = fit(4.72, 7.3, 9.6), // the edge of the picture
          sx = Math.max(half - side, Math.min(side - half, bx)),
          inner = Math.max(0, Math.abs(sx) - half);
        board.group.position.set(
          sx,
          y - 0.13,

          edge(inner, rx, 5.6 - r * 0.5, 3.6 - r * back + 1.55) + 0.34,
        );
      };
      board.group.rotation.x = -0.1;
      board.group.userData.keep = true;
      world.add(board.group);
      world.add(g);
      homes.push({
        g,
        body,
        win,
        level,
        tank: p.tank,
        light: lampG,
        pool,
        board,
        v: h.on ? 1 : 0,
        hop: 0,
        fillAt: h.full || 0,
        top: p.top,
        base: [x, y, z],
      });
    });
    spots = {
      boat: { o: boat, up: 1.5, r: 0.8, board: posts[0], at: [jx - 0.1, 0.72, sz + 1.75] },
      cat: { o: cat, up: 0.7, r: 0.7, board: posts[1], at: [fx + 0.1, 0.2, sz + 1.85] },
    };
    for (const id in spots) {
      spots[id].board.group.position.set(...spots[id].at);
      world.add(spots[id].board.group);
    }
    box3 = fit(
      { w: 10.5, h: rows * up + 7.2, y: (rows * up + 2.3) / 2 },
      { w: 15.8, h: rows * up + 7.4, y: (rows * up + 2.5) / 2 },
      { w: 20.5, h: rows * up + 6.1, y: (rows * up + 2.5) / 2 },
    );
    water.material.uniforms.shore.value.set(0, 5.15 - 5.6, halfW * 1.05, 5.6 * 1.05);
    far(P);
    extras(P);
  }

  // ---- hills in the haze, and whatever is in the sky tonight
  function far(P) {
    const N = 60;
    for (const [z, amp, y, t, seed] of [
      [-60, 9, 0, 0.16, 1],
      [-52, 6.6, -0.4, 0.34, 3],
      [-44, 4.4, -0.8, 0.56, 5],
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
    // low mist on the water, and a few lights on the far shore
    for (let i = 0; i < 6; i++) {
      const m = new Sprite(
        new SpriteMaterial({
          map: soft,
          color: mixed(P.sky[2], '#ffffff', 0.25),
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
          fog: false,
        }),
      );
      m.scale.set(34, 4.6, 1);
      m.position.set((i - 2.5) * 13, 0.8 + rnd(i) * 1.4, -41 + i);
      world.add(m);
    }
    if (P.stars)
      for (let i = 0; i < 6; i++) {
        const q = glow('#ffd08a', 0.35 + rnd(i) * 0.35, 0.7);
        q.position.set((rnd(i * 3) - 0.5) * 60, 0.35 + rnd(i * 7) * 1.1, -39);
        world.add(q);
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
      planet.position.set(fit(-7.4, -10.5, -14), box3.y + box3.h * (wide ? 0.3 : 0.16), -24);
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
      comet.position.set(fit(-2.4, -5, -8), box3.y + box3.h * (wide ? 0.38 : 0.3), -22);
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
    drawn();
    const n = S.event === 'lanterns' ? 16 : 3;
    for (let i = 0; i < n; i++) lanterns.push(lantern(i / n, false));
  }
  // Constellations live in the sky picture, not the village, so they stay clear of the hill.
  const zodiac = new Group();
  backScene.add(zodiac);
  const chalk = new LineBasicMaterial({
      color: '#ffeccb',
      transparent: true,
      opacity: 0.42,
      depthTest: false,
      fog: false,
    }),
    pin = new PointsMaterial({
      size: 9,
      sizeAttenuation: false,
      map: soft,
      color: '#fff6df',
      transparent: true,
      depthTest: false,
      depthWrite: false,
      fog: false,
    });
  // [across, up, size, tilt], each a share of the sky
  const places = () => ({
    tall: [
      [0.1, 0.7, 0.046, -0.25],
      [S.moon[0] < 0.66 ? 0.77 : 0.49, 0.862, 0.036, 0.2],
    ],
    wide: [
      [0.45, 0.885, 0.075, -0.12],
      [0.17, 0.765, 0.06, 0.25],
      [S.moon[0] > 0.7 ? 0.6 : 0.8, 0.925, 0.055, -0.2],
    ],
  });
  function drawn() {
    zodiac.traverse((q) => q.geometry?.dispose());
    zodiac.clear();
    if (!TIMES[S.sky].stars) return;
    const spare = S.event === 'saturn' || S.event === 'comet'; // these sit on the left
    places()[wide ? 'wide' : 'tall'].forEach((at, i) => {
      const shape = S.creatures?.[i];
      if (!shape || (spare && at[0] < 0.3)) return;
      const v = [],
        xs = shape.map((q) => q[0]),
        ys = shape.map((q) => q[1]),
        mx = (Math.max(...xs) + Math.min(...xs)) / 2,
        my = (Math.max(...ys) + Math.min(...ys)) / 2,
        big = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2;
      for (const [x, y] of [...shape, shape[0]]) v.push((x - mx) / big, (my - y) / big, 0);
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3));
      const inner = new Group(),
        c = new Group();
      inner.add(new Line(g, chalk), new Points(g, pin));
      c.add(inner);
      c.userData = { at, i };
      zodiac.add(c);
    });
  }
  function wander(t, a) {
    for (const c of zodiac.children) {
      const { at, i } = c.userData,
        [x, y, k, tilt] = at,
        size = k * (wide ? 1.5 : 1.7);
      c.position.set(
        x * 2 - 1 + Math.sin(t * 0.045 + i * 2.1) * (wide ? 0.05 : 0.03),
        y * 2 - 1 + Math.cos(t * 0.036 + i * 1.7) * 0.022,
        -0.5,
      );
      c.scale.set(size / Math.max(a, 0.62), size * (a < 0.62 ? a / 0.62 : 1), 1);
      c.children[0].rotation.z = tilt + Math.sin(t * 0.03 + i) * 0.16;
    }
    pin.size = (wide ? 7.5 : 6) * gl.getPixelRatio();
  }
  const halfOf = () => fit(5, 7, 9);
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
          x: (rnd(at * 71 + 2) - 0.5) * fit(10, 17, 24),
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
      pad = (((S.pad || 0) + (wide ? 24 : 0)) * h) / H, // room at the bottom for the row of moons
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
    const px = (o, w) => spot(o.x + w / 2, o.y, o.z)[0] - spot(o.x - w / 2, o.y, o.z)[0];
    const one = (id, board, top, thing, wide_) => {
      const o = board.group.position,
        [bw, bh] = board.size,
        a = spot(o.x, o.y - bh / 2, o.z),
        w = px(o, bw);
      s.push([
        id,
        a[0],
        a[1],
        Math.max(w, px(thing, wide_)),
        a[1] - spot(thing.x, top, thing.z)[1],
        w,
        (w * bh) / bw,
      ]);
    };
    homes.forEach((h, i) =>
      one(S.homes[i].id, h.board, h.base[1] + h.top * SIZE, h.g.position, 2.1 * SIZE),
    );
    for (const id in spots) {
      const q = spots[id];
      one(id, q.board, q.o.position.y + q.up, q.o.position, q.r * 2);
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
    if (still) fresh = true;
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
      h.body.color.copy(dark.set(P.dim)).lerp(white.set(P.warm), h.v);
      h.win.color.copy(tint.set(P.pane)).lerp(lit, h.v);
      h.light.material.opacity = h.v * (0.14 + P.stars * 0.3);
      h.pool.material.opacity = h.v * (0.1 + P.stars * 0.6);
      if (h.level) {
        const y = Math.max(0.03, h.fillAt * h.tank.h * 0.96);
        h.level.scale.y = y;
        h.level.position.y = h.tank.y + y / 2;
      }
      h.hop = Math.max(0, h.hop - dt * 1.7);
      const b = Math.sin((1 - h.hop) * Math.PI * 2.5) * h.hop * 0.16,
        k = SIZE;
      h.board.group.rotation.z = b * 0.5;
      h.g.scale.set(k * (1 - b * 0.6), k * (1 + b), k * (1 - b * 0.6));
    });
    water.material.uniforms.moon.value = S.moon[0];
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
    boat.position.y = Math.sin(t * 1.1) * 0.03;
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
    wander(still ? 0 : t, W / H);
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
          mid,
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
        flow.uniforms.c.value.set(
          mixed(mixed('#8fd0ea', P.water, 0.4), '#ffffff', P.stars ? 0.12 : 0.3),
        );
        scene.fog.color.set(P.sky[2]);
        gl.setClearColor(mixed(P.sky[1], P.sky[2], 0.45));
        mood.rim.value.set(P.rim[0]);
        mood.rimPower.value = P.rim[1];
        mood.snow.value = S.season === 'winter' ? 0.62 : 0;
        mood.grass.value.set(LAND[S.season][0]);
        mood.bloom.value.set(LAND[S.season][3]);
        mood.haze.value.set(P.sky[2]);
        mood.stoneA.value.set(P.stone[0]);
        mood.stoneB.value.set(P.stone[1]);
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
      if (W) {
        S.homes.forEach((h, i) => {
          boards[i].write(h.name || '', h.note || '', h.on);
          boards[i].hang();
        });
        posts[0].write(S.signs?.boat || 'Plan', '', false, 0.42);
        posts[1].write(S.signs?.cat || 'Just rest', '', !!S.rest, 0.42);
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
      const a = w / h,
        now = a > 0.78,
        middle = now && a < 1.42;
      if (now !== wide || middle !== mid || look === null) {
        wide = now;
        mid = middle;
        look = null;
      }
      placed = '';
      fresh = true;
      if (S) this.set(S);
    },
    draw,
    ease(n) {
      every = n;
    },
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
