/* ---------- drawing the lake ---------- */
const cv = $('lake'),
  cx = cv.getContext('2d'),
  base = document.createElement('canvas'),
  bx = base.getContext('2d'),
  still = matchMedia('(prefers-reduced-motion:reduce)'),
  anc = {};
let W = 0,
  Hh = 0,
  R = 1,
  hz = 0,
  sig = '',
  spots = [],
  ups = [],
  fish = [],
  guestAt = null,
  sheen = '#0000',
  last = 0,
  ft = 0;
const glow = (c, x, y, r, col, a) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(
    0,
    col +
      Math.round(a * 255)
        .toString(16)
        .padStart(2, '0'),
  );
  g.addColorStop(1, col + '00');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
};
const sprite = (col, a) => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    glow(c.getContext('2d'), 64, 64, 64, col, a);
    return c;
  },
  lamp = sprite('#ffc983', 0.6),
  fogs = sprite('#f3f2e4', 0.8);
/* The moon (and the sun, by day) crosses from left to right and is highest halfway through. */
const moonAt = () => {
  const d = new Date(),
    h = d.getHours() + d.getMinutes() / 60,
    up = h >= 5 && h < 19,
    t = up ? (h - 5) / 14 : ((h + 5) % 24) / 10;
  return [0.14 + 0.72 * t, 0.56 - 0.18 * Math.sin(Math.PI * t)];
};
/* The moon over the lake shows how the day felt: a thin crescent for heavy, full for glowing.
   Until a mood is picked it is the real moon for that date. 0 is new, 0.5 is full. */
