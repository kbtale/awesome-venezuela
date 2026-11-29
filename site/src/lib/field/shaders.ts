export const VERTEX_SHADER = `
uniform vec2 uOffset;
uniform vec2 uSize;
uniform vec2 uView;
uniform float uBend;
uniform float uReveal;
varying vec2 vUv;

void main() {
  vUv = uv;
  float s = mix(0.92, 1.0, uReveal);
  vec2 rel = uOffset + vec2(position.x, -position.y) * uSize * s;
  vec2 ndc = rel / uView;
  float r2 = dot(ndc, ndc);
  ndc *= 1.0 - 2.0 * uBend * r2 / (1.0 + r2);
  gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
}
`;

export const FRAGMENT_SHADER = `
uniform sampler2D uMap;
uniform sampler2D uMap2;
uniform vec2 uSize;
uniform float uAspect;
uniform float uRadius;
uniform vec2 uShift;
uniform float uHover;
uniform float uReveal;
uniform float uZoom;
uniform float uAlt;
varying vec2 vUv;

vec2 cover(vec2 uv) {
  float ta = uSize.x / uSize.y;
  vec2 s = ta > uAspect ? vec2(1.0, uAspect / ta) : vec2(ta / uAspect, 1.0);
  return (uv - 0.5) * s + 0.5;
}

void main() {
  vec2 uv = cover(vUv);
  uv = (uv - 0.5) * (1.0 - 0.04 * uHover * uZoom) + 0.5;
  vec3 col;
  col.r = texture2D(uMap, uv + uShift).r;
  col.g = texture2D(uMap, uv).g;
  col.b = texture2D(uMap, uv - uShift).b;
  if (uAlt > 0.5) {
    col = mix(col, texture2D(uMap2, uv).rgb, uHover);
  } else {
    col = mix(col, col * 1.06 + 0.015, uHover);
  }
  vec2 p = (vUv - 0.5) * uSize;
  vec2 q = abs(p) - uSize * 0.5 + uRadius;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float a = 1.0 - smoothstep(-1.0, 0.5, d);
  gl_FragColor = vec4(col, a * uReveal);
}
`;
