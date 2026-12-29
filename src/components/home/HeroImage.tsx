"use client";

import { useEffect, useRef } from "react";
import { liteGraphics, onIdle, softwareGL } from "@/lib/idle";

// Effet au survol inspiré de philos.site : autour du curseur, la photo s'éclaire,
// des ondes concentriques la déforment et les canaux RVB se décalent ; grain animé partout.
// « La foule qui file » : avec un masque (blanc = l'héroïne), la foule autour glisse et s'étire
// vers la droite en continu, l'héroïne reste nette.

// WebGL direct, sans three.js : un seul rectangle plein cadre n'a pas besoin de la bibliothèque (180 Ko).

const vertexShader = /* glsl */ `
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform sampler2D uMask;
  uniform float uFlow;
  uniform vec2 uImageRes;
  uniform vec2 uPlaneRes;
  uniform vec2 uMouse;
  uniform float uTime;
  uniform float uHover;
  uniform float uSpeed;
  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
               mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x), f.y);
  }

  vec3 rgb(vec2 uv, float shift) {
    return vec3(texture2D(uMap, uv + vec2(shift, 0.0)).r,
                texture2D(uMap, uv).g,
                texture2D(uMap, uv - vec2(shift, 0.0)).b);
  }

  // Équivalent de background-size: cover; background-position: right center
  vec2 coverUv(vec2 uv) {
    float rp = uPlaneRes.x / uPlaneRes.y;
    float ri = uImageRes.x / uImageRes.y;
    vec2 s = rp < ri ? vec2(rp / ri, 1.0) : vec2(1.0, ri / rp);
    return uv * s + vec2(1.0 - s.x, (1.0 - s.y) * 0.5);
  }

  void main() {
    vec2 asp = vec2(uPlaneRes.x / uPlaneRes.y, 1.0);
    vec2 uv = vUv;

    // Zone de lumière autour du curseur
    float d = distance(uv * asp, uMouse * asp);
    float zone = smoothstep(0.48, 0.0, d) * uHover;

    // Ondes concentriques, plus fortes quand la souris bouge vite
    vec2 dir = normalize((uv - uMouse) * asp + 0.0001);
    uv += dir / asp * sin(d * 38.0 - uTime * 5.0) * 0.01 * zone * (1.0 + uSpeed * 2.5);

    // Léger zoom vers le curseur
    uv = mix(uv, uMouse, 0.03 * zone);

    vec2 cuv = coverUv(uv);
    float shift = 0.008 * zone;
    vec3 tex;

    // Foule : bande des passants (hors ciel, sol et zone noire de gauche), sauf l'héroïne
    float band = smoothstep(0.14, 0.3, cuv.y) * smoothstep(0.82, 0.68, cuv.y) * smoothstep(0.28, 0.48, cuv.x);
    float flow = uFlow * band * (1.0 - texture2D(uMask, cuv).r);
    if (flow > 0.001) {
      // Ondulation horizontale qui voyage vers la droite + traînée de flou directionnel
      float n = vnoise(vec2(cuv.x * 7.0 - uTime * 0.9, cuv.y * 26.0)) * 0.6
              + vnoise(vec2(cuv.x * 3.0 - uTime * 0.45, cuv.y * 8.0 + 5.0)) * 0.4;
      float dx = (n - 0.5) * 0.016 * flow;
      vec3 acc = vec3(0.0);
      float wsum = 0.0;
      for (int i = 0; i < 8; i++) {
        float f = float(i) / 7.0;
        float w = 1.0 - f * 0.7;
        acc += rgb(cuv + vec2(dx - (f - 0.25) * 0.014 * flow, 0.0), shift) * w;
        wsum += w;
      }
      tex = acc / wsum;
    } else {
      tex = rgb(cuv, shift);
    }

    // « En plein jour » : contraste et luminosité relevés, pointe de turquoise dans les clairs
    float lum = dot(tex, vec3(0.299, 0.587, 0.114));
    vec3 lit = clamp((tex - 0.02) * 2.1, 0.0, 1.0);
    lit += vec3(0.067, 0.89, 0.78) * 0.06 * smoothstep(0.1, 0.4, lum);
    vec3 col = mix(tex, lit, zone);

    col += (hash12(vUv * 900.0 + fract(uTime) * 100.0) - 0.5) * 0.05;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const UNIFORMS = ["uMap", "uMask", "uFlow", "uImageRes", "uPlaneRes", "uMouse", "uTime", "uHover", "uSpeed"] as const;

/** Programme et rectangle plein cadre ; null si le navigateur ne peut pas le compiler. */
function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(program, n)])) as Record<
    (typeof UNIFORMS)[number],
    WebGLUniformLocation | null
  >;
  return u;
}

/** Charge une image dans l'unité de texture `unit`. */
function loadTexture(gl: WebGLRenderingContext, src: string, unit: number, onLoad: (img: HTMLImageElement) => void) {
  const img = new Image();
  img.onload = () => {
    if (gl.isContextLost()) return;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    onLoad(img);
  };
  img.src = src;
  return () => (img.onload = null);
}

/** Photo de fond du hero en WebGL, réactive au survol. Le fond CSS reste en dessous en secours. */
export default function HeroImage({ src, maskSrc, className }: { src: string; maskSrc?: string; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let dispose: (() => void) | void;
    const setup = () => {
      const canvas = canvasRef.current!;
      const host = canvas.parentElement!;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, failIfMajorPerformanceCaveat: true });
      const u = gl && createProgram(gl);
      if (!gl || !u) return; // pas de WebGL, ou WebGL sans carte graphique (lent) : on garde le fond CSS
      const lite = liteGraphics();
      const dpr = lite ? 1 : Math.min(window.devicePixelRatio, 1.5);
      gl.uniform1i(u.uMap, 0);
      gl.uniform1i(u.uMask, 1);

      let ready = false;
      let masked = false;
      const stopImage = loadTexture(gl, src, 0, (img) => {
        gl.uniform2f(u.uImageRes, img.naturalWidth, img.naturalHeight);
        ready = true;
        canvas.style.opacity = "1";
      });
      const stopMask = maskSrc ? loadTexture(gl, maskSrc, 1, () => (masked = true)) : undefined;

      const resize = () => {
        const { width, height } = canvas.getBoundingClientRect();
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(u.uPlaneRes, width, height);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);

      // Souris (repère UV : origine en bas à gauche), lissée dans la boucle
      const target = { x: 0.75, y: 0.5 };
      const mouse = { ...target };
      let inside = false;
      let speed = 0;
      let last = { x: 0, y: 0 };
      const onMove = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        target.x = (e.clientX - r.left) / r.width;
        target.y = 1 - (e.clientY - r.top) / r.height;
        speed += Math.hypot(e.clientX - last.x, e.clientY - last.y) / r.width;
        last = { x: e.clientX, y: e.clientY };
        inside = true;
      };
      const onLeave = () => {
        inside = false;
      };
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);

      // Ne rend que si la photo est à l'écran
      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(host);

      let raf = 0;
      let before = performance.now();
      let acc = 0;
      let time = 0;
      let flow = 0;
      let hover = 0;
      let smoothSpeed = 0;
      const loop = () => {
        raf = requestAnimationFrame(loop);
        const now = performance.now();
        acc += (now - before) / 1000;
        before = now;
        // Écrans allégés : 30 images/s
        if (!visible || !ready || (lite && acc < 0.03)) return;
        const dt = Math.min(acc, 0.05);
        acc = 0;
        const k = 1 - Math.exp(-dt * 7);
        time += dt;
        mouse.x += (target.x - mouse.x) * k;
        mouse.y += (target.y - mouse.y) * k;
        // La foule se met en mouvement en douceur une fois le masque chargé
        flow += ((masked ? 1 : 0) - flow) * (1 - Math.exp(-dt * 0.8));
        hover += ((inside ? 1 : 0) - hover) * (1 - Math.exp(-dt * 4));
        speed *= Math.exp(-dt * 3);
        smoothSpeed += (Math.min(speed, 1) - smoothSpeed) * k;
        gl.uniform1f(u.uTime, time);
        gl.uniform2f(u.uMouse, mouse.x, mouse.y);
        gl.uniform1f(u.uFlow, flow);
        gl.uniform1f(u.uHover, hover);
        gl.uniform1f(u.uSpeed, smoothSpeed);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      loop();

      // Le contexte reste attaché au canvas (React peut remonter le composant dessus) : le navigateur le libère avec lui
      return () => {
        cancelAnimationFrame(raf);
        stopImage();
        stopMask?.();
        io.disconnect();
        ro.disconnect();
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerleave", onLeave);
      };
    };
    // Une fois la page affichée et le navigateur au repos ; sans carte graphique, on garde l'image fixe
    const stop = onIdle(() => {
      if (!softwareGL()) dispose = setup();
    });
    return () => {
      stop();
      dispose?.();
    };
  }, [src, maskSrc]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
