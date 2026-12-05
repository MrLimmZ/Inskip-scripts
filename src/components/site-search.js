// src/components/site-search.js — recherche du header : filtre en direct les pages CMS
// (missions, offres, secteurs, études de cas, ressources, bureaux) du méga-menu « search ».
//
// STRUCTURE (attributs à poser dans Webflow, composant Header) :
//   [data-mega-trigger="search"]           bouton loupe (ouverture gérée par header-menu.js)
//   [data-mega-panel="search"]             panneau
//     input[data-search-input]             champ de recherche
//     [data-search-group]                  groupe (titre + liste CMS)
//       [data-search-item]                 lien d'un résultat (dans l'item de la liste CMS)
//     [data-search-empty]                  message « aucun résultat »
//
// OPTION :
//   data-search-limit="4"   (sur le groupe) nombre de liens montrés avant toute saisie
//
// Recherche sans accents ni casse, sur tout le texte du lien (titre + client…) ;
// chaque mot tapé doit s'y trouver. Les groupes sans résultat sont masqués.
// Clavier : Flèche bas / haut entre le champ et les résultats, Entrée ouvre le
// premier résultat, Échap vide le champ (puis ferme le menu).
// État : .is-hidden sur les items et groupes écartés (styles dans _states.scss).

import { slugify } from "../utils/state.js";

const DEFAULT_LIMIT = 4;

function setupSearch(panel) {
  const input = panel.querySelector("[data-search-input]");
  const empty = panel.querySelector("[data-search-empty]");
  if (!input) return;

  const groups = [...panel.querySelectorAll("[data-search-group]")].map((group) => ({
    group,
    limit: parseInt(group.getAttribute("data-search-limit"), 10) || DEFAULT_LIMIT,
    items: [...group.querySelectorAll("[data-search-item]")].map((link) => ({
      link,
      // L'item de la liste CMS est masqué (sinon la liste garde un trou).
      unit: link.closest(".w-dyn-item") || link,
      text: slugify(link.textContent),
    })),
  }));

  if (empty) empty.setAttribute("role", "status");

  function apply() {
    const words = slugify(input.value).split("-").filter(Boolean);
    let total = 0;
    groups.forEach(({ group, limit, items }) => {
      let shown = 0;
      items.forEach(({ unit, text }) => {
        const match = words.every((w) => text.includes(w));
        // Sans saisie : seulement les premiers liens de chaque groupe.
        const visible = match && (words.length > 0 || shown < limit);
        unit.classList.toggle("is-hidden", !visible);
        if (visible) shown += 1;
      });
      group.classList.toggle("is-hidden", shown === 0);
      total += shown;
    });
    empty?.classList.toggle("is-hidden", total > 0);
  }

  const visibleLinks = () => groups.flatMap(({ items }) => items).filter(({ unit }) => !unit.classList.contains("is-hidden")).map(({ link }) => link);

  input.addEventListener("input", apply);

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      visibleLinks()[0]?.focus();
    } else if (e.key === "Enter") {
      const first = visibleLinks()[0];
      if (first && input.value.trim()) {
        e.preventDefault();
        first.click();
      }
    } else if (e.key === "Escape" && input.value) {
      // Premier Échap : vide le champ sans fermer le menu.
      e.stopPropagation();
      input.value = "";
      apply();
    }
  });

  // Flèches entre les résultats ; Flèche haut depuis le premier revient au champ.
  panel.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const links = visibleLinks();
    const i = links.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    if (e.key === "ArrowDown") links[Math.min(i + 1, links.length - 1)].focus();
    else if (i === 0) input.focus();
    else links[i - 1].focus();
  });

  // Ouverture du panneau (header-menu.js) : focus dans le champ, texte sélectionné.
  panel.addEventListener("inskip:mega-open", () => {
    requestAnimationFrame(() => {
      input.focus({ preventScroll: true });
      input.select();
    });
  });

  apply();
}

export function initSiteSearch(root = document) {
  root.querySelectorAll('[data-mega-panel="search"]').forEach(setupSearch);
}
