// src/components/header-theme.js — header clair ou sombre selon ce qui défile dessous.
//
// Comme le prototype : header sombre sur les sections sombres (hero, chiffres,
// carte « nuit » des missions, bloc fin), clair sur les sections claires.
// Le JS lit la couleur de fond réelle sous le bas du header : aucun réglage
// à faire par section.
//
// STRUCTURE (Webflow) :
//   [data-header]                 le header (sticky)
// OPTION (sur n'importe quel bloc) :
//   data-header-theme="dark|light"   force le thème quand ce bloc passe sous le header
//                                    (posé aussi par le JS des missions pendant l'animation)
// ÉTAT : .is-light sur le header (variables de thème claires, voir _header.scss) ;
// .is-top en haut de page (fond du bloc suivant sous le verre, --header-under).
// Pas de bascule pendant que le menu mobile est ouvert.

import { onScrollFrame } from "../utils/scroll-loop.js";

// Luminance d'une couleur « rgb(a)(r, g, b[, a]) » ou « #rrggbb » ; null si transparente.
function luminance(color) {
  const hex = color && color.match(/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i);
  if (hex) color = `rgb(${hex.slice(1).map((h) => parseInt(h, 16)).join(",")})`;
  const m = color && color.match(/[\d.]+/g);
  if (!m) return null;
  const [r, g, b, a = 1] = m.map(Number);
  if (a < 0.5) return null;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

// Fond d'un bloc : couleur unie, sinon 1re couleur d'un dégradé (hero, bloc de
// fin… ont leur fond sombre en dégradé). null si le bloc est transparent.
function backgroundOf(style) {
  if (luminance(style.backgroundColor) !== null) return style.backgroundColor;
  if (!style.backgroundImage.includes("gradient")) return null;
  const first = style.backgroundImage.match(/rgba?\([^)]*\)/)?.[0];
  return luminance(first) !== null ? first : null;
}

// Calque de fond posé en absolu dans `parent` (ex. dégradé du hero) : invisible
// pour elementsFromPoint (pointer-events: none) mais c'est lui qu'on voit.
function layerAt(parent, hit, x, y) {
  let color = null;
  for (const child of parent.children) {
    if (child.contains(hit)) continue;
    const style = getComputedStyle(child);
    if (style.position !== "absolute" || style.pointerEvents !== "none") continue;
    const r = child.getBoundingClientRect();
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
    color = backgroundOf(style) || color;
  }
  return color;
}

// Bloc sous le point (x, y), hors header et menus : { theme, color }.
function sampleAt(header, x, y) {
  const stack = document.elementsFromPoint(x, y);
  const el = stack.find(
    (n) => !header.contains(n) && !n.closest("[data-mega-panel], [data-mobile-menu], .mega-scrim"),
  );
  if (!el) return null;
  let color = null;
  for (let n = el; n && n !== document.body && !color; n = n.parentElement) {
    color = layerAt(n, el, x, y) || backgroundOf(getComputedStyle(n));
  }
  // Aucun fond trouvé : thème Webflow du bloc (variable redéfinie par .theme-dark).
  if (!color) color = getComputedStyle(el).getPropertyValue("--_thème---bg-page").trim() || null;
  const forced = el.closest("[data-header-theme]");
  const l = luminance(color);
  const theme = forced ? forced.getAttribute("data-header-theme") : l !== null && l < 0.5 ? "dark" : "light";
  return { theme, color };
}

export function initHeaderTheme(root = document) {
  const header = root.querySelector("[data-header]");
  if (!header) return;
  header.classList.add("has-theme-switch");

  onScrollFrame(() => {
    if (document.documentElement.classList.contains("is-menu-open")) return;
    const rect = header.getBoundingClientRect();
    const y = rect.bottom + 2;
    // Deux points (gauche et centre) : le centre peut tomber sur une photo.
    const sample = sampleAt(header, window.innerWidth / 2, y) || sampleAt(header, 4, y);
    header.classList.toggle("is-light", sample?.theme === "light");
    // Haut de page : le header (sticky) n'a encore rien dessous, sinon le fond blanc
    // de la page. On y met la couleur du bloc suivant, comme le proto où le header
    // passe par-dessus le hero.
    const atTop = window.scrollY < rect.height;
    header.classList.toggle("is-top", atTop);
    if (atTop && sample?.color) header.style.setProperty("--header-under", sample.color);
  });
}
