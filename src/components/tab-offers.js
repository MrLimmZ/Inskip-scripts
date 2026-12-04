// src/components/tab-offers.js — range les offres dans le panneau de leur mission.
//
// Webflow ne sait pas filtrer une liste imbriquée sur « offres de cette mission »
// dans une liste de missions. On charge donc toutes les offres dans une liste
// cachée (source), puis le JS déplace chaque offre dans le bon panneau.
//
// STRUCTURE (deux variantes en place dans Webflow) :
//   Accueil :
//     [data-mission-offers-source]          liste cachée
//       [data-mission="slug-mission"]       une offre (slug de sa mission)
//     [data-mission-panel="slug-mission"]   panneau d'une mission
//       [data-mission-offers]               emplacement des offres
//   Template secteur :
//     [data-secteur-offres-source]
//       [data-secteur-offre][data-mission="slug-mission"]
//     [data-tab-panel][data-mission="slug-mission"]
//       [data-secteur-offres-slot]
// À lancer AVANT initTabs (les panneaux sont mesurés une fois remplis).

const RULES = [
  {
    source: "[data-mission-offers-source]",
    item: "[data-mission]",
    panel: (slug) => `[data-mission-panel="${slug}"]`,
    slot: "[data-mission-offers]",
  },
  {
    source: "[data-secteur-offres-source]",
    item: "[data-secteur-offre]",
    panel: (slug) => `[data-tab-panel][data-mission="${slug}"]`,
    slot: "[data-secteur-offres-slot]",
  },
];

export function initTabOffers(root = document) {
  RULES.forEach((rule) => {
    root.querySelectorAll(rule.source).forEach((source) => {
      const scope = source.closest("[data-tabs]") || source.closest("section") || root;
      source.querySelectorAll(rule.item).forEach((item) => {
        const slug = item.getAttribute("data-mission");
        if (!slug) return;
        const panel = scope.querySelector(rule.panel(CSS.escape(slug)));
        const slot = panel && panel.querySelector(rule.slot);
        if (slot) slot.appendChild(item);
      });
    });
  });
}
