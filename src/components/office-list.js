// src/components/office-list.js — liste des bureaux (accueil, équipe, contact) et carte liée.
//
// STRUCTURE (attributs à poser dans Webflow) :
//   [data-office-list]          liste (contient la liste CMS Bureaux)
//     [data-office-row]         une ligne (sinon : 1er enfant de chaque item CMS)
//   Carte (facultative, dans la même section) :
//   [data-office-map]           la carte
//     [data-office-pin="Paris"] un repère ; la valeur (sinon le texte du repère) est
//                               comparée au début du texte de chaque ligne
// ÉTAT : .is-current sur la ligne mise en avant et ses enfants (combos
// .office-row.is-current, .office-row-photo.is-current…) et sur le repère lié.
// .is-in sur la carte quand elle entre à l'écran (repères qui apparaissent).
// La première ligne est mise en avant ; survol, focus clavier ou clic sur un
// repère déplacent l'état, comme dans le prototype.

import { setState, topLevelItems } from "../utils/state.js";
import { prefersReducedMotion } from "../utils/motion.js";

const normalize = (str) =>
  (str || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

// Ligne dont le texte commence par le nom de la ville du repère.
function rowForPin(pin, rows) {
  const city = normalize(pin.getAttribute("data-office-pin") || pin.textContent);
  if (!city) return null;
  return rows.find((row) => normalize(row.textContent).startsWith(city)) || null;
}

function setupMap(map, rows, setCurrent) {
  const pins = [...map.querySelectorAll("[data-office-pin]")];
  const links = new Map();
  pins.forEach((pin, i) => {
    const row = rowForPin(pin, rows);
    if (!row) return;
    links.set(row, pin);
    pin.style.setProperty("--pin-delay", `${0.35 + i * 0.4}s`);
    pin.addEventListener("pointerenter", () => setCurrent(row));
    pin.addEventListener("click", () => setCurrent(row));
  });

  // Repères qui apparaissent quand la carte entre à l'écran.
  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
    map.classList.add("is-in");
  } else {
    map.classList.add("is-map-ready");
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        map.classList.add("is-in");
        io.disconnect();
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(map);
  }
  return (row) => pins.forEach((pin) => setState(pin, "is-current", links.get(row) === pin));
}

export function initOfficeLists(root = document) {
  root.querySelectorAll("[data-office-list]").forEach((list) => {
    const explicit = [...list.querySelectorAll("[data-office-row]")];
    const rows = explicit.length
      ? explicit
      : topLevelItems(list)
          .map((item) => item.firstElementChild)
          .filter(Boolean);
    if (!rows.length) return;

    let syncMap = null;
    const setCurrent = (row) => {
      rows.forEach((r) => setState(r, "is-current", r === row));
      if (syncMap) syncMap(row);
    };

    const scope = list.closest("section") || root;
    const map = scope.querySelector("[data-office-map]");
    if (map) syncMap = setupMap(map, rows, setCurrent);

    rows.forEach((row) => {
      row.addEventListener("pointerenter", () => setCurrent(row));
      row.addEventListener("focusin", () => setCurrent(row));
    });
    setCurrent(rows[0]);
  });
}
