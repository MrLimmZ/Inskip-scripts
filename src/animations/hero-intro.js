// src/animations/hero-intro.js — entrée du hero de l'accueil, au chargement.
//
// Comme le prototype : les mots du titre montent un par un depuis un masque,
// une pastille photo s'ouvre dans le titre, puis le texte et les boutons
// apparaissent en fondu.
//
// STRUCTURE (attributs à poser dans Webflow) :
//   [data-hero-title]           le titre (h1)
//   [data-hero-pastille]        image de la pastille (masquée dans Webflow) ;
//                               insérée après le retour à la ligne du titre
//   [data-hero-fade]            bloc qui apparaît en fondu après le titre
// ÉTAT : .is-in sur le titre et les blocs une fois l'entrée lancée.
// Visiteur qui réduit les animations, ou script arrivé après 1,2 s (titre déjà
// affiché, voir head code) : tout est affiché sans mouvement.

import { prefersReducedMotion } from "../utils/motion.js";

const WORD_DELAY = 0.06; // s entre deux mots
const START_DELAY = 150; // ms après le chargement
// Classe posée par le head code Webflow : titre masqué dès le premier affichage,
// retirée au bout de 1,2 s. Absente quand le script arrive : titre déjà visible.
const INTRO_CLASS = "inskip-intro";

// Découpe les nœuds texte en mots masqués ; renvoie les mots dans l'ordre.
function splitWords(title) {
  const words = [];
  const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const frag = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (!part.trim()) {
        frag.appendChild(document.createTextNode(part));
        return;
      }
      const mask = document.createElement("span");
      mask.className = "hero-word";
      const word = document.createElement("span");
      word.className = "hero-word-inner";
      word.textContent = part;
      mask.appendChild(word);
      frag.appendChild(mask);
      words.push(word);
    });
    node.replaceWith(frag);
  });
  return words;
}

export function initHeroIntro(root = document) {
  const title = root.querySelector("[data-hero-title]");
  if (!title) return;
  const fades = [...root.querySelectorAll("[data-hero-fade]")];

  // Pastille : en début de 2e ligne, juste après le retour à la ligne (prototype).
  const source = root.querySelector("[data-hero-pastille]");
  let pastille = null;
  if (source) {
    pastille = document.createElement("span");
    pastille.className = "hero-pastille";
    pastille.setAttribute("aria-hidden", "true");
    const img = document.createElement("img");
    img.src = source.currentSrc || source.src;
    img.alt = "";
    pastille.appendChild(img);
    const br = title.querySelector("br");
    if (br) br.after(pastille, " ");
  }

  const html = document.documentElement;
  if (prefersReducedMotion() || !html.classList.contains(INTRO_CLASS)) {
    html.classList.remove(INTRO_CLASS);
    [title, ...fades].forEach((el) => el.classList.add("is-in", "is-static"));
    return;
  }

  // Lecteurs d'écran : le titre reste lu d'un bloc.
  if (!title.getAttribute("aria-label")) title.setAttribute("aria-label", title.textContent.replace(/\s+/g, " ").trim());
  const words = splitWords(title);
  words.forEach((word, i) => {
    word.parentElement.setAttribute("aria-hidden", "true");
    // La pastille s'ouvre à sa place dans la suite des mots.
    const after = pastille && pastille.compareDocumentPosition(word) & Node.DOCUMENT_POSITION_FOLLOWING;
    word.style.transitionDelay = `${(i + (after ? 1 : 0)) * WORD_DELAY}s`;
  });
  if (pastille) {
    const before = words.filter((w) => pastille.compareDocumentPosition(w) & Node.DOCUMENT_POSITION_PRECEDING).length;
    pastille.style.transitionDelay = `${before * WORD_DELAY}s`;
  }

  title.classList.add("is-ready");
  fades.forEach((el) => el.classList.add("is-ready"));
  // Les mots sont maintenant cachés dans leur masque : on peut lever le masquage global.
  html.classList.remove(INTRO_CLASS);
  setTimeout(() => {
    requestAnimationFrame(() => [title, ...fades].forEach((el) => el.classList.add("is-in")));
  }, START_DELAY);
}
