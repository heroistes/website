"use client";

import { useEffect } from "react";

/**
 * Met en pause les animations CSS en boucle (grain, bandeaux, repères) quand leur bloc est hors de
 * l'écran : invisibles, elles occupaient quand même le processeur en permanence. La pause passe par
 * [data-offscreen] (globals.css), pour laisser agir les pauses propres aux composants.
 */
export default function PauseOffscreen() {
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        e.target.toggleAttribute("data-offscreen", !e.isIntersecting);
        if (!e.target.isConnected) io.unobserve(e.target);
      }
    }, { rootMargin: "100px" });

    const watch = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return;
      const loops = target.getAnimations().some((a) => a.effect?.getTiming().iterations === Infinity);
      const pseudo = ["::before", "::after"].some((p) => getComputedStyle(target, p).animationIterationCount.includes("infinite"));
      if (loops || pseudo) io.observe(target);
    };

    // Animations déjà lancées, puis toutes celles qui démarrent (autre page, autre taille d'écran)
    document.getAnimations().forEach((a) => watch((a.effect as KeyframeEffect | null)?.target ?? null));
    const onStart = (e: AnimationEvent) => watch(e.target);
    document.addEventListener("animationstart", onStart);
    return () => {
      document.removeEventListener("animationstart", onStart);
      io.disconnect();
      document.querySelectorAll("[data-offscreen]").forEach((el) => el.removeAttribute("data-offscreen"));
    };
  }, []);

  return null;
}