const MOONLIT = [0.107, 0.32, 0.5, 0.71, 1]; // how much is lit, the same as the five mood buttons
const moonAge = () => {
  const m = day(cur).mood;
  if (m) return Math.acos(1 - 2 * MOONLIT[m - 1]) / 6.2832;
  const at = cur === now() ? Date.now() : dt(cur).getTime() + 75e6;
  return ((((at / 864e5 - 10962.76) / 29.530588) % 1) + 1) % 1;
};
let shown = null; // the shape on screen, which grows or shrinks towards moonAge()
const mxp = () => [0.7, 0.32, 0.64, 0.74, 0.4, 0.68, 0.28, 0.6][((week() % 8) + 8) % 8];
function hill(c, y, amp, f, ph, col, rim) {
  c.beginPath();
  c.moveTo(0, Hh);
  for (let x = 0; x <= W; x += 4) {
    const u = x / Math.max(W, 520);
    c.lineTo(
      x,
      y -
        amp * (0.5 + 0.5 * Math.sin(u * f + ph)) -
        amp * 0.35 * Math.sin(u * f * 2.3 + ph * 2) -
        amp * 0.05 * Math.sin(u * f * 9),
    );
  }
  c.lineTo(W, Hh);
  c.closePath();
  const g = c.createLinearGradient(0, y - amp * 1.3, 0, y);
  g.addColorStop(0, rim);
  g.addColorStop(0.5, col);
  g.addColorStop(1, col);
  c.fillStyle = g;
  c.fill();
}
function pine(c, x, y, h, col) {
  c.fillStyle = col;
  for (let i = 0; i < 4; i++) {
    const t = y - h + i * h * 0.2,
      w = h * (0.1 + i * 0.055);
    c.beginPath();
    c.moveTo(x, t);
    c.quadraticCurveTo(x + w * 0.4, t + h * 0.22, x + w, t + h * 0.32);
    c.quadraticCurveTo(x, t + h * 0.27, x - w, t + h * 0.32);
    c.quadraticCurveTo(x - w * 0.4, t + h * 0.22, x, t);
    c.fill();
  }
  c.fillRect(x - 1, y - h * 0.15, 2, h * 0.16);
}
function house(i, x, y, u, on, p) {
  const g = lx,
    st = p.st > 0,
    W1 = (c) => mix(mix(c, '#e9dcc0', 0.35), p.h[0], st ? 0.5 : 0.28),
    D = (c) => mix(mix(c, p.h[2], 0.5), '#0d2831', 0.18),
    gl_ = on ? '#ffdb8b' : st ? '#1d3f4a' : '#6f9290';
  g.save();
  g.translate(x, y);
  g.scale(u, u);
  const P = (c, ...a) => {
      g.fillStyle = c;
      g.beginPath();
      for (let j = 0; j < a.length; j += 2) j ? g.lineTo(a[j], a[j + 1]) : g.moveTo(a[j], a[j + 1]);
      g.closePath();
      g.fill();
    },
    B = (c, a, b, w, h) => {
      g.fillStyle = c;
      g.fillRect(a, b, w, h);
    },
    A = (c, a, b, r, s = 0, e = 7) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(a, b, r, s, e);
      g.fill();
    },
    Ln = (c, w, ...a) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      for (let j = 0; j < a.length; j += 2) j ? g.lineTo(a[j], a[j + 1]) : g.moveTo(a[j], a[j + 1]);
      g.stroke();
    };
  const V = (a, b, w, h) => {
    if (on && st) glow(g, a + w / 2, b + h / 2, w + 7, '#ffbf66', 0.55);
    g.fillStyle = gl_;
    g.beginPath();
    g.moveTo(a, b + h);
    g.lineTo(a, b + w / 2);
    g.arc(a + w / 2, b + w / 2, w / 2, Math.PI, 0);
    g.lineTo(a + w, b + h);
    g.fill();
    Ln('#2b4c52', 0.7, a + w / 2, b, a + w / 2, b + h);
  };
  const pt = (a, b) => [x + a * u, y + b * u, u],
    wall = (c, a, h, w) => {
      B(W1(c), a, -h, w, h);
      B('#0d283122', a, -h, w * 0.3, h);
    };
  if (i === 0) {
    wall('#d9c6bd', -13, 26, 24);
    for (let j = 0; j < 7; j++) B('#0d28311c', -12 + ((j * 7) % 21), -4 - j * 3.2, 4.5, 1.8);
    P(D('#4f7f99'), -17, -25, -6, -42, 5, -42, 15, -25);
    P(W1('#5f9ab5'), -17, -25, -6, -42, -1, -42, -5, -25);
    V(-7, -20, 5, 8);
    V(2, -20, 5, 8);
    B('#6b4433', -3, -9, 6, 9);
    anc.wheel = pt(15, -9);
  }
  if (i === 1) {
    wall('#cfd0ea', -10, 36, 20);
    B(W1('#aeb0d8'), -12, -38, 24, 4);
    g.save();
    A(W1('#c98a55'), 0, -38, 12, Math.PI, 0);
    A('#fff0d02e', -3, -40, 7, Math.PI, 0);
    g.translate(2, -45);
    g.rotate(-0.65);
    B(D('#e9c88f'), 0, -2.5, 19, 5);
    B(W1('#f6e0b0'), 15, -3.5, 5, 7);
    g.restore();
    V(-3, -31, 6, 9);
    V(-7, -15, 4.5, 7);
    V(3, -15, 4.5, 7);
    Ln(D('#cfd0ea'), 1, -10, -19, 10, -19);
  }
  if (i === 2) {
    P(W1('#f0dfcd'), -11, 0, -7, -38, 7, -38, 11, 0);
    P('#0d283122', -11, 0, -7, -38, -2, -38, -4, 0);
    P(D('#a54f63'), -10, -37, 0, -52, 10, -37);
    P(W1('#c5667a'), -10, -37, 0, -52, -2, -37);
    V(-2.5, -30, 5, 8);
    V(-2.5, -15, 5, 7);
    B(D('#a57a5a'), -13, -19, 26, 1.8);
    anc.mill = pt(0, -39);
  }
  if (i === 3) {
    wall('#e8c9b2', -11, 40, 22);
    for (let j = 0; j < 3; j++) {
      const cs = ['#a5485a', '#3f7d84', '#d09a48'];
      B(W1(cs[j]), -13 + (j % 2) * 2, -9 - j * 7 + -18, 24, 6);
      B(W1('#f7ead2'), 9, -26 - j * 7, 3, 3.5);
    }
    g.fillStyle = W1('#fbf0da');
    g.beginPath();
    g.moveTo(0, -42);
    g.quadraticCurveTo(-9, -55, -20, -47);
    g.lineTo(-19, -41);
    g.quadraticCurveTo(-9, -48, 0, -37);
    g.quadraticCurveTo(9, -48, 19, -41);
    g.lineTo(20, -47);
    g.quadraticCurveTo(9, -55, 0, -42);
    g.fill();
    Ln(D('#a5485a'), 1.6, -20, -41, -9, -46, 0, -37, 9, -46, 20, -41);
    V(-8, -17, 5, 8);
    V(3, -17, 5, 8);
    B('#6b3d4a', -2.5, -8, 5, 8);
  }
  if (i === 4) {
    g.fillStyle = on ? '#ffe7a8' : st ? '#4b7d80' : '#d5e8dc';
    g.beginPath();
    g.moveTo(-16, 0);
    g.lineTo(-16, -14);
    g.bezierCurveTo(-16, -34, 16, -34, 16, -14);
    g.lineTo(16, 0);
    g.fill();
    if (on && st) glow(g, 0, -13, 30, '#ffcf78', 0.5);
    for (const [a, b, r] of [
      [-9, -6, 6],
      [0, -9, 7],
      [8, -6, 6],
      [4, -15, 4],
    ])
      A(W1(on ? '#5c9b6a' : '#4d8068'), a, b, r);
    for (const [a, b] of [
      [-9, -10],
      [1, -15],
      [8, -10],
      [-3, -6],
    ])
      A(LEAF[season()], a, b, 1.7);
    const c = W1('#f5eefc');
    for (const a of [-16, -8, 0, 8, 16]) {
      g.strokeStyle = c;
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(a, 0);
      g.quadraticCurveTo(a, -22, 0, -29);
      g.stroke();
    }
    Ln(c, 1.1, -16, -13, 16, -13);
    B(c, -1, -34, 2, 6);
    A(c, 0, -35, 2);
  }
  if (i === 5) {
    wall('#d8b39d', -16, 20, 32);
    for (let j = 0; j < 3; j++) {
      P(D('#6f5a92'), -17 + j * 11, -20, -17 + j * 11, -32, -5 + j * 11, -20);
    }
    B(D('#b0705c'), 9, -44, 5, 24);
    B(W1('#d59a80'), 8, -45, 7, 3);
    A(W1('#e0b25e'), -8, -11, 6);
    for (let j = 0; j < 8; j++) {
      g.save();
      g.translate(-8, -11);
      g.rotate(j * 0.785);
      B(W1('#e0b25e'), -1.3, -8, 2.6, 3);
      g.restore();
    }
    A(D('#d8b39d'), -8, -11, 2.5);
    V(1, -15, 5, 8);
    V(8.5, -15, 5, 8);
    anc.smoke = pt(11.5, -46);
  }
  if (i === 6) {
    const c = W1('#b7a2dd'),
      c2 = W1('#d6c6f0');
    g.strokeStyle = c;
    g.lineWidth = 4;
    g.beginPath();
    g.arc(17, -14, 7.5, -1.6, 1.7);
    g.stroke();
    P(c, -14, -8, -24, -22, -27, -22, -26, -25, -20, -25, -12, -17);
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(0, -14, 17, 15, 0, 0, 7);
    g.fill();
    g.fillStyle = c2;
    g.beginPath();
    g.ellipse(-4, -17, 11, 10, 0, 0, 7);
    g.fill();
    B(c, -9, -2, 18, 2);
    P(D('#b7a2dd'), -11, -26, 0, -34, 11, -26);
    A(W1('#ffd58a'), 0, -36, 2.6);
    V(-10, -20, 5, 8);
    V(4, -20, 5, 8);
    B('#5d4478', -3, -10, 6, 9);
    anc.steam = pt(-26, -27);
  }
  if (i === 7) {
    wall('#f2d3c3', -14, 32, 28);
    P(D('#7a4f8c'), -17, -31, -11, -43, 11, -43, 17, -31);
    P(W1('#95639f'), -17, -31, -11, -43, -3, -43, -6, -31);
    for (let j = 0; j < 6; j++) {
      g.fillStyle = W1(j % 2 ? '#fff1e2' : '#e06f72');
      g.beginPath();
      g.moveTo(-15 + j * 5, -14);
      g.lineTo(-10 + j * 5, -14);
      g.lineTo(-9.6 + j * 5.2, -9);
      g.arc(-12.1 + j * 5.2, -9, 2.5, 0, Math.PI);
      g.fill();
    }
    V(-10, -28, 5, 8);
    V(-2.5, -28, 5, 8);
    V(5, -28, 5, 8);
    B(D('#f2d3c3'), -12, -19, 24, 1.2);
    V(-9, -7, 6, 7);
    V(3, -7, 6, 7);
  }
  g.restore();
  g.lineWidth = 1;
}
function moonface(c, x, y, r, p, f) {
  c.fillStyle = mix(p.s[1], '#fff1d8', 0.2);
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
  c.save();
  c.translate(x, y);
  if (f > 0.5) {
    c.scale(-1, 1);
    f = 1 - f;
  }
  c.beginPath();
  c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
  c.ellipse(0, 0, Math.abs(r * Math.cos(6.2832 * f)), r, 0, Math.PI / 2, -Math.PI / 2, f < 0.25);
  c.clip();
  c.fillStyle = p.m;
  c.fillRect(-r, -r, 2 * r, 2 * r);
  c.fillStyle = '#dccda655';
  for (const [a, b, q] of [
    [-0.3, -0.2, 0.2],
    [0.3, 0.15, 0.26],
    [-0.05, 0.5, 0.14],
    [0.35, -0.45, 0.12],
  ]) {
    c.beginPath();
    c.arc(a * r, b * r, q * r, 0, 7);
    c.fill();
  }
  c.restore();
}
/* shimmering water: a web of light, lantern glints and touch ripples */
const sh = $('shine'),
  gl = sh.getContext('webgl', { premultipliedAlpha: true, antialias: false }),
  rip = [];
