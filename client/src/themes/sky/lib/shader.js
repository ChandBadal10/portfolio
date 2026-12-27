export const VERTEX = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0., 1.); }`

// One shader, two jobs. FRONT draws only the clouds that pass in front of the
// name, on a transparent canvas, and lets the pointer push them apart.
export const fragment = (front) => `
${front ? '#define FRONT' : ''}
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes, uMoon, uSun, uDrift;
uniform float uTime, uCover, uStars, uCloud, uRange, uMoonR, uMoonA, uSunA, uMoonAge;
uniform vec3 uTop, uMid, uBot, uLit, uShade, uSnow, uRock, uHill;
uniform vec4 uWind[8];
uniform sampler2D uNoise;

float n(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return texture2D(uNoise, (i + f + .5) / 256.).r;
}
const mat2 M = mat2(1.6, 1.2, -1.2, 1.6);

float fbm(vec2 p) {
  float s = 0., a = .5;
  for (int i = 0; i < 4; i++) { s += a * n(p); p = M * p; a *= .5; }
  return s;
}
// Billowed noise: round heads with sharp creases between them, like cumulus.
float puffs(vec2 p) {
  float s = 0., a = .5;
  for (int i = 0; i < 5; i++) { s += a * abs(n(p) * 2. - 1.); p = M * p + 3.1; a *= .52; }
  return s;
}
float cloud(vec2 p, float cover) {
  return fbm(p * vec2(.55, .95)) * 1.15 + puffs(p * 1.25) * .62 - 1.12 + cover;
}

#ifndef FRONT
// Straight lines between random heights, so peaks come to a point and faces stay flat.
float poly(float x) {
  float i = floor(x);
  return mix(texture2D(uNoise, vec2(i + .5, 9.5) / 256.).r, texture2D(uNoise, vec2(i + 1.5, 9.5) / 256.).r, x - i);
}
float ridge(float x) {
  float h = poly(x) * .6 + poly(x * 2.7 + 40.) * .27 + poly(x * 6.3 + 90.) * .13;
  return .25 + 1.35 * h * h;
}
vec3 mountains(vec3 col, vec2 uv, vec2 p, float light) {
  // Far snow range: each face is lit or shaded by which way it turns.
  float x = p.x * 3.1 + 5.;
  float h = uRange * (.5 + .62 * ridge(x));
  float below = h - uv.y;
  if (below > 0.) {
    float zig = poly(below * 34. + floor(x * 2.7) * 7.) - .5;
    float lean = x + zig * min(below, .12) * 3.2;
    float slope = (ridge(lean + .03) - ridge(lean - .03)) * light;
    float lit = smoothstep(-.006, .006, slope);
    float bare = smoothstep(-.006, .006, below - uRange * (.2 + .26 * poly(x * 7.)));
    vec3 c = mix(mix(uRock, uSnow, .32), uSnow, lit);
    c = mix(c, mix(uRock, uSnow, lit * .22), bare);
    c = mix(c, uBot, smoothstep(.0, max(h, .06), below) * .5);
    col = mix(col, c, smoothstep(0., 1.6 / uRes.y, below));
  }
  // Two rows of forested hills in front, softened by valley haze.
  for (int i = 0; i < 2; i++) {
    float k = float(i);
    float hx = p.x * (1.1 + k * .7) + 20. + k * 9.;
    float hh = uRange * (.5 - k * .2) * (.55 + .75 * fbm(vec2(hx, k * 5.))) + n(vec2(hx * 46., 1.)) * .004;
    float b = hh - uv.y;
    vec3 c = mix(mix(uHill, uMid, .42 - k * .3), uBot, smoothstep(0., .16, b) * (.34 - k * .2));
    col = mix(col, c, smoothstep(0., .003, b));
  }
  return col;
}
vec4 moon(vec2 p) {
  float aspect = uRes.x / uRes.y;
  float R = uMoonR * min(1., aspect * 1.05);
  vec2 q = (p - vec2(uMoon.x * aspect, uMoon.y)) / R;
  float r = length(q);
  float body = smoothstep(1.006, .994, r);
  float z = sqrt(max(0., 1. - r * r));
  vec2 s = q / (.62 + .5 * z);
  float seas = smoothstep(.4, .6, fbm(s * 1.35 + 31.4));
  float grit = fbm(s * 7. + 3.);
  float craters = 0.;
  for (int i = 0; i < 7; i++) {
    float k = float(i);
    vec2 c = vec2(sin(k * 2.4 + .6), cos(k * 1.7 + 2.)) * (.26 + .09 * k);
    vec2 to = (s - c) / (.04 + .075 * fract(k * .43 + .1));
    float d = length(to);
    craters += smoothstep(1.05, .7, d) * (.05 + .07 * dot(to, vec2(-.6, .6))) - smoothstep(.35, 0., abs(d - 1.05)) * .025;
  }
  vec3 c = mix(vec3(1., .972, .9), vec3(.83, .81, .83), seas * .62);
  c *= .93 + grit * .14;
  c -= craters;
  c *= .82 + .2 * z;
  float a = uMoonAge * 6.28318;
  float day = smoothstep(-.06, .12, dot(vec3(q, z), vec3(sin(a), 0., -cos(a))));
  c = mix(uMid * .72, c, day);
  float full = .5 - .5 * cos(a);
  float halo = exp(-max(r - 1., 0.) * 1.7) * .34 + exp(-max(r - 1., 0.) * 7.) * .16;
  return vec4(mix(vec3(1., .97, .9) * halo * full, c, body), body);
}
#endif

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec2 lamp = uSunA > .4 ? uSun : uMoon;
  vec2 L = normalize(vec2(lamp.x * aspect, lamp.y) - p + vec2(.001, .3)) * .085;

