// src/utils/js-attrs.js — attributs JS posés via la prop « Attribut JS » des composants Webflow.
//
// Webflow ne sait pas lier le NOM d'un attribut à une prop : les composants
// (boutons, liens…) exposent donc un seul attribut fixe, data-js, dont la
// valeur liste les attributs voulus. Ce module les recrée avant les autres
// modules, qui lisent ensuite leurs attributs habituels sans rien changer.
//
// STRUCTURE (valeur de la prop « Attribut JS » dans Webflow) :
//   hub-cta                    → data-hub-cta=""
//   mega-trigger=secteurs      → data-mega-trigger="secteurs"
//   slider-prev hub-cta        → plusieurs attributs, séparés par des espaces
// Le préfixe « data- » est facultatif. Un attribut déjà présent n'est pas écrasé.

export function initJsAttrs(root = document) {
  root.querySelectorAll("[data-js]").forEach((el) => {
    el.getAttribute("data-js")
      .split(/\s+/)
      .filter(Boolean)
      .forEach((token) => {
        const [rawName, ...rest] = token.split("=");
        const name = rawName.startsWith("data-") ? rawName : `data-${rawName}`;
        // Nom d'attribut invalide : on l'ignore plutôt que de casser la page.
        if (!/^data-[a-z0-9_.-]+$/i.test(name) || el.hasAttribute(name)) return;
        el.setAttribute(name, rest.join("="));
      });
  });
}
