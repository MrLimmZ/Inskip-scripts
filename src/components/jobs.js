// src/components/jobs.js — compteur des postes ouverts (page Nous rejoindre).
//
// STRUCTURE (attributs à poser dans Webflow) :
//   [data-rejoindre-jobs]       bloc des offres
//     [data-jobs-count]         texte « 5 offres », recalculé d'après la liste CMS
//     [data-rejoindre-job]      une offre (lien, dans la liste CMS « Postes ouverts »)
// Aucune offre : le compteur est masqué (la liste affiche son message « vide »).

import { t } from "../utils/i18n.js";

export function initJobs(root = document) {
  root.querySelectorAll("[data-rejoindre-jobs]").forEach((block) => {
    const counter = block.querySelector("[data-jobs-count]");
    if (!counter) return;
    const n = block.querySelectorAll("[data-rejoindre-job]").length;
    counter.hidden = n === 0;
    counter.textContent = n === 1 ? t("jobs.count.one") : t("jobs.count", { n });
  });
}
