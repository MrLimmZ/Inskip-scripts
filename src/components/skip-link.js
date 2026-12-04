// src/components/skip-link.js — lien d'évitement « Aller au contenu ».
//
// Premier élément focusable de la page : au clavier (Tab), il apparaît et
// permet de sauter le menu. Il vise le contenu principal :
//   #main, sinon <main>, sinon [data-main]   (à poser dans Webflow)
// Sans cible, rien n'est ajouté. Style : src/styles/_a11y.scss (.skip-link).

import { t } from "../utils/i18n.js";

export function initSkipLink(root = document) {
  const target = root.querySelector("#main, main, [data-main]");
  if (!target || root.querySelector(".skip-link")) return;
  if (!target.id) target.id = "main";
  // Cible focusable par le script, sans entrer dans l'ordre de tabulation.
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");

  const link = document.createElement("a");
  link.className = "skip-link";
  link.href = `#${target.id}`;
  link.textContent = t("a11y.skip");
  document.body.prepend(link);
}
