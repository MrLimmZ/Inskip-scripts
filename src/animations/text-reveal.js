// src/animations/text-reveal.js — titre qui s'éclaire mot par mot au scroll.
//
// STRUCTURE (attribut à poser dans Webflow) :
//   [data-text-reveal]   titre (les mots passent de 20 % à 100 % d'opacité)
// Nécessite GSAP + ScrollTrigger (chargés par Webflow). Rien si absents ou si
// prefers-reduced-motion. Les éléments internes (span colorés…) sont conservés :
// seuls les nœuds texte sont découpés en mots.

import { hasGsap, hasScrollTrigger } from "../utils/env.js";
import { prefersReducedMotion } from "../utils/motion.js";
import { requestScrollRefresh } from "../utils/scroll-refresh.js";

function splitWords(el) {
  const words = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const parts = node.textContent.split(/(\s+)/);
    if (parts.every((p) => !p.trim())) return;
    const frag = document.createDocumentFragment();
    parts.forEach((part) => {
      if (!part.trim()) {
        frag.appendChild(document.createTextNode(part));
        return;
      }
      const span = document.createElement("span");
      span.className = "text-reveal-word";
      span.textContent = part;
      frag.appendChild(span);
      words.push(span);
    });
    node.replaceWith(frag);
  });
  return words;
}

export function initTextReveal(root = document) {
  const targets = root.querySelectorAll("[data-text-reveal]");
  if (!targets.length || !hasGsap() || !hasScrollTrigger() || prefersReducedMotion()) return;
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  targets.forEach((el) => {
    const words = splitWords(el);
    if (!words.length) return;
    gsap.fromTo(
      words,
      { opacity: 0.2 },
      {
        opacity: 1,
        ease: "none",
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 40%", scrub: true },
      },
    );
  });
  requestScrollRefresh();
}
