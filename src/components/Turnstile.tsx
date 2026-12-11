"use client";

import { useEffect, useRef } from "react";

type TurnstileApi = {
  render(el: HTMLElement, opts: Record<string, unknown>): string;
  reset(id: string): void;
  remove(id: string): void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<TurnstileApi> | null = null;
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile absent")));
    s.onerror = () => {
      loading = null;
      reject(new Error("Turnstile non chargé"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/**
 * Captcha Cloudflare Turnstile, placé dans le formulaire : il ajoute le champ caché « captcha » envoyé
 * avec la demande. Invisible pour la plupart des visiteurs (case à cocher seulement en cas de doute).
 * Le script n'est chargé qu'à l'approche du formulaire, pour ne pas alourdir la page.
 * `resetKey` : à changer après chaque envoi (un jeton ne sert qu'une fois).
 */
export default function Turnstile({ siteKey, resetKey, className }: { siteKey: string; resetKey: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useRef<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !siteKey) return;
    let dead = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        loadTurnstile()
          .then((t) => {
            if (dead || id.current) return;
            id.current = t.render(el, {
              sitekey: siteKey,
              "response-field-name": "captcha",
              appearance: "interaction-only",
              theme: "light",
              language: "fr",
              size: "flexible",
            });
          })
          .catch((e) => console.error("[contact] captcha indisponible", e));
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el.closest("form") ?? el); // le conteneur est vide (hauteur nulle) tant que rien ne s'affiche
    return () => {
      dead = true;
      io.disconnect();
      if (id.current) window.turnstile?.remove(id.current);
      id.current = null;
    };
  }, [siteKey]);

  useEffect(() => {
    if (resetKey && id.current) window.turnstile?.reset(id.current);
  }, [resetKey]);

  return <div ref={ref} className={className} />;
}
