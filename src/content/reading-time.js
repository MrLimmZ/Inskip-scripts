// src/content/reading-time.js — temps de lecture d'un article.
//
// STRUCTURE (attributs à poser dans Webflow) :
//   [data-res-reading-time]   texte « X min de lecture »
//   [data-res-body]           corps de l'article (rich text CMS)
// Calcul : nombre de mots / 220 mots par minute, 1 min minimum.
// Si l'élément contient déjà un nombre venu du CMS (champ « Temps de lecture »),
// on garde ce nombre et on complète seulement le libellé.

import { t } from "../utils/i18n.js";

const WORDS_PER_MINUTE = 220;

export function initReadingTime(root = document) {
  const body = root.querySelector("[data-res-body]");
  root.querySelectorAll("[data-res-reading-time]").forEach((el) => {
    // Nombre seul dans l'élément = valeur du champ CMS.
    const text = el.textContent.trim();
    const fromCms = /^\d+$/.test(text) ? parseInt(text, 10) : 0;
    let minutes = fromCms > 0 ? fromCms : 0;
    if (!minutes && body) {
      const words = body.textContent.trim().split(/\s+/).filter(Boolean).length;
      minutes = Math.max(1, Math.round(words / WORDS_PER_MINUTE));
    }
    if (minutes) el.textContent = t("reading.time", { min: minutes });
  });
}
