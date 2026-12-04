// src/components/tabs.js — onglets (sélecteurs missions / secteurs, onglets secteurs des bureaux).
//
// STRUCTURE (attributs à poser dans Webflow) :
//   [data-tabs]                          conteneur
//     [data-tab="slug"]                  onglet (lien ou bouton). La valeur est facultative.
//     [data-tab-panel="slug"]            panneau (ou [data-mission-panel="slug"])
// Appariement onglet / panneau : par valeur (data-tab, sinon data-mission) quand
// elle existe des deux côtés, sinon par ordre d'apparition. Les onglets et les
// panneaux peuvent venir de deux listes CMS différentes.
//
// ÉTAT : .is-active sur l'onglet, le panneau et leurs enfants (combos Webflow
// .xxx-tab.is-active, .xxx-panel.is-active, .xxx-tab-dot.is-active…).
// Le premier onglet est ouvert au chargement (ou celui qui a déjà .is-active).
//
// OPTIONS :
//   data-tabs-mobile="accordion"   sous 992 px, un clic sur l'onglet ouvert le referme.

import { setState, ensureId } from "../utils/state.js";
import { BREAKPOINTS, maxWidthQuery } from "../utils/env.js";

const PANEL_SELECTOR = "[data-tab-panel], [data-mission-panel]";

// Item de liste CMS qui enveloppe le panneau (l'attribut est souvent posé sur son
// enfant) : il reçoit aussi l'état, pour les combos .xxx-panel.is-active.
function cmsItemOf(panel) {
  const item = panel && panel.parentElement;
  return item && item.classList.contains("w-dyn-item") && item.children.length === 1 ? item : null;
}

// Valeur d'appariement d'un onglet ou d'un panneau ("" si aucune).
function keyOf(el) {
  return (
    el.getAttribute("data-tab") ||
    el.getAttribute("data-tab-panel") ||
    el.getAttribute("data-mission-panel") ||
    el.getAttribute("data-mission") ||
    ""
  );
}

// Éléments qui appartiennent à ce conteneur (pas à un [data-tabs] imbriqué).
function own(wrap, selector) {
  return [...wrap.querySelectorAll(selector)].filter((el) => el.closest("[data-tabs]") === wrap);
}

function setupTabs(wrap) {
  const tabs = own(wrap, "[data-tab]");
  const panels = own(wrap, PANEL_SELECTOR);
  if (!tabs.length || !panels.length) return;

  const pairs = tabs.map((tab, i) => {
    const key = keyOf(tab);
    const panel = (key && panels.find((p) => keyOf(p) === key)) || panels[i] || null;
    return { tab, panel };
  });

  const accordion = wrap.getAttribute("data-tabs-mobile") === "accordion";
  const mobile = maxWidthQuery(BREAKPOINTS.tablet - 1);
  let current = -1;

  pairs.forEach(({ tab, panel }) => {
    const isTab = tab.getAttribute("role") === "tab";
    if (!tab.hasAttribute("role")) tab.setAttribute("role", "button");
    if (panel) {
      tab.setAttribute("aria-controls", ensureId(panel, "panel"));
      if (isTab) panel.setAttribute("aria-labelledby", ensureId(tab, "tab"));
    }
  });

  function activate(index, { focus = false } = {}) {
    current = index;
    pairs.forEach(({ tab, panel }, i) => {
      const on = i === index;
      setState(tab, "is-active", on);
      setState(panel, "is-active", on);
      const item = cmsItemOf(panel);
      if (item) item.classList.toggle("is-active", on);
      if (tab.getAttribute("role") === "tab") {
        tab.setAttribute("aria-selected", String(on));
        tab.setAttribute("tabindex", on || (index === -1 && i === 0) ? "0" : "-1");
      } else {
        tab.setAttribute("aria-expanded", String(on));
      }
    });
    if (focus && index >= 0) pairs[index].tab.focus();
  }

  pairs.forEach(({ tab }, i) => {
    tab.addEventListener("click", (e) => {
      e.preventDefault();
      if (accordion && mobile.matches && current === i) activate(-1);
      else activate(i);
    });

    tab.addEventListener("keydown", (e) => {
      const last = pairs.length - 1;
      let next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = i === last ? 0 : i + 1;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = i === 0 ? last : i - 1;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = last;
      else if ((e.key === " " || e.key === "Spacebar") && tab.tagName !== "BUTTON") {
        e.preventDefault();
        tab.click();
        return;
      }
      if (next === null || tab.getAttribute("role") !== "tab") return;
      e.preventDefault();
      activate(next, { focus: true });
    });
  });

  const preset = pairs.findIndex(({ tab }) => tab.classList.contains("is-active"));
  activate(preset >= 0 ? preset : 0);
}

export function initTabs(root = document) {
  root.querySelectorAll("[data-tabs]").forEach(setupTabs);
}
