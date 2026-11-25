"use client";

import { useEffect, useRef } from "react";

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
// Domain-warped noise (technique from the Groundcrew hero), recoloured: ink violet with a vermilion glow that follows the pointer.
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uPointer;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p*=2.02;a*=.5;}return v;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  vec2 m=(uPointer-.5*uRes)/uRes.y;
  float t=uTime*.06;
  vec2 q=vec2(fbm(p*1.4+t),fbm(p*1.4+vec2(5.2,1.3)-t));
  vec2 r=vec2(fbm(p*1.4+3.*q+vec2(1.7,9.2)+t*1.2),fbm(p*1.4+3.*q+vec2(8.3,2.8)-t));
  float f=fbm(p*1.2+3.*r);
  vec3 base=vec3(.043,.035,.063);
  vec3 violet=vec3(.20,.10,.34);
  vec3 hot=vec3(1.,.36,.21);
  vec3 col=mix(base,violet,smoothstep(.25,.9,f)*.9);
  col=mix(col,hot,smoothstep(.62,1.,r.x*f*1.9)*.38);
  col+=hot*.14*exp(-length(p-m)*3.2);
  col*=1.-smoothstep(.1,1.5,length(p*vec2(.8,1.)));
  col+=(hash(gl_FragCoord.xy+uTime)-.5)*.025;
  gl_FragColor=vec4(col,1.);
}`;

/** Full-bleed WebGL background. Pauses off screen and in hidden tabs; one still frame for reduced motion; plain colour without WebGL. */
export default function Shader() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src); gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT), fs = compile(gl.FRAGMENT_SHADER, FRAG), prog = gl.createProgram();
    if (!vs || !fs || !prog) return;
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes"), uTime = gl.getUniformLocation(prog, "uTime"), uPointer = gl.getUniformLocation(prog, "uPointer");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: canvas.clientWidth * 0.7, y: canvas.clientHeight * 0.4 };
    const smooth = { ...pointer };
    let raf = 0, visible = true, running = false;
    const start = performance.now();
    const draw = (time: number) => {
      const dpr = window.matchMedia("(max-width: 900px)").matches ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr)), h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      smooth.x += (pointer.x - smooth.x) * 0.06; smooth.y += (pointer.y - smooth.y) * 0.06;
      gl.uniform2f(uRes, w, h); gl.uniform1f(uTime, time);
      gl.uniform2f(uPointer, smooth.x * dpr, (canvas.clientHeight - smooth.y) * dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = () => { draw((performance.now() - start) / 1000); raf = requestAnimationFrame(tick); };
    const go = () => { if (!running && visible && !document.hidden && !reduce) { running = true; raf = requestAnimationFrame(tick); } };
    const halt = () => { running = false; cancelAnimationFrame(raf); };
    const lost = (e: Event) => e.preventDefault();
    canvas.addEventListener("webglcontextlost", lost);
    const cleanupGl = () => {
      canvas.removeEventListener("webglcontextlost", lost);
      gl.deleteBuffer(buf); gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
    if (reduce) { draw(8); const ro = new ResizeObserver(() => draw(8)); ro.observe(canvas); return () => { ro.disconnect(); cleanupGl(); }; }
    const onMove = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) go(); else halt(); });
    io.observe(canvas);
    const vis = () => (document.hidden ? halt() : go());
    window.addEventListener("pointermove", onMove);
    document.addEventListener("visibilitychange", vis);
    go();
    return () => { halt(); io.disconnect(); window.removeEventListener("pointermove", onMove); document.removeEventListener("visibilitychange", vis); cleanupGl(); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="shader" />;
}
