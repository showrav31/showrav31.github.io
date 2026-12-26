export const vertexShader = /* glsl */ `
  attribute vec3 aNetwork;
  attribute vec3 aCharger;
  attribute vec3 aGraph;
  attribute vec3 aHeart;
  attribute vec4 aRand;

  uniform float uTime;
  uniform float uMorph;   // 0..3, one whole number per shape
  uniform float uHeart;   // 0..1
  uniform float uIntro;   // 0..1, particles gather into the first shape
  uniform float uSize;
  uniform float uScale;   // world size of the shape
  uniform vec2 uOffset;   // world position of the shape
  uniform vec2 uField;    // world size of the full view
  uniform vec2 uPointer;  // world position
  uniform float uPush;
  uniform float uYaw;
  uniform float uPitch;

  varying float vAlpha;

  // Each particle starts its own move at a slightly different time, so the shape ripples.
  float phase(float t, float r) {
    float p = clamp(t * 1.7 - r * 0.7, 0.0, 1.0);
    return p * p * (3.0 - 2.0 * p);
  }

  void main() {
    float dust = step(0.9, aRand.w);
    float r = aRand.x;
    float a = phase(clamp(uMorph, 0.0, 1.0), r);
    float b = phase(clamp(uMorph - 1.0, 0.0, 1.0), r);
    float c = phase(clamp(uMorph - 2.0, 0.0, 1.0), r);
    float h = phase(uHeart, r);
    float intro = phase(uIntro, r);

    vec3 p = mix(position, aNetwork, a);
    p = mix(p, aCharger, b);
    p = mix(p, aGraph, c);
    p = mix(p, aHeart, h);

    // In flight, particles swing out and swirl.
    float flight = a * (1.0 - a) + b * (1.0 - b) + c * (1.0 - c) + h * (1.0 - h) + intro * (1.0 - intro);
    float angle = aRand.y * 6.2832 + uTime * 0.4;
    p += vec3(cos(angle), sin(angle * 1.3), sin(angle)) * flight * (0.35 + aRand.z * 0.9);

    // Idle drift.
    float t = uTime * (0.25 + aRand.z * 0.4);
    p += vec3(sin(t + aRand.y * 40.0), cos(t * 0.9 + aRand.x * 40.0), sin(t * 0.7 + aRand.z * 40.0)) * 0.011;

    float cy = cos(uYaw), sy = sin(uYaw), cx = cos(uPitch), sx = sin(uPitch);
    p = vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);
    p = vec3(p.x, p.y * cx - p.z * sx, p.y * sx + p.z * cx);
    p = p * uScale + vec3(uOffset, 0.0);

    // One particle in ten is loose dust that fills the whole view.
    vec3 loose = vec3((aRand.xy - 0.5) * uField * 1.15, (aRand.z - 0.5) * 3.0);
    loose.x += sin(uTime * 0.09 + aRand.y * 30.0) * 0.5;
    loose.y += cos(uTime * 0.07 + aRand.x * 30.0) * 0.5;
    p = mix(p, loose, dust);
    p = mix(loose, p, intro);

    vec2 away = p.xy - uPointer;
    float d = length(away);
    float push = uPush * smoothstep(1.5, 0.0, d);
    p.xy += (away / max(d, 0.001)) * push * 0.85;
    p.z += push * 0.9 * (aRand.z - 0.3);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = mix(0.65 + aRand.z * 0.8, 0.5 + aRand.y * 1.1, dust);
    gl_PointSize = uSize * size * (10.0 / -mv.z);
    vAlpha = mix(0.55 + aRand.y * 0.45, 0.28, dust) * (1.0 - flight * 0.9) * (0.25 + 0.75 * intro);
  }
`

export const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uAlpha;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.26, 0.12, d);
    float halo = smoothstep(0.5, 0.0, d) * 0.3;
    float a = (core + halo) * vAlpha * uAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(uColor, a);
  }
`