let U = null;
if (gl) {
  const mk = (t, c) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, c);
      gl.compileShader(o);
      return o;
    },
    pr = gl.createProgram();
  gl.attachShader(
    pr,
    mk(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'),
  );
  gl.attachShader(
    pr,
    mk(
      gl.FRAGMENT_SHADER,
      `precision highp float;
uniform vec2 S;uniform float T,K,X,N;uniform vec4 L[12];uniform vec4 Q[10];uniform vec3 F[10];uniform vec3 C,G;
float web(vec2 p,float t){for(int i=0;i<3;i++){float f=float(i);p+=.62*vec2(sin(p.y*1.13+t*.7+f*1.9),cos(p.x*1.07-t*.6+f*2.3));p=mat2(.8,.6,-.6,.8)*p*1.06;}
 float v=min(abs(sin(p.x)),abs(sin(p.y)));return exp(-v*7.)+.35*exp(-v*2.4);}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 x=vec2(gl_FragCoord.x,S.y*K-gl_FragCoord.y)/K;float d=x.y/S.y,z=1./(d*.9+.2),ring=0.;vec2 o=vec2(0.);
 for(int i=0;i<10;i++){if(Q[i].w<=0.)continue;vec2 e=(x-Q[i].xy)*vec2(1.,2.5);float l=length(e),a=Q[i].z,q=l-a*85.,w=(exp(-q*q/50.)+.55*exp(-(q+20.)*(q+20.)/40.))*exp(-a*1.5)*Q[i].w;ring+=w;o+=e/(l+1.)*w*7.;}
 vec2 y=x+o;vec2 p=vec2((y.x-S.x*.5)*z*.045,z*15.+o.y*.05);
 float c=web(p,T)*.6+web(p*1.55+7.,T*1.25+4.)*.5;c*=smoothstep(.0,.3,d)*1.;
 float lit=0.,body=1.;for(int i=0;i<12;i++){if(L[i].z<=0.)continue;vec2 e=(x-L[i].xy)*vec2(1.,1.7);float R=95.*L[i].z;lit+=L[i].w*exp(-dot(e,e)/(R*R));vec2 b=(x-L[i].xy+vec2(0.,5.*L[i].z))/(vec2(22.,24.)*L[i].z);}
 for(int i=0;i<10;i++){if(F[i].z<=0.)continue;vec2 b=(x-F[i].xy)/(vec2(44.,26.)*F[i].z);body*=1.-.93*exp(-dot(b,b)*dot(b,b));}
 float ed=max(1.-x.x/(S.x*.001),1.-(S.x-x.x)/(S.x*.001));body*=1.-.7*smoothstep(0.,.5,ed)*smoothstep(.55,.8,d);
 float mx=(x.x-X)/(28.+x.y*.55),moon=exp(-mx*mx);
 vec2 g=floor(vec2(x.x/7.,x.y/4.));float tw=h(g),sp=step(.968,tw)*pow(.5+.5*sin(T*(1.5+tw*3.)+h(g+9.)*40.),14.);vec2 u=fract(vec2(x.x/7.,x.y/4.))-.5;sp*=smoothstep(.5,.0,abs(u.x))*smoothstep(.45,.0,abs(u.y));
 vec3 k=C*c*(.035*N+moon*.2*N)+G*c*min(lit,1.)*.3+mix(C,G,min(1.,lit))*(ring*(.24+c*.3)+sp*(.12+moon*1.3+lit*.9));
 k*=body*(1.-smoothstep(.6,1.,d));float a=clamp(max(k.r,max(k.g,k.b)),0.,1.);gl_FragColor=vec4(min(k,vec3(a)),a);}`,
    ),
  );
  gl.linkProgram(pr);
  if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    U = (n) => gl.getUniformLocation(pr, n);
    const m = {};
    const u0 = U;
    U = (n) => (m[n] ??= u0(n));
  }
  sh.addEventListener('webglcontextlost', () => {
    U = null;
    sh.hidden = true;
  });
}
function splash(x, y, a) {
  rip.push({ x, y, a, t: 0 });
  if (rip.length > 10) rip.shift();
}
function shine(s, p, dt) {
  for (const q of rip) q.t += dt;
  while (rip[0]?.t > 3.2) rip.shift();
  if (!U) return;
  const h = Hh - hz,
    k = Math.min(1.5, R);
  const w = Math.round(W * k),
    v = Math.round(h * k);
  if (sh.width !== w || sh.height !== v) {
    sh.width = w;
    sh.height = v;
    sh.style.top = hz + 'px';
    sh.style.height = h + 'px';
  }
  const l = new Float32Array(48),
    q = new Float32Array(40);
  spots.slice(0, 12).forEach((o, i) => l.set([o.x, o.y - hz, o.sc, o.on ? 1 : 0], i * 4));
  rip.forEach((o, i) => q.set([o.x, o.y - hz, o.t, o.a], i * 4));
  gl.viewport(0, 0, w, v);
  gl.uniform2f(U('S'), W, h);
  gl.uniform1f(U('K'), k);
  gl.uniform1f(U('T'), s % 2000);
  gl.uniform1f(U('X'), W * moonAt()[0]);
  gl.uniform1f(U('N'), p.st ? 1 : 1.5);
  gl.uniform4fv(U('L[0]'), l);
  gl.uniform4fv(U('Q[0]'), q);
  const F = new Float32Array(30);
  fish.forEach((f, i) => F.set([f.mx - 0, f.my - hz, f.k], i * 3));
  gl.uniform3fv(U('F[0]'), F);
  gl.uniform3fv(U('C'), p.st ? [0.85, 0.95, 0.86] : [1, 1, 0.95]);
  gl.uniform3fv(U('G'), [1, 0.78, 0.44]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

const skyC = document.createElement('canvas'),
  kx = skyC.getContext('2d'),
  land = document.createElement('canvas'),
  lx = land.getContext('2d');
/* pearl clouds: ice crystals high up that split the last sunlight into colour */
const pcv = document.createElement('canvas');
pcv.width = 360;
pcv.height = 230;
let pgl = null,
  pU = null,
  pt = -9;
function pearl(s, seed) {
  if (Math.abs(s - pt) < 0.09) return pcv;
  pt = s;
  if (pgl === null) {
    pgl =
      pcv.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true }) || false;
    if (pgl) {
      const mk = (t, c) => {
          const o = pgl.createShader(t);
          pgl.shaderSource(o, c);
          pgl.compileShader(o);
          return o;
        },
        pr = pgl.createProgram();
      pgl.attachShader(
        pr,
        mk(
          pgl.VERTEX_SHADER,
          'attribute vec2 a;varying vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0.,1.);}',
        ),
      );
      pgl.attachShader(
        pr,
        mk(
          pgl.FRAGMENT_SHADER,
          `precision highp float;varying vec2 u;uniform float T,Z,A;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float b(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=mat2(.8,.6,-.6,.8)*p*2.03+3.1;a*=.5;}return v;}
void main(){vec2 p=vec2(u.x*A*1.05+T*.010,u.y*3.5-u.x*A*.32)+Z*7.3;vec2 q=vec2(b(p+vec2(T*.008,0.)),b(p+vec2(5.2,1.3)));float f=b(p*vec2(.62,1.1)+vec2(1.5,.75)*q+vec2(T*.012,0.));
 float band=smoothstep(.10,.34,u.y)*(1.-smoothstep(.58,.98,u.y)),d=smoothstep(.40,.64,f)*band;
 float t=f*1.9+q.x*.9+u.y*.8+Z*.31;vec3 c=.77+.19*cos(6.2832*(t+vec3(0.,.34,.64)));c=mix(c,vec3(.97,.80,.84),.25);
 float rim=smoothstep(.40,.47,f)*(1.-smoothstep(.49,.58,f))*(1.-smoothstep(.3,.62,u.y));c=mix(c,vec3(1.,.68,.36),rim*.75);c+=.12*smoothstep(.6,.75,f);
 float a=d*.84;gl_FragColor=vec4(min(c,1.)*a,a);}`,
        ),
      );
      pgl.linkProgram(pr);
      if (pgl.getProgramParameter(pr, pgl.LINK_STATUS)) {
        pgl.useProgram(pr);
        pgl.bindBuffer(pgl.ARRAY_BUFFER, pgl.createBuffer());
        pgl.bufferData(pgl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), pgl.STATIC_DRAW);
        const l = pgl.getAttribLocation(pr, 'a');
        pgl.enableVertexAttribArray(l);
        pgl.vertexAttribPointer(l, 2, pgl.FLOAT, false, 0, 0);
        pU = (k) => pgl.getUniformLocation(pr, k);
      } else pgl = false;
    }
  }
  if (!pgl || !pU) return null;
  pgl.viewport(0, 0, 360, 230);
  pgl.uniform1f(pU('T'), s % 3000);
  pgl.uniform1f(pU('Z'), seed);
  pgl.uniform1f(pU('A'), W / Math.max(1, hz));
  pgl.drawArrays(pgl.TRIANGLES, 0, 3);
  return pcv;
}
const special = () => (pal().st && wx() !== 'rain' && wx() !== 'snow' ? skyNo() : '');
const lay = () =>
  habits()
    .slice(0, 8)
    .map((h) => (val(h, cur) > 0 ? 1 : 0) + '.' + Math.min(40, total(h)))
    .join();
