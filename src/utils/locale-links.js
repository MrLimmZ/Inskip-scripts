// src/utils/locale-links.js — garde la navigation dans la version EN.
//
// Les liens Webflow de type « Page » ou « Fiche CMS » sont déjà préfixés par
// /en sur la version anglaise. Ceux saisis comme URL (« /contact »,
// « /missions/data-ia »…) ne le sont pas et renverraient vers le français :
// sur la version EN, ce module leur ajoute /en.
//
// Ignorés : liens externes, ancres, liens déjà en /en, fichiers (/x.pdf),
// sélecteur de langue ([data-lang-switch]) et liens marqués [data-lang-keep].

import { getLang } from "./i18n.js";

const PREFIX = "/en";

export function initLocaleLinks(root = document) {
  if (getLang() !== "en") return;

  root.querySelectorAll('a[href^="/"]').forEach((link) => {
    const href = link.getAttribute("href");
    if (href.startsWith("//")) return; // externe (//domaine)
    if (href === PREFIX || href.startsWith(`${PREFIX}/`) || href.startsWith(`${PREFIX}?`)) return;
    if (link.closest("[data-lang-switch], [data-lang-keep]")) return;
    if (/\.[a-z0-9]{2,5}(?:[?#]|$)/i.test(href)) return; // fichier
    link.setAttribute("href", href === "/" ? PREFIX : `${PREFIX}${href}`);
  });
}
