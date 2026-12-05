// src/components/header-away.js — la nav remonte et se cache quand on arrive sur le footer,
// puis redescend dès que le footer repasse sous la moitié de l'écran.
//
// STRUCTURE (Webflow) :
//   [data-header]               le header (sticky)
//   [data-footer] ou <footer>   le pied de page (balise <footer> du composant Footer)
// ÉTAT : .is-away sur le header (styles dans _header.scss).
// Jamais pendant qu'un menu est ouvert (menu mobile, méga-menu), ni quand le
// focus clavier est dans la nav.

import { onScrollFrame } from "../utils/scroll-loop.js";

// Le footer « arrive » quand son haut passe au-dessus de ce point de l'écran.
// À la moitié : déclenché aussi en bas de page quand le footer est plus petit
// que l'écran.
const THRESHOLD = 0.5;

export function initHeaderAway(root = document) {
  const header = root.querySelector("[data-header]");
  const footer = root.querySelector("[data-footer]") || root.querySelector("footer");
  if (!header || !footer) return;

  onScrollFrame(() => {
    const menuOpen =
      document.documentElement.classList.contains("is-menu-open") || header.classList.contains("is-mega-open");
    const away = !menuOpen && footer.getBoundingClientRect().top < window.innerHeight * THRESHOLD;
    header.classList.toggle("is-away", away);
  });
}
