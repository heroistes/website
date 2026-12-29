/**
 * Lance `cb` une fois la page chargée et le navigateur au repos : les effets décoratifs (WebGL) ne
 * retardent ni l'affichage ni les premières interactions. Renvoie une fonction d'annulation.
 */
export function onIdle(cb: () => void): () => void {
  let id = 0;
  let cancelled = false;
  const run = () => {
    if (cancelled) return;
    const go = () => !cancelled && cb();
    id = typeof requestIdleCallback === "function" ? requestIdleCallback(go, { timeout: 2500 }) : window.setTimeout(go, 300);
  };
  if (document.readyState === "complete") run();
  else window.addEventListener("load", run, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener("load", run);
    if (typeof cancelIdleCallback === "function") cancelIdleCallback(id);
    window.clearTimeout(id);
  };
}

/** Comme `onIdle`, mais attend en plus que `el` soit à moins d'un écran et demi du visiteur. */
export function onNear(el: Element, cb: () => void): () => void {
  let io: IntersectionObserver | undefined;
  const stop = onIdle(() => {
    io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io!.disconnect();
        cb();
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(el);
  });
  return () => {
    stop();
    io?.disconnect();
  };
}

/** Petits écrans ou écrans tactiles : rendu WebGL allégé (densité 1, 30 images/s). */
export const liteGraphics = () => window.matchMedia("(max-width: 1024px), (pointer: coarse)").matches;

/**
 * Vrai si WebGL serait calculé par le processeur (aucune carte graphique : SwiftShader, llvmpipe…).
 * Dans ce cas on garde l'image fixe de secours : l'animation bloquerait la page à chaque image.
 */
let soft: boolean | undefined;
export function softwareGL(): boolean {
  if (soft !== undefined) return soft;
  try {
    const gl = document.createElement("canvas").getContext("webgl", { failIfMajorPerformanceCaveat: true });
    if (!gl) return (soft = true);
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return (soft = /swiftshader|llvmpipe|software|basic render/i.test(name));
  } catch {
    return (soft = true);
  }
}
