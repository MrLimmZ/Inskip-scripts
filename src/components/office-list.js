// src/components/office-list.js — liste des bureaux (accueil, équipe, contact).
//
// STRUCTURE (attributs à poser dans Webflow) :
//   [data-office-list]          liste (contient la liste CMS Bureaux)
//     [data-office-row]         une ligne (sinon : 1er enfant de chaque item CMS)
// ÉTAT : .is-current sur la ligne mise en avant et ses enfants (combos
// .office-row.is-current, .office-row-photo.is-current, .office-row-arrow.is-current).
// La première ligne est mise en avant ; le survol ou le focus clavier déplace l'état.

import { setState, topLevelItems } from "../utils/state.js";

export function initOfficeLists(root = document) {
  root.querySelectorAll("[data-office-list]").forEach((list) => {
    const explicit = [...list.querySelectorAll("[data-office-row]")];
    const rows = explicit.length
      ? explicit
      : topLevelItems(list)
          .map((item) => item.firstElementChild)
          .filter(Boolean);
    if (!rows.length) return;

    const setCurrent = (row) => rows.forEach((r) => setState(r, "is-current", r === row));
    rows.forEach((row) => {
      row.addEventListener("pointerenter", () => setCurrent(row));
      row.addEventListener("focusin", () => setCurrent(row));
    });
    setCurrent(rows[0]);
  });
}
