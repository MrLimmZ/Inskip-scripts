// src/components/header-menu.js — méga-menus (desktop), menu mobile et bouton recherche du header.
//
// STRUCTURE (attributs à poser dans Webflow, composant Header) :
//   [data-header]                                  le header
//   Méga-menus (≥ 992 px) :
//     [data-mega-trigger="missions"]               bouton de la nav (aria-controls="mega-missions")
//     [data-mega-panel="missions"]#mega-missions   panneau
//       [data-mega-tab="slug"]                     ligne de la colonne de gauche (lien vers la fiche)
//       [data-mega-detail="slug"]                  détail affiché au survol / focus de la ligne
//   Menu mobile (< 992 px) :
//     [data-menu-toggle]                           burger (aria-controls="mobile-menu")
//     [data-mobile-menu]#mobile-menu               panneau plein écran (.is-open sur la racine seulement)
//   Recherche :
//     [data-mega-trigger="search"] + [data-mega-panel="search"]   méga-menu de recherche
//                                                  (filtrage dans site-search.js)
//     [data-search-open]                           ancien bouton : mène au champ de recherche des ressources
//
// ÉVÉNEMENT : "inskip:mega-open" émis sur le panneau à son ouverture.
//
// ÉTATS : .is-open sur le panneau ouvert (et ses descendants), sur le burger et le
// menu mobile ; .is-active sur le déclencheur ouvert, l'onglet et le détail actifs ;
// .is-mega-open sur le header ; .is-menu-open sur <html> (blocage du scroll).
// Comme le prototype : ouverture et fermeture au clic (pas au survol) ; un clic
// sur le voile ou hors du header, ou Échap, referme le menu.
// Clavier : Entrée / Espace ouvrent, Échap ferme et rend le focus au déclencheur,
// Flèche bas entre dans le panneau.

import { setState, asButton } from "../utils/state.js";
import { getLocale, t } from "../utils/i18n.js";
import { getLenis } from "../core/core.js";
import { prefersReducedMotion } from "../utils/motion.js";

const DESKTOP = window.matchMedia("(min-width: 992px)");
const SEARCH_PARAM = "recherche";

const FOCUSABLE = "a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])";

// ---------- Méga-menus ----------

function setupMegaMenus(header) {
  const triggers = [...header.querySelectorAll("[data-mega-trigger]")];
  const entries = triggers
    .map((trigger) => {
      const key = trigger.getAttribute("data-mega-trigger");
      const panel = header.querySelector(`[data-mega-panel="${CSS.escape(key)}"]`);
      // Lien accessible bouton → panneau (le composant Webflow ne le porte pas).
      if (panel?.id && !trigger.hasAttribute("aria-controls")) {
        trigger.setAttribute("aria-controls", panel.id);
      }
      return panel ? { key, trigger, panel } : null;
    })
    .filter(Boolean);
  if (!entries.length) return null;

  let current = null;

  // Voile sous le header (comme le prototype) : un clic dessus ferme le menu.
  const scrim = document.createElement("div");
  scrim.className = "mega-scrim";
  scrim.setAttribute("aria-hidden", "true");
  document.body.appendChild(scrim);

  // Page figée pendant que le méga-menu est ouvert.
  const setPageLocked = (locked) => {
    document.documentElement.style.setProperty("--header-h", `${header.getBoundingClientRect().bottom}px`);
    scrim.classList.toggle("is-open", locked);
    const lenis = getLenis();
    if (lenis) locked ? lenis.stop() : lenis.start();
  };

  const close = ({ focusTrigger = false } = {}) => {
    if (!current) return;
    const { trigger, panel } = current;
    setState(panel, "is-open", false);
    setState(trigger, "is-active", false);
    trigger.setAttribute("aria-expanded", "false");
    header.classList.remove("is-mega-open");
    setPageLocked(false);
    if (focusTrigger) trigger.focus();
    current = null;
  };

  const open = (entry) => {
    if (current === entry) return;
    const switching = !!current;
    close();
    setState(entry.panel, "is-open", true);
    setState(entry.trigger, "is-active", true);
    entry.trigger.setAttribute("aria-expanded", "true");
    header.classList.add("is-mega-open");
    setPageLocked(true);
    // Passage d'un menu à l'autre : pas de nouvelle animation d'ouverture.
    if (switching || prefersReducedMotion()) entry.panel.classList.add("is-instant");
    else entry.panel.classList.remove("is-instant");
    current = entry;
    entry.panel.dispatchEvent(new CustomEvent("inskip:mega-open"));
  };

  entries.forEach((entry) => {
    const { trigger, panel } = entry;
    trigger.setAttribute("aria-expanded", "false");
    asButton(trigger, () => (current === entry ? close() : open(entry)));
    setupTabs(panel);

    trigger.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowDown") return;
      e.preventDefault();
      open(entry);
      panel.querySelector(FOCUSABLE)?.focus();
    });
  });

  // Échap, clic extérieur (dont le voile), focus qui sort du header
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && current) close({ focusTrigger: true });
  });
  document.addEventListener("click", (e) => {
    if (current && !header.contains(e.target)) close();
  });
  header.addEventListener("focusout", (e) => {
    if (current && e.relatedTarget && !header.contains(e.relatedTarget)) close();
  });
  // Un clic sur un lien du panneau ferme le menu (navigation dans la page).
  entries.forEach(({ panel }) =>
    panel.addEventListener("click", (e) => {
      if (e.target.closest("a[href]")) close();
    }),
  );
  DESKTOP.addEventListener("change", () => close());
  return { close };
}

