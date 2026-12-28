const vertex = /* glsl */ `#version 300 es
in vec3 position; in vec3 normal; in vec2 uv;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec2 vUv; out vec3 vW; out vec3 vN; out vec3 vP;
void main() {
  vUv = uv; vP = position;
  vec4 w = modelMatrix * vec4(position, 1.);
  vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`

const head = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv; in vec3 vW; in vec3 vN; in vec3 vP;
uniform vec3 cameraPosition, uColor;
uniform float uFade, uFlare, uMirror, uFloor;
out vec4 frag;
// The floor shows the lower part of everything, upside down and fainter.
float seen() { return uFade * mix(1., .3 * smoothstep(-.95, 0., vW.y - uFloor), uMirror); }
`

/** The sheet itself: tinted, bright near its edges, lit where it is engraved. */
export const face = {
  vertex,
  fragment: `${head}
uniform sampler2D tMap;
uniform float uPhoto, uReady, uRing, uWide, uSolid;
uniform vec2 uHit;
uniform vec3 uPulse;
const float R = .05;
float box(vec2 p) { vec2 q = abs(p) - vec2(uWide, .5) + R; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - R; }
void main() {
  vec2 p = (vUv - .5) * vec2(uWide * 2., 1.);
  float d = box(p), aa = fwidth(d);
  float mask = 1. - smoothstep(-aa, aa * .4, d);
  // A picture is read half a step sharper than its size asks for, so its small text stays crisp.
  vec4 t = texture(tMap, vUv, uMirror * 3. - .5 * uPhoto) * uReady;
  vec3 V = normalize(cameraPosition - vW), N = normalize(vN);
  if (dot(N, V) < 0.) N = -N;
  vec3 r = reflect(-V, N);
  float graze = pow(1. - abs(dot(N, V)), 3.);
  float edge = exp(d * 16.), rim = exp(d * 70.);
  float base = mix(1.2, .85, vUv.y);
  // A long window light that slides over the sheet as it turns.
  float band = p.x * .55 + p.y * .4 + r.x * 1.5;
  float sheen = smoothstep(.34, 0., abs(band + .35)) * .75 + smoothstep(.07, 0., abs(band + .85)) * .5;

  vec3 glass = uColor * (.075 + edge * .34 + rim * .5 + graze * .3) + vec3(1., .9, .88) * sheen * .045;
  glass += (uColor * t.g * .62 + mix(uColor, vec3(1.), .62) * t.r) * base;
  glass = mix(glass, uPulse, t.b);
  glass += uColor * uFlare * (.16 + edge * .5 + t.r * .4);
  float solid = max(.34 + .5 * max(t.r, t.b), uSolid);

  vec3 photo = t.rgb * (1. - .22 * graze) + vec3(1.) * sheen * .05 + uColor * (rim * .8 + uFlare * .1);
  vec3 color = mix(glass, photo, uPhoto * uReady);
  float alpha = mix(solid, 1., uPhoto * uReady);

  float ring = length(p - uHit) - uRing * 1.7;
  float wave = (smoothstep(.16, 0., abs(ring)) * .55 + smoothstep(.02, 0., abs(ring))) * (1. - uRing) * step(.001, uRing);
  color += uPulse * wave;
  frag = vec4(color, alpha) * mask * seen();
}`,
}

/** The cut edge, where the light inside a sheet comes out. */
export const edge = {
  vertex,
  fragment: `${head}
void main() {
  vec3 V = normalize(cameraPosition - vW);
  float turn = abs(dot(normalize(vN), V));
  vec3 c = mix(uColor, vec3(1.), .28 + .3 * turn + uFlare * .3) * (.8 + .4 * turn + uFlare * .5);
  frag = vec4(c, 1.) * seen();
}`,
}

/** The metal foot a sheet stands in, with the light in its slot. */
export const foot = {
  vertex,
  fragment: `${head}
void main() {
  vec3 N = normalize(vN);
  float up = step(.5, abs(vN.y));
  vec3 metal = vec3(.20, .055, .085) * (.55 + .7 * abs(N.z)) + vec3(1., .8, .78) * .05 * smoothstep(.6, 1., vUv.y);
  metal += uColor * .35 * pow(vUv.y, 4.) * (1. - up);
  frag = vec4(mix(metal, uColor * (.5 + uFlare * .5), up), 1.) * seen();
}`,
}

/** Coloured light the sheets throw on the floor. */
export const spill = {
  vertex,
  fragment: `${head}
uniform vec3 uColors[3];
uniform float uFlares[3];
uniform float uGap, uWide;
void main() {
  vec3 sum = vec3(0.);
  for (int i = 0; i < 3; i++) {
    float z = uGap * float(1 - i);
    float d = length(vec2(max(0., abs(vP.x) - uWide), vP.y + z));
    sum += uColors[i] * (.10 * exp(-d * 1.9) + .16 * exp(-d * 8.)) * (1. + uFlares[i] * 1.6);
  }
  frag = vec4(sum, 0.) * uFade;
}`,
}

/** The request on its way from one sheet to the next. */
export const beam = {
  vertex,
  fragment: `${head}
uniform float uHead, uWay, uFrom, uTo;
uniform vec3 uPulse;
void main() {
  float at = mix(uFrom, uTo, vUv.x);
  float behind = (uHead - at) * uWay;
  float trail = behind < 0. ? exp(behind * 60.) : exp(-behind * 5.);
  float across = abs(vUv.y - .5) * 2.;
  float core = exp(-across * across * 90.) + .35 * exp(-across * across * 9.) * exp(-abs(behind) * 14.);
  frag = vec4(uPulse * core * trail * uFade, 0.);
}`,
}

export const ground = {
  vertex: /* glsl */ `#version 300 es
in vec2 position; in vec2 uv; out vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0., 1.); }`,
  fragment: /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv; out vec4 frag;
uniform vec2 uSpot; uniform float uAspect, uGlow;
uniform vec3 uGround, uLight;
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
void main() {
  vec2 p = (vUv - uSpot) * vec2(uAspect, 1.);
  float glow = exp(-dot(p, p) * 1.5);
  vec3 c = mix(uGround, uLight, glow * (.75 + uGlow * .5));
  frag = vec4(c + (grain(gl_FragCoord.xy) - .5) / 255., 1.);
}`,
}
