"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

// Tracé de la maquette « Section1 -Header - Piste 1 Le héros dans la foule » (repère 1920 × 1080).
// Chaque point porte une pastille turquoise, coude compris (maquette « Section1 -Header new »).
const POINTS: [number, number][] = [
  [1738, 176],
  [1097, 441],
  [1253, 507],
  [1071, 956],
  [1486, 786],
];
const DOTS = [0, 1, 2, 3, 4];
const DOT_R = 6;
const PATH = [0, 1, 2, 3, 4, 0];

/**
 * Constellation animée en autonomie : les points arrivent, tracent les traits,
 * puis dérivent lentement en gardant la forme ; une onde part régulièrement des nœuds.
 * Masquée sur mobile et tablette (HeroPanel.module.css) : l'animation n'y tourne pas.
 */
export default function Constellation({ className }: { className?: string }) {
  const lineRef = useRef<SVGPolylineElement>(null);
  const fillRef = useRef<SVGPolygonElement>(null);
  const dotRefs = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const line = lineRef.current!;
    const fill = fillRef.current!;
    const dots = dotRefs.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pts = POINTS.map(([x, y]) => ({ x, y }));

    const draw = () => {
      const d = PATH.map((i) => `${pts[i].x},${pts[i].y}`).join(" ");
      line.setAttribute("points", d);
      fill.setAttribute("points", d);
      DOTS.forEach((p, k) => dots[k]?.setAttribute("transform", `translate(${pts[p].x} ${pts[p].y})`));
    };

    if (reduce) {
      draw();
      gsap.set(line, { strokeDashoffset: 0 });
      gsap.set(fill, { opacity: 1 });
      gsap.set(dots, { opacity: 1 });
      return;
    }

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1025px)", () => {
      // Départ : points dispersés autour de leur position finale
      const from = pts.map((p) => ({ x: p.x + gsap.utils.random(-260, 260), y: p.y + gsap.utils.random(-200, 200) }));
      pts.forEach((p, i) => Object.assign(p, from[i]));
      draw();

      const intro = gsap.timeline({ delay: 0.4, onUpdate: draw });
      intro
        .to(dots, { opacity: 1, duration: 0.6, stagger: 0.12, ease: "power2.out" }, 0)
        .to(pts, { x: (i) => POINTS[i][0], y: (i) => POINTS[i][1], duration: 2.2, stagger: 0.1, ease: "expo.out" }, 0)
        .to(line, { strokeDashoffset: 0, duration: 2.4, ease: "power3.inOut" }, 0.3)
        // Voile blanc translucide de la forme, une fois le tracé presque fermé
        .to(fill, { opacity: 1, duration: 1.2, ease: "power2.out" }, 1.8);

      // Dérive continue : chaque point flotte autour de sa position
      intro.add(() => {
        pts.forEach((p, i) => {
          const [bx, by] = POINTS[i];
          const wander = () =>
            gsap.to(p, {
              x: bx + gsap.utils.random(-28, 28),
              y: by + gsap.utils.random(-22, 22),
              duration: gsap.utils.random(3, 5.5),
              ease: "sine.inOut",
              onComplete: wander,
            });
          wander();
        });
        gsap.ticker.add(draw);
      });

      // Onde sur un nœud au hasard, en boucle
      const pulse = () => {
        const g = dots[Math.floor(Math.random() * dots.length)];
        const ring = g?.querySelector("circle[data-ring]");
        const r0 = Number(ring?.getAttribute("data-r") ?? 6);
        if (ring) gsap.fromTo(ring, { attr: { r: r0 }, opacity: 0.9 }, { attr: { r: r0 * 7 }, opacity: 0, duration: 1.6, ease: "power2.out" });
        gsap.delayedCall(gsap.utils.random(0.9, 2), pulse);
      };
      gsap.delayedCall(2.6, pulse);

      return () => gsap.ticker.remove(draw);
    });

    return () => mm.revert();
  }, []);

  return (
    <svg
      className={className}
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
    >
      <polygon ref={fillRef} fill="rgba(255,255,255,0.1)" opacity="0" />
      <polyline
        ref={lineRef}
        fill="none"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="1.2"
        vectorEffect="non-scaling-stroke"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset="1"
      />
      {DOTS.map((p, k) => (
        <g
          key={p}
          ref={(el) => {
            dotRefs.current[k] = el;
          }}
          transform={`translate(${POINTS[p][0]} ${POINTS[p][1]})`}
          opacity="0"
        >
          <circle data-ring data-r={DOT_R} r={DOT_R} fill="none" stroke="#11E3C7" strokeWidth="1" vectorEffect="non-scaling-stroke" opacity="0" />
          <circle r={DOT_R} fill="#11E3C7" />
        </g>
      ))}
    </svg>
  );
}
