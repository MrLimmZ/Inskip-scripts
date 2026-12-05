// src/animations/office-map.js — carte des bureaux des bentos (Missions, Secteurs) :
// apparition au scroll, puis survol des bureaux.
//
// STRUCTURE (attributs à poser dans Webflow, HTML ou SVG) :
//   [data-office-map]            carte (zone de survol)
//     [data-office-map-motif]    fond de carte (img, ou <image> du SVG)
//     [data-office-map-links]    liaisons entre bureaux (img, ou <g> SANS transform)
//     [data-office-map-pin]      un bureau (Paris, Berlin…)
//       [data-office-map-badge]  pastille Inskip (div, ou <g> SANS transform)
//       [data-office-map-label]  nom du bureau (texte ; en SVG : le rect ET le text)
// En SVG, ne jamais poser badge / liaisons sur un <g transform="…"> : la
// transformation CSS remplacerait sa position.
//
// Apparition : le fond se dévoile, les liaisons se tracent de gauche à droite,
// puis les bureaux surgissent un par un (styles dans _office-map.scss).
// Survol : fond légèrement zoomé, bureau survolé mis en avant, les autres s'estompent.
// ÉTAT : .is-map-ready (prêt à animer) puis .is-in (visible) sur la carte.
// Mouvement réduit : rien n'est masqué, pas d'apparition (le survol reste sobre).

import { prefersReducedMotion } from "../utils/motion.js";

export function initOfficeMaps(root = document) {
  const maps = [...root.querySelectorAll("[data-office-map]")];
  if (!maps.length) return;

  maps.forEach((map) => {
    // Ordre d'apparition des bureaux (variable CSS --i).
    map.querySelectorAll("[data-office-map-pin]").forEach((pin, i) => pin.style.setProperty("--i", i));
  });

  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") return;

  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }),
    { rootMargin: "0px 0px -20% 0px" },
  );

  maps.forEach((map) => {
    map.classList.add("is-map-ready");
    io.observe(map);
  });
}