let homes = [];
function scene() {
  if (!W) return;
  const s = [
    W,
    Hh,
    sky(),
    season(),
    wx(),
    now(),
    lay(),
    litAll(),
    special(),
    cur,
    Math.round(moonAt()[0] * 200),
  ].join();
  if (s !== sig) {
    sig = s;
    paint();
  }
  place();
  if (still.matches) frame(0);
}
function paint() {
  const p = pal(),
    ph = W < 620,
    w = week(),
    ev = special();
  for (const c of [base, skyC, land]) {
    c.width = W * R;
    c.height = Hh * R;
  }
  kx.setTransform(R, 0, 0, R, 0, 0);
  lx.setTransform(R, 0, 0, R, 0, 0);
  bx.setTransform(R, 0, 0, R, 0, 0);
  hz = Math.round(Hh * 0.68);
  let g = kx.createLinearGradient(0, 0, 0, hz);
  p.s.forEach((c, i) => g.addColorStop([0, 0.42, 0.78, 1][i], c));
  kx.fillStyle = g;
  kx.fillRect(0, 0, W, Hh);
  if (p.st) {
    if (ev === 'milky') {
      kx.save();
      kx.translate(W * 0.5, hz * 0.45);
      kx.rotate(-0.5);
      for (let i = 0; i < 46; i++) {
        const x = (hash('mk' + i) - 0.5) * Math.max(W, Hh) * 1.3,
          y = (hash('ml' + i) - 0.5) * 60;
        glow(kx, x, y, 50 + hash('mm' + i) * 70, i % 4 ? '#bcd8d6' : '#ecc9b0', 0.075);
      }
      for (let i = 0; i < 520; i++) {
        const x = (hash('mn' + i) - 0.5) * Math.max(W, Hh) * 1.35,
          y = (hash('mo' + i) + hash('mp' + i) - 1) * 95;
        kx.globalAlpha = 0.25 + hash('mq' + i) * 0.6;
        kx.fillStyle = '#fff6e0';
        kx.fillRect(x, y, 1.1, 1.1);
      }
      kx.restore();
      kx.globalAlpha = 1;
    }
    for (let i = 0; i < (ph ? 90 : 200); i++) {
      const b = hash('t' + i);
      kx.globalAlpha = (p.st > 0.8 ? 0.8 : 0.45) * (0.2 + 0.7 * hash('u' + i)) * (1 - b * 0.6);
      kx.fillStyle = '#fff7e2';
      kx.beginPath();
      kx.arc(hash('s' + i) * W, b * hz * 0.9, 0.5 + hash('v' + i) * 0.8, 0, 7);
      kx.fill();
    }
    for (const k in S.days)
      if (state(k) === 'lit') {
        const x = hash(k) * W,
          y = hz * 0.2 + hash(k + 'q') * hz * 0.5;
        kx.globalAlpha = 0.8;
        glow(kx, x, y, 7, '#f4cc8d', 0.45);
        kx.fillStyle = '#fff0c8';
        kx.beginPath();
        kx.arc(x, y, 1.3, 0, 7);
        kx.fill();
      }
    kx.globalAlpha = 1;
    if (ev === 'saturn') {
      const x = W * (moonAt()[0] > 0.5 ? 0.27 : 0.74),
        y = hz * 0.5,
        r = ph ? 27 : 40;
      glow(kx, x, y, r * 3.4, '#f0d5a8', 0.28);
      kx.save();
      kx.translate(x, y);
      kx.rotate(-0.38);
      const ring = (a, b) => {
        for (const [q, c] of [
          [2.15, '#d9c39a'],
          [1.85, '#a98f78'],
          [1.62, '#efdcb4'],
        ]) {
          kx.strokeStyle = c + 'd0';
          kx.lineWidth = r * 0.13;
          kx.beginPath();
          kx.ellipse(0, 0, r * q, r * q * 0.27, 0, a, b);
          kx.stroke();
        }
      };
      ring(Math.PI, Math.PI * 2);
      const d = kx.createLinearGradient(-r, -r, r, r);
      d.addColorStop(0, '#f8e6c0');
      d.addColorStop(0.6, '#d8ab84');
      d.addColorStop(1, '#7f6c6c');
      kx.fillStyle = d;
      kx.beginPath();
      kx.arc(0, 0, r, 0, 7);
      kx.fill();
      kx.save();
      kx.clip();
      kx.fillStyle = '#a9755f3a';
      for (const y of [-0.45, -0.05, 0.4]) kx.fillRect(-r, y * r, 2 * r, r * 0.16);
      kx.restore();
      ring(0, Math.PI);
      kx.restore();
      kx.lineWidth = 1;
    }
    if (ev === 'comet') {
      const x = W * (moonAt()[0] > 0.5 ? 0.3 : 0.7),
        y = hz * 0.52,
        L = ph ? 150 : 240;
      kx.save();
      kx.translate(x, y);
      kx.rotate(-0.55);
      for (const [a, c, q] of [
        [0, '#cfe9e4', 0.34],
        [0.13, '#f3dcb0', 0.22],
      ]) {
        kx.save();
        kx.rotate(a);
        const d = kx.createLinearGradient(0, 0, L, 0);
        d.addColorStop(0, c + 'cc');
        d.addColorStop(1, c + '00');
        kx.fillStyle = d;
        kx.beginPath();
        kx.moveTo(0, -2.5);
        kx.quadraticCurveTo(L * 0.5, -L * 0.03, L, -L * q * 0.25);
        kx.lineTo(L, L * q * 0.25);
        kx.quadraticCurveTo(L * 0.5, L * 0.03, 0, 2.5);
        kx.fill();
        kx.restore();
      }
      glow(kx, 0, 0, 18, '#fff6de', 0.9);
      kx.fillStyle = '#fffaf0';
      kx.beginPath();
      kx.arc(0, 0, 3, 0, 7);
      kx.fill();
      kx.restore();
    }
  }
  /* soft layered land, with mist between */
  const veil = (y, h, a) => {
    const d = lx.createLinearGradient(0, y - h, 0, y);
    d.addColorStop(0, p.s[3] + '00');
    d.addColorStop(1, p.s[3] + a);
    lx.fillStyle = d;
    lx.globalCompositeOperation = 'source-atop';
    lx.fillRect(0, y - h, W, h);
    lx.globalCompositeOperation = 'source-over';
  };
  hill(
    lx,
    hz,
    hz * 0.34,
    5 + hash('ha' + w) * 3,
    hash('hb' + w) * 6,
    p.h[0],
    mix(p.h[0], p.s[2], 0.45),
  );
  veil(hz, hz * 0.3, 'b0');
  hill(
    lx,
    hz,
    hz * 0.2,
    7 + hash('hc' + w) * 3,
    hash('hd' + w) * 6,
    p.h[1],
    mix(p.h[1], p.h[0], 0.6),
  );
  veil(hz, hz * 0.16, '78');
  const u = ph ? 1.12 : 1.4,
    vx = W * (mxp() > 0.5 ? (ph ? 0.42 : 0.36) : ph ? 0.58 : 0.64),
    sp = ph ? W * 0.172 : 86,
    far = mxp() > 0.5 ? 1 : -1;
  if (((w % 3) + 3) % 3 === 0) {
    const x0 = far > 0 ? vx + sp * 1.6 : 0,
      x1 = far > 0 ? W : vx - sp * 1.6,
      dy = hz - 17 * u,
      c = mix('#d9cdb4', p.h[1], p.st ? 0.62 : 0.3);
    lx.fillStyle = c;
    lx.fillRect(x0, dy, x1 - x0, 3.5 * u);
    for (let x = x0; x < x1; x += 20 * u) {
      lx.beginPath();
      lx.moveTo(x, dy);
      lx.lineTo(x + 20 * u, dy);
      lx.lineTo(x + 20 * u, hz + 1);
      lx.lineTo(x + 17.5 * u, hz + 1);
      lx.lineTo(x + 17.5 * u, dy + 11 * u);
      lx.arc(x + 10 * u, dy + 11 * u, 7.5 * u, 0, Math.PI, true);
      lx.lineTo(x + 2.5 * u, hz + 1);
      lx.lineTo(x, hz + 1);
      lx.fill();
    }
    const edge_ = sp * 1.71 + 25 * u;
    anc.deck = far > 0 ? [vx + edge_, W, dy, u] : [0, vx - edge_, dy, u];
  } else delete anc.deck;
  if (((w % 3) + 3) % 3 === 1) {
    const x = W * (far > 0 ? 0.93 : 0.07),
      y = hz + 1;
    lx.fillStyle = p.h[2];
    lx.beginPath();
    lx.ellipse(x, y, 40 * u, 9 * u, 0, Math.PI, 0);
    lx.fill();
    if (p.st) glow(lx, x, y - 59 * u, 34 * u, '#ffd99a', 0.7);
    lx.fillStyle = mix('#efe3c8', p.h[0], p.st ? 0.45 : 0.2);
    lx.beginPath();
    lx.moveTo(x - 6 * u, y - 6 * u);
    lx.lineTo(x - 3.5 * u, y - 54 * u);
    lx.lineTo(x + 3.5 * u, y - 54 * u);
    lx.lineTo(x + 6 * u, y - 6 * u);
    lx.fill();
    lx.fillStyle = '#ffe3a6';
    lx.fillRect(x - 3 * u, y - 62 * u, 6 * u, 7 * u);
    lx.fillStyle = p.h[2];
    lx.beginPath();
    lx.moveTo(x - 5 * u, y - 62 * u);
    lx.lineTo(x, y - 68 * u);
    lx.lineTo(x + 5 * u, y - 62 * u);
    lx.fill();
  }
  const mound = (q, up, c) => {
    lx.fillStyle = c;
    lx.beginPath();
    lx.moveTo(vx - sp * q, hz + 1);
    lx.bezierCurveTo(vx - sp * q * 0.72, hz - up, vx + sp * q * 0.72, hz - up, vx + sp * q, hz + 1);
    lx.fill();
  };
  const up = 26 * u;
  for (let i = 0; i < 7; i++)
    pine(
      lx,
      vx + (i - 3) * sp * 0.62 + (hash('pn' + w + i) - 0.5) * 12,
      hz - up * 0.6,
      (34 + hash('po' + w + i) * 26) * u,
      mix(p.h[2], p.h[1], 0.45),
    );
  mound(2.7, up * 1.25, mix(p.h[2], p.h[1], 0.5));
  const H = habits().slice(0, 8),
    on = H.filter((h) => val(h, cur) > 0).length;
  if (p.st && on) glow(lx, vx, hz - 24 * u, sp * 2.4, '#ffc079', 0.06 + 0.025 * on);
  homes = [];
  for (const k of ['mill', 'smoke', 'steam', 'wheel']) delete anc[k];
  const back = [1, 2, 3, 5],
    B = H.map((h, i) => ({ h, k: kin(h, i) })),
    rowB = B.filter((b) => back.includes(b.k)),
    rowF = B.filter((b) => !back.includes(b.k)),
    set_ = (l, y, off, q) =>
      l.forEach((b, i) => {
        const x = vx + (i - (l.length - 1) / 2) * sp * 0.98 + off,
          t = total(b.h),
          z = u * q * (0.72 + 0.34 * Math.min(1, Math.sqrt(t / 40))),
          lit = val(b.h, cur) > 0;
        homes.push({ id: b.h.id, x, y: y - 22 * z, r: 26 * u });
        b.x = x;
        b.y = y;
        b.z = z;
        b.lit = lit;
        b.t = t;
      });
  set_(rowB, hz - up * 0.78, -sp * 0.24, 0.92);
  set_(rowF, hz + 1, sp * 0.24, 1);
  const put_ = (b) => {
    house(b.k, b.x, b.y, b.z, b.lit, p);
    if (b.t >= 25) {
      lx.strokeStyle = mix('#efe3c8', p.h[0], 0.3);
      lx.beginPath();
      lx.moveTo(b.x, b.y - 44 * b.z);
      lx.lineTo(b.x, b.y - 60 * b.z);
      lx.stroke();
      lx.fillStyle = '#d98a63';
      lx.beginPath();
      lx.moveTo(b.x, b.y - 60 * b.z);
      lx.lineTo(b.x + 10 * b.z, b.y - 57 * b.z);
      lx.lineTo(b.x, b.y - 53 * b.z);
      lx.fill();
    }
  };
  rowB.forEach(put_);
  mound(2.5, up * 0.5, mix(p.h[2], p.h[1], 0.22));
  for (let i = 0; i < 8; i++) {
    const x = vx + (i - 3.5) * sp * 0.56,
      r = (4 + hash('bu' + i + w) * 4) * u;
    lx.fillStyle = mix(LEAF[season()], p.h[2], 0.5 + 0.2 * (i % 2));
    lx.beginPath();
    lx.ellipse(x, hz + 1, r * 1.5, r, 0, Math.PI, 0);
    lx.fill();
  }
  rowF.forEach(put_);
  sheen = cx.createLinearGradient(0, hz, 0, Hh);
  sheen.addColorStop(0, p.w[0] + '50');
  sheen.addColorStop(0.5, p.w[1] + 'a0');
  sheen.addColorStop(0.85, GROUND[sky()][0] + 'd0');
  sheen.addColorStop(1, GROUND[sky()][0]);
  /* paper grain */
  kx.globalAlpha = 0.05;
  for (let i = 0; i < 2600; i++) {
    kx.fillStyle = i % 2 ? '#fff' : '#000';
    kx.fillRect(hash('gx' + i) * W, hash('gy' + i) * hz, 1.3, 1.3);
  }
  kx.globalAlpha = 1;
}
function place() {
  const lo = Hh - hz,
    ph = W < 620,
    old = new Map(spots.map((q) => [q.id, q])),
    go = homes.filter((b) => val({ id: b.id }, cur) > 0);
  spots = go.map((b) => {
    const o = old.get(b.id),
      a = hash(b.id + cur),
      i = habits().findIndex((h) => h.id === b.id);
    return {
      id: b.id,
      x0: b.x,
      y0: b.y,
      tx: W * (0.08 + 0.84 * ((i * 0.618 + 0.31) % 1)),
      ty: hz * (0.36 + 0.3 * ((i * 0.37 + a * 0.3) % 1)),
      b: o ? o.b : settled ? ft : -99,
      k: (0.5 + a * 0.25) * (ph ? 1 : 1.3),
      x: 0,
      y: hz + lo * 0.35,
      sc: 0.5,
      on: true,
    };
  });
  if (off || ready()) settled = true;
  guestAt = state(now()) === 'lit' ? guestAt || { x: W * 0.3, y: lo * 0.5, f: 1 } : null;
}
function sklantern(c, x, y, k, a) {
  c.globalAlpha = a;
  c.drawImage(lamp, x - 44 * k, y - 44 * k, 88 * k, 88 * k);
  c.fillStyle = '#f6b873';
  c.beginPath();
  c.moveTo(x - 8 * k, y + 13 * k);
  c.bezierCurveTo(x - 16 * k, y - 4 * k, x - 12 * k, y - 19 * k, x, y - 19 * k);
  c.bezierCurveTo(x + 12 * k, y - 19 * k, x + 16 * k, y - 4 * k, x + 8 * k, y + 13 * k);
  c.fill();
  c.fillStyle = '#ffedc2';
  c.beginPath();
  c.ellipse(x, y + 6 * k, 6 * k, 8 * k, 0, 0, 7);
  c.fill();
  c.globalAlpha = 1;
}
function owl(c, x, y, k, s) {
  const f = Math.sin(s * 3.4) * 0.7;
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.fillStyle = '#f1e4c6';
  for (const d of [-1, 1]) {
    c.beginPath();
    c.moveTo(d * 3, -2);
    c.quadraticCurveTo(d * 15, -12 - f * 13, d * 29, -4 - f * 15);
    c.quadraticCurveTo(d * 19, 2 - f * 5, d * 4, 5);
    c.fill();
  }
  c.beginPath();
  c.ellipse(0, 1, 6, 9, 0, 0, 7);
  c.fill();
  c.beginPath();
  c.arc(0, -8, 6, 0, 7);
  c.fill();
  c.fillStyle = '#2b4c52';
  c.beginPath();
  c.arc(-2.3, -8.5, 1.3, 0, 7);
  c.arc(2.3, -8.5, 1.3, 0, 7);
  c.fill();
  c.fillStyle = '#fffaf0';
  c.fillRect(-7, 12, 14, 9);
  c.fillStyle = '#c26a55';
  c.beginPath();
  c.arc(0, 16.5, 1.9, 0, 7);
  c.fill();
  c.restore();
}
function drawMoon(p, dt) {
  const ph = W < 620,
    big = special() === 'moonrise',
    felt = !!day(cur).mood,
    to = moonAge(),
    [fx, fy] = moonAt(),
    x = W * fx,
    y = big ? hz * 0.7 : hz * fy,
    r = big ? (ph ? 62 : 92) : ph ? 22 : 30;
  if (shown === null || still.matches) shown = to;
  shown += (to - shown) * (1 - Math.exp(-dt * 2.4));
  // by day this is the sun, until a mood turns it into a moon
  if (!felt && (big || !p.st)) {
    glow(bx, x, y, r * (big ? 3 : 5), '#fbe6bd', big ? 0.34 : 0.6);
    if (big) return moonface(bx, x, y, r, p, 0.5);
    bx.fillStyle = p.m;
    bx.beginPath();
    bx.arc(x, y, r, 0, 7);
    bx.fill();
    return;
  }
  const light = 0.5 - 0.5 * Math.cos(6.2832 * shown);
  glow(bx, x, y, r * (big ? 3 : 5), '#fbe6bd', 0.08 + (felt ? 0.45 : 0.3) * light);
  moonface(bx, x, y, r, p, shown);
}
function skyMove(s, p) {
  const sx2 = bx;
  const ev = special(),
    ph = W < 620;
  if (ev === 'pearl' || ev === 'pearl2') {
    const c = pearl(s, ev === 'pearl' ? 1 : 4);
    if (c) {
      bx.globalAlpha = p.st > 0.8 ? 0.86 : 0.7;
      bx.drawImage(c, 0, 0, W, hz);
      bx.globalAlpha = 1;
    }
  }
  if (ev === 'meteors')
    for (let i = 0; i < 3; i++) {
      const t = ((s + i * 4.3) % 11) / 1.3;
      if (t < 1) {
        const z = Math.floor((s + i * 4.3) / 11) + 'm' + i,
          x = W * (0.15 + hash(z) * 0.8) - t * W * 0.28,
          y = hz * (0.12 + hash(z + 'y') * 0.35) + t * hz * 0.24,
          d = bx.createLinearGradient(x, y, x + 90, y - 52);
        d.addColorStop(0, '#fffbe9');
        d.addColorStop(1, '#fffbe900');
        bx.globalAlpha = Math.sin(t * 3.14);
        bx.strokeStyle = d;
        bx.lineWidth = 1.8;
        bx.beginPath();
        bx.moveTo(x, y);
        bx.lineTo(x + 90, y - 52);
        bx.stroke();
        bx.globalAlpha = 1;
      }
    }
  if (ev === 'lanterns') {
    for (let i = 0; i < (ph ? 22 : 40); i++) {
      const d = 0.22 + hash('fz' + i) ** 2 * 0.7,
        t = (hash('fy' + i) + s * 0.0032 * (0.6 + d)) % 1;
      sklantern(
        bx,
        W * (0.03 + 0.94 * hash('fx' + i)) + Math.sin(s * 0.2 + i) * 9,
        hz * 0.95 * (1 - t),
        d * (ph ? 0.62 : 0.85),
        Math.min(1, t * 6, (1 - t) * 5) * 0.92,
      );
    }
  }
  for (const q of spots) {
    const e = Math.max(0, Math.min(1, (s - q.b) / (still.matches ? 0.01 : 5.5))),
      z = e < 0.5 ? 2 * e * e : 1 - (2 - 2 * e) ** 2 / 2;
    q.x = q.x0 + (q.tx - q.x0) * z + Math.sin(s * 0.3 + q.tx) * 5 * z;
    sklantern(
      sx2,
      q.x,
      q.y0 + (q.ty - q.y0) * z + Math.sin(s * 0.45 + q.tx) * 3,
      q.k,
      Math.min(1, e * 6),
    );
  }
  const T = now();
  if (
    opens(T.slice(0, 7)) === T ||
    (+T.slice(8) < 8 && mdays(mshift(T.slice(0, 7), -1)).some((k) => state(k) !== 'blank'))
  ) {
    const t = (s * 0.022) % 1.3;
    owl(bx, W * (t * 1.2 - 0.1), hz * (0.5 + 0.07 * Math.sin(s * 0.6)), ph ? 0.8 : 1.2, s);
  }
}
function guestDraw(s, dt, p) {
  if (!guestAt) return;
  const g = guestAt,
    lo = Hh - hz,
    ph = W < 620,
    k = ph ? 0.95 : 1.4,
    z = ZOO[guest()];
  g.x += dt * 11 * Math.sign(g.f);
  if (g.x > W * 0.8) g.t = -1;
  if (g.x < W * 0.2) g.t = 1;
  g.f += ((g.t || 1) - g.f) * Math.min(1, dt * 0.8);
  if (Math.abs(g.f) < 0.06) g.f = 0.06 * (g.t || 1);
  g.a = Math.min(1, (g.a || 0) + dt * 0.35);
  const Y = hz + lo * 0.56 + Math.sin(s * 0.23) * lo * 0.05,
    Q = z.o.map(([a, b]) => [
      g.x + a * g.f * k,
      Y + (b + Math.sin(s * 1.5 - a * 0.08) * 2.4) * k * 0.88,
    ]);
  cx.globalAlpha = g.a * 0.4;
  cx.drawImage(lamp, g.x - 60 * k, Y - 44 * k, 120 * k, 88 * k);
  cx.beginPath();
  Q.forEach((q, j) => (j ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])));
  cx.closePath();
  cx.globalAlpha = g.a * 0.22;
  cx.fillStyle = '#e9f3e2';
  cx.fill();
  cx.globalAlpha = g.a * 0.8;
  cx.strokeStyle = '#fbeccb';
  cx.lineWidth = 1.2;
  cx.stroke();
  cx.lineWidth = 1;
  cx.fillStyle = '#fff8e4';
  Q.forEach((q, j) => {
    cx.globalAlpha = g.a * (0.7 + 0.3 * Math.sin(s * 1.7 + j));
    cx.beginPath();
    cx.arc(q[0], q[1], (j % 3 ? 1.2 : 2.1) * k * 0.85, 0, 7);
    cx.fill();
  });
  cx.globalAlpha = 1;
  fish = [{ mx: g.x, my: Y, k }];
}
function frame(t) {
  if (!W) return;
  const s = t / 1000,
    dt = Math.min(0.05, Math.max(0, s - ft)),
    p = pal(),
    w = wx();
  ft = s;
  fish = [];
  bx.setTransform(R, 0, 0, R, 0, 0);
  bx.drawImage(skyC, 0, 0, W, Hh);
  drawMoon(p, dt);
  skyMove(s, p);
  bx.drawImage(land, 0, 0, W, Hh);
  if (anc.deck && s % 75 < 34) {
    const [x0, x1, y, u] = anc.deck,
      x = x0 - 80 * u + ((s % 75) / 34) * (x1 - x0 + 160 * u);
    bx.save();
    bx.beginPath();
    bx.rect(x0, 0, x1 - x0, hz);
    bx.clip();
    for (let i = 0; i < 3; i++) {
      bx.fillStyle = p.h[2];
      bx.fillRect(x + i * 20 * u, y - 9 * u, 18 * u, 9 * u);
      bx.fillStyle = '#ffdf9f';
      for (let j = 0; j < 3; j++)
        bx.fillRect(x + (2.5 + j * 5 + i * 20) * u, y - 7 * u, 3 * u, 3.5 * u);
    }
    bx.restore();
  }
  if (anc.mill) {
    const [x, y, u] = anc.mill;
    bx.save();
    bx.translate(x, y);
    bx.rotate(s * 0.22);
    bx.scale(u, u);
    for (let i = 0; i < 4; i++) {
      bx.rotate(Math.PI / 2);
      bx.fillStyle = mix(p.h[2], '#0d2831', 0.2);
      bx.fillRect(-0.6, 0, 1.2, 22);
      bx.fillStyle = mix('#f3e8cc', p.h[0], p.st ? 0.4 : 0.1);
      bx.fillRect(0.6, 6, 5, 15);
    }
    bx.restore();
  }
  for (const k of [
    ['smoke', 5],
    ['steam', 6],
  ])
    if (anc[k[0]]) {
      const [x, y, u] = anc[k[0]];
      bx.fillStyle = '#f0eddc';
      for (let i = 0; i < 4; i++) {
        const q = (s * 0.08 + i / 4) % 1;
        bx.globalAlpha = (1 - q) * 0.22;
        bx.beginPath();
        bx.arc(
          x + Math.sin(q * 4 + i) * 3 * u + q * 9 * u,
          y - q * 26 * u,
          (1.5 + q * 4.5) * u,
          0,
          7,
        );
        bx.fill();
      }
      bx.globalAlpha = 1;
    }
  cx.setTransform(R, 0, 0, R, 0, 0);
  cx.drawImage(base, 0, 0, W, Hh);
  for (let y = hz; y < Hh; y += 4) {
    const d = y - hz,
      o =
        Math.sin(y * 0.16 + s * 0.8) * (0.6 + d * 0.014) +
        Math.sin(y * 0.05 - s * 0.45) * d * 0.012,
      sy = Math.max(0, hz - d * 1.08 - 4);
    cx.drawImage(base, 0, sy * R, W * R, 4 * R, o - 8, y, W + 16, 4.6);
  }
  cx.fillStyle = sheen;
  cx.fillRect(0, hz, W, Hh - hz);
  if (w === 'mist' || season() === 'winter')
    for (let i = 0; i < 4; i++) {
      const x =
        ((((hash('mi' + i) + s * 0.002 * (i % 2 ? 1 : -0.7)) % 1) + 1) % 1) * (W + 400) - 200;
      cx.globalAlpha = w === 'mist' ? 0.26 : 0.1;
      cx.drawImage(fogs, x - 260, hz - 34 + i * 10, 520, 62);
    }
  cx.globalAlpha = 1;
  guestDraw(s, dt, p);
  ups = ups.filter((q) => q.t < 1);
  for (const q of ups) {
    q.t += dt / 11;
    const e = Math.max(0, q.t);
    if (q.t > 0)
      sklantern(
        cx,
        q.x + Math.sin(e * 5 + q.p) * 16,
        q.y - e ** 1.3 * q.y * 1.05,
        q.k * (1 - e * 0.55),
        Math.min(1, e * 8, (1 - e) * 5),
      );
  }
  shine(s, p, dt);
  if (w === 'rain') {
    cx.strokeStyle = p.st ? '#dfeae6' : '#5d8283';
    cx.globalAlpha = 0.2;
    cx.beginPath();
    for (let i = 0; i < (W < 620 ? 46 : 100); i++) {
      const t = (hash('rn' + i) + s * (0.6 + hash('rv' + i) * 0.35)) % 1,
        x = hash('rx' + i) * W,
        y = t * Hh * 0.8;
      cx.moveTo(x, y);
      cx.lineTo(x - 1.5, y + 12);
    }
    cx.stroke();
    cx.globalAlpha = 1;
    if (Math.random() < dt * 2)
      splash(Math.random() * W, hz + (Hh - hz) * Math.random() * 0.5, 0.3);
  }
  if (w === 'snow') {
    cx.fillStyle = '#fff';
    for (let i = 0; i < (W < 620 ? 44 : 90); i++) {
      const t = (hash('sn' + i) + s * (0.018 + hash('sv' + i) * 0.02)) % 1;
      cx.globalAlpha = 0.75 * Math.min(1, (1 - t) * 5);
      cx.beginPath();
      cx.arc(
        (hash('sx' + i) * W + Math.sin(s * 0.5 + i) * 14 + W) % W,
        t * Hh * 0.85,
        0.8 + hash('sr' + i) * 1.4,
        0,
        7,
      );
      cx.fill();
    }
    cx.globalAlpha = 1;
  }
}
let gap = 30,
  cost = 4;
