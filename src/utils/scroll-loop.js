// src/utils/scroll-loop.js — une seule boucle pour toutes les animations liées au scroll.
//
// Lenis fait défiler la vraie fenêtre : l'événement « scroll » suffit, avec ou sans
// Lenis. Les fonctions enregistrées sont appelées une fois par image (rAF) après un
// scroll ou un redimensionnement, puis une première fois au démarrage.
//
//   onScrollFrame(() => { ...lit getBoundingClientRect, écrit des styles... });

const callbacks = new Set();
let scheduled = false;
let listening = false;

function run() {
  scheduled = false;
  callbacks.forEach((cb) => cb());
}

export function requestScrollFrame() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(run);
}

export function onScrollFrame(cb) {
  callbacks.add(cb);
  if (!listening) {
    listening = true;
    window.addEventListener("scroll", requestScrollFrame, { passive: true });
    window.addEventListener("resize", requestScrollFrame);
    window.addEventListener("load", requestScrollFrame);
  }
  requestScrollFrame();
  return () => callbacks.delete(cb);
}

// Outils de calcul partagés.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
