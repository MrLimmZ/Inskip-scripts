// src/components/share.js — boutons de partage d'un article.
//
// STRUCTURE (attributs à poser dans Webflow) :
//   [data-share="linkedin"]   ouvre le partage LinkedIn de la page
//   [data-share="copy"]       copie l'adresse de la page (retour : .is-active 2 s
//                             + aria-label « Lien copié »)

import { t } from "../utils/i18n.js";
import { asButton } from "../utils/state.js";

export function initShare(root = document) {
  root.querySelectorAll("[data-share]").forEach((btn) => {
    const type = btn.getAttribute("data-share");
    const label = btn.getAttribute("aria-label") || "";
    if (!label) btn.setAttribute("aria-label", t(type === "copy" ? "share.copy" : "share.linkedin"));

    asButton(btn, async () => {
      const url = window.location.href.split("#")[0];
      if (type === "linkedin") {
        window.open(
          `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
          "_blank",
          "noopener,width=600,height=640",
        );
        return;
      }
      if (type === "copy" && navigator.clipboard) {
        try {
          await navigator.clipboard.writeText(url);
          const initial = btn.getAttribute("aria-label");
          btn.setAttribute("aria-label", t("share.copied"));
          btn.classList.add("is-active");
          setTimeout(() => {
            btn.setAttribute("aria-label", initial);
            btn.classList.remove("is-active");
          }, 2000);
        } catch (e) {
          /* copie refusée par le navigateur : rien à faire */
        }
      }
    });
  });
}