function loop(t) {
  if (view === 'home' && !document.hidden && !still.matches && t - last > gap) {
    last = t;
    const a = performance.now();
    frame(t);
    cost = cost * 0.95 + (performance.now() - a) * 0.05;
    gap = cost > 16 ? 48 : 30;
  }
  requestAnimationFrame(loop);
}
function release() {
  if (still.matches) return;
  const n = Math.max(5, spots.length + 3);
  for (let i = 0; i < n; i++)
    ups.push({
      x: W * (0.1 + 0.8 * hash('rl' + i + now())),
      y: hz - 20 - hash('rm' + i) * 20,
      k: (0.35 + hash('rk' + i) * 0.55) * (W < 620 ? 1 : 1.4),
      p: i,
      t: -i * 0.05,
    });
}
const sizeHero = new ResizeObserver(() => {
  const r = cv.getBoundingClientRect();
  if (!r.width) return;
  W = Math.round(r.width);
  Hh = Math.round(r.height);
  R = Math.min(2, devicePixelRatio || 1);
  cv.width = W * R;
  cv.height = Hh * R;
  scene();
  frame(last);
});
sizeHero.observe(cv);
cv.addEventListener('click', (e) => {
  const r = cv.getBoundingClientRect(),
    y = e.clientY - r.top,
    x = e.clientX - r.left;
  let b = null,
    m = 99;
  for (const h of homes) {
    const d = Math.hypot(h.x - x, h.y - y);
    if (d < h.r && d < m) {
      m = d;
      b = h;
    }
  }
  if (b) {
    const h = S.habits[b.id];
    A.hab(b.id);
    if (off || ready())
      return toast(
        h.name +
          (h.kind === 'count'
            ? ', ' + val({ id: b.id }, cur)
            : val({ id: b.id }, cur)
              ? ', lit'
              : ', not today'),
      );
  }
  if (y > hz) {
    splash(e.clientX - r.left, y, 0.8);
    setTimeout(() => splash(e.clientX - r.left, y, 0.45), 320);
  }
});
