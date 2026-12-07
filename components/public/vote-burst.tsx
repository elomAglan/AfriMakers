"use client";

// Petite étincelle au moment du vote : trois étoiles minuscules jaillissent
// du haut du bouton puis disparaissent. Le bouton lui-même ne bouge pas.
// L'animation passe par l'API Web Animations : aucun CSS global nécessaire.
import { useCallback, useEffect, useRef, useState } from "react";

// Direction (en px) et décalage de départ de chaque étincelle.
const SPARKS = [
  { dx: -11, dy: -9, delay: 0 },
  { dx: 0, dy: -14, delay: 40 },
  { dx: 11, dy: -9, delay: 80 },
];

const SIZE = 8;
const STAR = "polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)";

// `burst` augmente à chaque nouveau vote et relance l'étincelle.
export function useVoteBurst() {
  const [burst, setBurst] = useState(0);
  const fire = useCallback(() => setBurst((b) => b + 1), []);
  return { burst, fire };
}

export function VoteBurst({ burst, color = "#FF6154" }: { burst: number; color?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (burst === 0 || !root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animations = Array.from(root.children).map((el, i) => {
      const { dx, dy, delay } = SPARKS[i];
      return (el as HTMLElement).animate(
        [
          { opacity: 0, transform: "translate(0, 0) scale(0.3) rotate(0deg)" },
          {
            opacity: 1,
            transform: `translate(${dx * 0.6}px, ${dy * 0.6}px) scale(1) rotate(45deg)`,
            offset: 0.35,
          },
          { opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(0.4) rotate(90deg)` },
        ],
        { duration: 550, delay, easing: "ease-out", fill: "both" },
      );
    });

    return () => animations.forEach((a) => a.cancel());
  }, [burst]);

  return (
    <span ref={ref} aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {SPARKS.map((_, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: `calc(50% - ${SIZE / 2}px)`,
            top: -SIZE / 2,
            width: SIZE,
            height: SIZE,
            background: color,
            clipPath: STAR,
            opacity: 0,
          }}
        />
      ))}
    </span>
  );
}