#ifdef FRONT
  float push = 0.;
  for (int i = 0; i < 8; i++) {
    vec2 d = p - vec2(uWind[i].x * aspect, uWind[i].y);
    push += uWind[i].z * exp(-dot(d, d) * 26.);
  }
  // Thick along the bottom, thinning out as it climbs over the name.
  // The lower left stays clear for the introduction. On a phone that is the whole width.
  float band = smoothstep(.04, .3, uv.y) * smoothstep(.74, .3, uv.y);
  float words = (aspect < 1. ? 1. : smoothstep(.62, .34, uv.x)) * smoothstep(aspect < 1. ? .5 : .42, .3, uv.y);
  float cover = -.16 + band * .66 - words * .5 + uCover * 1.35 - min(push, 1.2) * .5;
  vec2 q = p * 1.75 + vec2(uTime * .022, 0.) + uDrift * 1.6 + 5.;
  float d = cloud(q, cover);
  float alpha = smoothstep(.0, .2, d);
  if (alpha < .002) { gl_FragColor = vec4(0.); return; }
  float light = clamp(.55 + (d - cloud(q + L, cover)) * 2.6, 0., 1.);
  vec3 col = mix(uShade, uLit, smoothstep(.12, .85, light + uCover * .25));
  alpha *= mix(.93, 1., uCover);
  gl_FragColor = vec4(col * alpha, alpha);
#else
  vec3 col = uv.y > .5 ? mix(uMid, uTop, smoothstep(.5, 1.05, uv.y)) : mix(uBot, uMid, smoothstep(.04, .5, uv.y));

  if (uStars > .01) {
    vec2 g = p * 46.;
    vec2 cell = floor(g);
    vec4 r = texture2D(uNoise, (cell + .5) / 256.);
    float size = .035 + .1 * r.b * r.b;
    float star = smoothstep(size, 0., length(fract(g) - .2 - .6 * r.xy)) * step(.8, r.a);
    star *= .55 + .45 * sin(uTime * (1. + r.x * 2.) + r.y * 40.);
    col += star * uStars * smoothstep(.22, .75, uv.y) * vec3(.95, .95, 1.);
  }

  if (uSunA > .01) {
    float s = length(p - vec2(uSun.x * aspect, uSun.y));
    col = mix(col, vec3(1., .95, .8), uSunA * (exp(-s * 3.2) * .75));
    col = mix(col, vec3(1., .985, .93), uSunA * smoothstep(.074, .07, s));
  }

  vec4 m = moon(p);
  col = mix(col + m.rgb * (1. - m.a) * uMoonA, mix(col, m.rgb, uMoonA), m.a);

  // Two depths of cloud. The far one is flatter, slower and closer to the sky.
  for (int i = 0; i < 2; i++) {
    float k = float(i);
    vec2 q = p * (2.5 - k * .9) * vec2(1., 1.5 - k * .3) + vec2(uTime * (.006 + k * .007), 0.) + uDrift * (.35 + k * .5) + k * 17.;
    float cover = uCloud * .8 - .08 + .12 * smoothstep(.95, .3, uv.y) - .07 * k;
    float d = cloud(q, cover);
    float a = smoothstep(0., .17, d) * (.62 + k * .3) * (1. - m.a * .72 * uMoonA);
    if (a > .002) {
      float light = clamp(.5 + (d - cloud(q + L, cover)) * 2.5, 0., 1.);
      vec3 c = mix(uShade, uLit, smoothstep(.15, .85, light));
      c += m.rgb * (1. - m.a) * uMoonA * .5 * (1. - a);
      col = mix(col, mix(c, mix(uBot, uMid, uv.y), .34 - k * .22), a);
    }
  }

  if (uRange > .005) col = mountains(col, uv, p, lamp.x > .5 ? -1. : 1.);
  col += (texture2D(uNoise, gl_FragCoord.xy / 256.).g - .5) / 160.;
  gl_FragColor = vec4(col, 1.);
#endif
}`