// Colonne de gauche -> détail de droite, au survol et au focus.
function setupTabs(panel) {
  const tabs = [...panel.querySelectorAll("[data-mega-tab]")];
  const details = [...panel.querySelectorAll("[data-mega-detail]")];
  if (!tabs.length || !details.length) return;

  const detailFor = (tab, i) => {
    const key = tab.getAttribute("data-mega-tab");
    return details.find((d) => d.getAttribute("data-mega-detail") === key) || details[i] || null;
  };

  const activate = (tab) => {
    const i = tabs.indexOf(tab);
    const detail = detailFor(tab, i);
    tabs.forEach((t) => setState(t, "is-active", t === tab));
    details.forEach((d) => setState(d, "is-active", d === detail));
  };

  tabs.forEach((tab) => {
    tab.addEventListener("mouseenter", () => activate(tab));
    tab.addEventListener("focus", () => activate(tab));
  });
  activate(tabs.find((t) => t.classList.contains("is-active")) || tabs[0]);
}

// ---------- Menu mobile ----------

function setupMobileMenu(header, mega) {
  const toggle = header.querySelector("[data-menu-toggle]");
  const menu = header.querySelector("[data-mobile-menu]") || document.querySelector("[data-mobile-menu]");
  if (!toggle || !menu) return;
  if (!menu.id) menu.id = "mobile-menu";
  toggle.setAttribute("aria-controls", menu.id);

  let isOpen = false;
  const setOpen = (open, { focusToggle = false } = {}) => {
    isOpen = open;
    // Racine seulement : les accordéons du menu gardent leur propre état.
    menu.classList.toggle("is-open", open);
    // Burger et ses icônes (ouvrir / fermer) : combos .is-open.
    setState(toggle, "is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", t(open ? "menu.close" : "menu.open"));
    document.documentElement.classList.toggle("is-menu-open", open);
    const lenis = getLenis();
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) {
      mega?.close();
      menu.querySelector(FOCUSABLE)?.focus();
    } else if (focusToggle) {
      toggle.focus();
    }
  };

  setOpen(false);
  asButton(toggle, () => setOpen(!isOpen));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) setOpen(false, { focusToggle: true });
  });
  // Lien suivi : on ferme (utile pour les ancres de la même page).
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a[href]") && !e.target.closest("[data-accordion-trigger]")) setOpen(false);
  });
  // Passage en desktop : le menu mobile n'a plus lieu d'être.
  DESKTOP.addEventListener("change", (e) => {
    if (e.matches && isOpen) setOpen(false);
  });
  // Tab reste dans le menu ouvert (burger + contenu du menu).
  document.addEventListener("keydown", (e) => {
    if (!isOpen || e.key !== "Tab") return;
    const items = [toggle, ...menu.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
}

// ---------- Recherche ----------
// Pas de moteur de recherche global : le bouton mène au champ de recherche des
// ressources ([data-blog-search]), sur la page Ressources (/blog?recherche).

function searchInput() {
  const field = document.querySelector("[data-blog-search], [data-filter-search]");
  if (!field) return null;
  return field.matches("input") ? field : field.querySelector("input");
}

function focusSearch(input) {
  input.scrollIntoView({ block: "center", behavior: "smooth" });
  input.focus({ preventScroll: true });
}

function setupSearch(header) {
  header.querySelectorAll("[data-search-open]").forEach((btn) => {
    asButton(btn, () => {
      const input = searchInput();
      if (input) focusSearch(input);
      else window.location.href = `${getLocale().prefix}/blog?${SEARCH_PARAM}`;
    });
  });
  // Arrivée sur /blog?recherche : focus du champ.
  if (new URLSearchParams(location.search).has(SEARCH_PARAM)) {
    const input = searchInput();
    if (input) setTimeout(() => focusSearch(input), 300);
  }
}

export function initHeaderMenu(root = document) {
  const header = root.querySelector("[data-header]");
  if (!header) return;
  const mega = setupMegaMenus(header);
  setupMobileMenu(header, mega);
  setupSearch(header);
}
