// Render the two rings in .color-wave in viewport pixels. Rasterizing a new
// pair of blurred, changing CSS borders each frame can span several screens.
const vertex = `#version 300 es
uniform vec2 viewport, center, scale;
uniform float size;
out vec2 point;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) - .5;
  point = corner * (size + 104.);
  gl_Position = vec4((center + point * scale) / viewport * vec2(2.,-2.) + vec2(-1.,1.),0.,1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 point;
out vec4 color;
uniform vec4 sky;
uniform float size, bend;

// CSS scales all four radii together when the right pair exceeds 100%.
float edge(vec2 p, float width) {
  vec2 delta = p.y < 0. ?
    (p.x < 0. ? vec2(-.04,.03) : vec2(.04,-.03)) :
    (p.x < 0. ? vec2(.01,-.05) : vec2(-.01,.05));
  vec2 radius = width * (.5 + bend * delta) / (1. + .02 * bend);
  vec2 q = max(abs(p) - .5 * width + radius, 0.) / radius;
  return (length(q) - 1.) / max(.000001, length(q / radius) / max(.001, length(q)));
}
vec4 ink(vec3 rgb, float alpha) {
  return vec4(rgb * alpha / 255., alpha) / 255.;
}
vec4 over(vec4 top, vec4 base) {
  return top + base * (1. - top.a);
}
// Gaussian edge coverage. CSS box-shadow uses half the blur radius as sigma.
float shadow(float distance, float blur) {
  float t = abs(distance) * 2. / blur;
  return .5 * (1. - tanh(t * (.797885 + .035677 * t * t)));
}
vec4 ring(float distance, vec4 inside, vec4 outside) {
  float pixel = max(.001, length(vec2(dFdx(distance), dFdy(distance))));
  return mix(inside, outside, clamp(.5 + distance / pixel, 0., 1.));
}
void main() {
  float r = length(point) * 2. / size;
  vec3 white = vec3(255.);
  vec4 shine = ink(white,34.);
  vec4 shade = ink(vec3(53,21,67),12.);
  vec4 light = r < .79 ? mix(vec4(0.),shine,clamp((r-.68)/.11,0.,1.)) :
    r < .84 ? mix(shine,shade,(r-.79)/.05) :
    r < .90 ? mix(shade,vec4(0.),(r-.84)/.06) :
    r < .98 ? mix(vec4(0.),ink(white,51.),(r-.90)/.08) :
    ink(white,51.+34.*min(1.,(r-.98)/.02));
  float d = edge(point,size);
  vec4 fill = over(ink(white,84.) * shadow(d,32.),over(light,sky));
  vec4 base = ring(d,fill,ink(vec3(52,25,75),34.) * shadow(d,30.));
  float inner = edge(point,size*.82);
  color = over(ring(inner,ink(vec3(56,16,74),16.) * shadow(inner,32.),
    ink(white,68.) * shadow(inner,26.)),base);
}`;

type Front = {
  wave: HTMLElement;
  animation: Animation;
  x: number;
  y: number;
  size: number;
  sky?: string;
};

const surfaces = new WeakMap<HTMLElement, (front: Front) => void>();

export function drawWave(root: HTMLElement, front: Front) {
  surfaces.get(root)?.(front);
}

export function mountWaves(root: HTMLElement) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    depth: false,
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const viewport = uniform("viewport"),
    center = uniform("center"),
    scale = uniform("scale");
  const size = uniform("size"),
    bend = uniform("bend"),
    sky = uniform("sky");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:-2";
  canvas.setAttribute("aria-hidden", "true");
  const fronts = new Set<Front>();
  let frame = 0;
  const resize = () => {
    if (!canvas.isConnected) return;
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    const w = Math.round(width * devicePixelRatio),
      h = Math.round(height * devicePixelRatio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(viewport, width, height);
  };
  window.addEventListener("resize", resize);
  const paint = () => {
    frame = 0;
    gl.clear(gl.COLOR_BUFFER_BIT);
    fronts.forEach((front) => {
      if (!front.wave.isConnected || front.animation.playState === "idle") {
        fronts.delete(front);
        return;
      }
      const t = front.animation.effect?.getComputedTiming().progress ?? 0;
      const k = t <= 0.42 ? t / 0.42 : (1 - t) / 0.58;
      const end = t <= 0.42 ? 0.015 : 1;
      gl.uniform2f(scale, end + (0.41 - end) * k, end + (0.44 - end) * k);
      gl.uniform1f(bend, k);
      gl.uniform1f(size, front.size);
      gl.uniform2f(center, front.x, front.y);
      const rgb = front.sky ? parseInt(front.sky.slice(1), 16) : 0;
      gl.uniform4f(
        sky,
        (rgb >> 16) / 255,
        ((rgb >> 8) & 255) / 255,
        (rgb & 255) / 255,
        front.sky ? 1 : 0,
      );
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    if (fronts.size) frame = requestAnimationFrame(paint);
    else canvas.remove();
  };
  surfaces.set(root, (front) => {
    if (front.sky && !/^#[\da-f]{6}$/i.test(front.sky)) return;
    // Keep the native timeline for easing, cancellation and CSS fallback.
    front.wave.hidden = true;
    fronts.add(front);
    if (!canvas.isConnected) {
      root.append(canvas);
      resize();
    }
    if (!frame) frame = requestAnimationFrame(paint);
  });
  function dispose() {
    surfaces.delete(root);
    cancelAnimationFrame(frame);
    fronts.forEach(({ wave }) => {
      wave.hidden = false;
    });
    fronts.clear();
    window.removeEventListener("resize", resize);
    canvas.removeEventListener("webglcontextlost", dispose);
    canvas.remove();
    gl?.deleteProgram(program);
  }
  canvas.addEventListener("webglcontextlost", dispose);
  return dispose;
}
