// src/animations/reveal.js — blocs qui apparaissent en montant à l'entrée dans l'écran.
//
// STRUCTURE (attribut à poser dans Webflow) :
//   [data-reveal]            bloc (titre de section, carte, carte des bureaux…)
// OPTION :
//   data-reveal-delay="0.15" retard en secondes
// Comme le prototype : fondu + montée de 40 px quand le bloc dépasse 88 % de
// l'écran, une seule fois. Rien si prefers-reduced-motion ou sans IntersectionObserver.
// ÉTAT : .is-reveal (prêt) puis .is-in (visible).

import { prefersReducedMotion } from "../utils/motion.js";

export function initReveal(root = document) {
  const targets = [...root.querySelectorAll("[data-reveal]")];
  if (!targets.length || prefersReducedMotion() || typeof IntersectionObserver === "undefined") return;

  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }),
    { rootMargin: "0px 0px -12% 0px" },
  );

  targets.forEach((el) => {
    // Déjà à l'écran au chargement (haut de page) : pas d'animation.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.88) return;
    const delay = parseFloat(el.getAttribute("data-reveal-delay"));
    if (delay) el.style.transitionDelay = `${delay}s`;
    el.classList.add("is-reveal");
    io.observe(el);
  });
}
