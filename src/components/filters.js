// src/components/filters.js — filtres de listes CMS (équipe, projets clients, ressources).
//
// STRUCTURE (attributs à poser dans Webflow) :
//   [data-filter-group]                     rangée de filtres (dans la section de la liste)
//     [data-filter="all"]                   pastille « Tous » (ou "tous")
//     [data-filter="paris"]                 pastille avec sa valeur…
//     [data-filter="type"][data-filter-value="article"]   …ou clé + valeur
//     [data-filter-list][aria-controls=id]  pastille qui ouvre un menu
//     [data-filter-panel] (id)              menu déroulant
//       [data-filter-option][data-filter-value="slug"]   option du menu
//   Éléments filtrés (dans la même section) :
//     [data-filter-item] / [data-blog-item] / items de [data-clients-cases-list]
//     Ils sont comparés aux valeurs de leurs attributs data-office, data-blog-type,
//     data-blog-categorie et data-filter-value (sur eux ou leurs enfants).
//   Recherche texte : input [data-blog-search] (ou [data-filter-search]).
//
// ÉTAT : .is-active sur la pastille / option choisie, .is-open sur le menu ouvert
// (.is-scroll-end quand sa liste est défilée jusqu'en bas, .is-align-right s'il dépasse de l'écran),
// .is-filtered-out sur les éléments écartés (styles dans _filters.scss).
// Émet l'événement "inskip:filtered" sur la section (repris par more.js).

import { setState, slugify, topLevelItems, asButton } from "../utils/state.js";

const RESET = new Set(["", "all", "tous", "toutes"]);
const TOKEN_ATTRS = ["data-office", "data-blog-type", "data-blog-categorie", "data-filter-value"];
const CONTROL_SELECTOR = "[data-filter], [data-filter-option]";

function itemsOf(scope) {
  const explicit = scope.querySelectorAll("[data-filter-item], [data-blog-item]");
  const list = explicit.length
    ? [...explicit]
    : [...scope.querySelectorAll("[data-clients-cases-list]")].flatMap(topLevelItems);
  // L'élément masqué est l'item CMS qui contient la carte (sinon la grille garde un trou).
  return [...new Set(list.map((el) => el.closest(".w-dyn-item") || el))];
}

// Valeurs (slugs) portées par un élément et ses enfants.
function tokensOf(unit) {
  const tokens = new Set();
  [unit, ...unit.querySelectorAll(TOKEN_ATTRS.map((a) => `[${a}]`).join(","))].forEach((el) =>
    TOKEN_ATTRS.forEach((attr) => {
      const value = el.getAttribute && el.getAttribute(attr);
      if (value) tokens.add(slugify(value));
    }),
  );
  return tokens;
}

// "livre-blanc" correspond aussi à "livre-blanc-etude".
const matches = (tokens, value) => [...tokens].some((tok) => tok === value || tok.startsWith(`${value}-`));

function valueOf(control) {
  const explicit = control.getAttribute("data-filter-value");
  if (explicit !== null) return slugify(explicit);
  return slugify(control.getAttribute("data-filter") || "");
}

function setupGroup(group) {
  const scope = group.closest("section") || group.parentElement;
  const units = itemsOf(scope).map((unit) => ({ unit, tokens: tokensOf(unit), text: slugify(unit.textContent) }));
  const controls = [...group.querySelectorAll(CONTROL_SELECTOR)].filter((c) => !c.hasAttribute("data-filter-list"));
  const toggles = [...group.querySelectorAll("[data-filter-list]")];
  const search = scope.querySelector("[data-blog-search], [data-filter-search]");
  let active = "";
  let query = "";

  function apply() {
    units.forEach(({ unit, tokens, text }) => {
      const okFilter = !active || matches(tokens, active);
      const okSearch = !query || text.includes(query);
      unit.classList.toggle("is-filtered-out", !(okFilter && okSearch));
    });
    scope.dispatchEvent(new CustomEvent("inskip:filtered", { bubbles: true }));
  }

  // Menus déroulants
  const panelOf = (toggle) => document.getElementById(toggle.getAttribute("aria-controls") || "");
  function closeMenus(except = null) {
    toggles.forEach((toggle) => {
      if (toggle === except) return;
      toggle.setAttribute("aria-expanded", "false");
      setState(panelOf(toggle), "is-open", false);
    });
  }
  toggles.forEach((toggle) => {
    // Menu long : il défile lui-même (Lenis laisse passer la molette) ; .is-scroll-end
    // retire le fondu du bas une fois arrivé en bas de la liste.
    const panel = panelOf(toggle);
    const updateEnd = () =>
      panel?.classList.toggle("is-scroll-end", panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 2);
    if (panel) {
      panel.setAttribute("data-lenis-prevent", "");
      panel.addEventListener("scroll", updateEnd, { passive: true });
    }
    asButton(toggle, () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      closeMenus(toggle);
      toggle.setAttribute("aria-expanded", String(open));
      setState(panel, "is-open", open);
      if (open) {
        // Pas la place à droite : le menu s'aligne sur le bord droit de la pastille.
        panel?.classList.remove("is-align-right");
        if (panel && panel.getBoundingClientRect().right > document.documentElement.clientWidth - 8) {
          panel.classList.add("is-align-right");
        }
        requestAnimationFrame(updateEnd);
      }
    });
  });
  document.addEventListener("click", (e) => {
    if (!group.contains(e.target)) closeMenus();
  });
  group.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenus();
  });

  // Pastilles et options
  function select(control) {
    const value = valueOf(control);
    active = RESET.has(value) ? "" : value;
    [...controls, ...toggles].forEach((c) => {
      c.classList.remove("is-active");
      if (c.hasAttribute("aria-pressed")) c.setAttribute("aria-pressed", "false");
    });
    control.classList.add("is-active");
    if (control.hasAttribute("aria-pressed")) control.setAttribute("aria-pressed", "true");
    // Option d'un menu : la pastille du menu passe aussi en actif.
    const panel = control.closest("[data-filter-panel]");
    const toggle = panel && toggles.find((tg) => panelOf(tg) === panel);
    if (toggle) toggle.classList.add("is-active");
    closeMenus();
    apply();
  }
  controls.forEach((control) => asButton(control, () => select(control)));

  if (search) {
    const form = search.closest("form");
    if (form) form.addEventListener("submit", (e) => e.preventDefault());
    search.addEventListener("input", () => {
      query = slugify(search.value);
      apply();
    });
  }
}

export function initFilters(root = document) {
  root.querySelectorAll("[data-filter-group]").forEach(setupGroup);
}
