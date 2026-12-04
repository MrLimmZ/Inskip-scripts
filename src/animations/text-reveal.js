// src/animations/text-reveal.js — texte qui s'éclaire lettre par lettre au scroll.
//
// STRUCTURE (attribut à poser dans Webflow) :
//   [data-text-reveal]   titre ou paragraphe (les lettres passent de 30 % à 100 %)
// Les lettres s'allument en continu pendant que le bloc monte de 85 % à 35 % de
// la hauteur d'écran : un fondu glisse sur une dizaine de lettres à la fois, et la
// progression est lissée (pas de saut, même sans Lenis). Sans GSAP (boucle de
// scroll partagée). Rien si prefers-reduced-motion. Les éléments internes (span
// colorés…) sont conservés : seuls les nœuds texte sont découpés.

import { prefersReducedMotion } from "../utils/motion.js";
import { onScrollFrame, clamp } from "../utils/scroll-loop.js";

const MIN = 0.3; // opacité d'une lettre éteinte
const SPREAD = 10; // nombre de lettres en cours de fondu en même temps
const SMOOTH = 0.14; // lissage de la progression (0 à 1, plus petit = plus doux)

// Découpe en lettres ; chaque mot est regroupé dans un span insécable pour
// que la ligne ne se coupe jamais au milieu d'un mot. Renvoie les lettres.
function splitLetters(el) {
  const letters = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const parts = node.textContent.split(/(\s+)/);
    if (parts.every((p) => !p.trim())) return;
    const frag = document.createDocumentFragment();
    parts.forEach((part) => {
      if (!part) return;
      if (!part.trim()) {
        frag.appendChild(document.createTextNode(part));
        return;
      }
      const word = document.createElement("span");
      word.className = "text-reveal-word";
      // Array.from : garde les caractères composés (accents, emoji) entiers.
      Array.from(part).forEach((ch) => {
        const letter = document.createElement("span");
        letter.className = "text-reveal-char";
        letter.textContent = ch;
        word.appendChild(letter);
        letters.push(letter);
      });
      frag.appendChild(word);
    });
    node.replaceWith(frag);
  });
  return letters;
}

function setupReveal(el) {
  const text = el.textContent.replace(/\s+/g, " ").trim();
  const letters = splitLetters(el);
  if (!letters.length) return;
  // Lecteurs d'écran : lettres masquées, texte d'origine lu d'un bloc (copie cachée).
  letters.forEach((l) => l.parentElement.setAttribute("aria-hidden", "true"));
  const copy = document.createElement("span");
  copy.className = "text-reveal-sr";
  copy.textContent = text;
  el.appendChild(copy);
  el.classList.add("is-text-reveal");

  const n = letters.length;
  const shown = new Array(n).fill(-1); // dernière opacité écrite par lettre
  let target = 0;
  let current = -1;
  let ticking = false;

  const paint = () => {
    // p de 0 à 1 -> la tête du fondu va de la 1re lettre à la dernière + SPREAD.
    const head = current * (n + SPREAD);
    for (let i = 0; i < n; i++) {
      const o = MIN + (1 - MIN) * clamp((head - i) / SPREAD);
      const rounded = Math.round(o * 100) / 100;
      if (rounded === shown[i]) continue;
      shown[i] = rounded;
      letters[i].style.opacity = rounded;
    }
  };

  const tick = () => {
    const gap = target - current;
    current = Math.abs(gap) < 0.0005 ? target : current + gap * SMOOTH;
    paint();
    if (current !== target) requestAnimationFrame(tick);
    else ticking = false;
  };

  onScrollFrame(() => {
    const top = el.getBoundingClientRect().top;
    const vh = window.innerHeight;
    target = clamp((vh * 0.85 - top) / (vh * 0.5));
    // Premier affichage : position exacte, sans rattrapage animé.
    if (current < 0) {
      current = target;
      paint();
      return;
    }
    if (!ticking && current !== target) {
      ticking = true;
      requestAnimationFrame(tick);
    }
  });
}

export function initTextReveal(root = document) {
  const targets = root.querySelectorAll("[data-text-reveal]");
  if (!targets.length || prefersReducedMotion()) return;
  targets.forEach(setupReveal);
}
