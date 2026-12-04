// src/components/slider.js — sliders horizontaux (secteurs, ressources, équipe, cas liés).
//
// Défilement natif (scroll horizontal + scroll-snap) : fonctionne au doigt, au
// trackpad et au clavier ; les boutons font défiler d'une carte.
//
// STRUCTURE (attributs à poser dans Webflow) :
//   [data-slider]                    conteneur
//     [data-slider-viewport]         zone qui défile (facultatif)
//     [data-slider-track]            rangée de cartes (facultatif : sinon la liste CMS)
//     [data-slider-prev] / [data-slider-next]   boutons
//     [data-slider-count]            compteur « 01 / 06 » (facultatif)
//     [data-slider-bar]              barre de progression ; son 1er enfant est le remplissage
// La zone qui défile reçoit .is-slider (styles dans _slider.scss). Si tout tient
// à l'écran, le conteneur reçoit .is-static et les boutons sont masqués.

import { t } from "../utils/i18n.js";
import { prefersReducedMotion } from "../utils/motion.js";

const pad = (n) => String(n).padStart(2, "0");

function findScroller(slider) {
  return (
    slider.querySelector("[data-slider-viewport]") ||
    slider.querySelector("[data-slider-track]") ||
    slider.querySelector(".w-dyn-items")
  );
}

function setupSlider(slider) {
  const scroller = findScroller(slider);
  if (!scroller) return;
  const track = slider.querySelector("[data-slider-track]") || scroller;
  const prev = slider.querySelector("[data-slider-prev]");
  const next = slider.querySelector("[data-slider-next]");
  const count = slider.querySelector("[data-slider-count]");
  const bar = slider.querySelector("[data-slider-bar]");
  const fill = bar && (bar.firstElementChild || bar);

  scroller.classList.add("is-slider");

  const cards = () => [...track.children].filter((el) => el.offsetParent !== null);

  // Pas d'une carte = écart entre deux cartes (largeur + gap).
  function stepSize() {
    const list = cards();
    if (list.length > 1) return list[1].offsetLeft - list[0].offsetLeft;
    return scroller.clientWidth * 0.8;
  }

  function update() {
    const max = scroller.scrollWidth - scroller.clientWidth;
    const isStatic = max <= 2;
    slider.classList.toggle("is-static", isStatic);
    const progress = isStatic ? 1 : Math.min(1, Math.max(0, scroller.scrollLeft / max));
    const total = cards().length;

    if (prev) prev.setAttribute("aria-disabled", String(isStatic || scroller.scrollLeft <= 2));
    if (next) next.setAttribute("aria-disabled", String(isStatic || scroller.scrollLeft >= max - 2));

    if (count && total) {
      const index = Math.min(total, Math.round(scroller.scrollLeft / (stepSize() || 1)) + 1);
      count.textContent = `${pad(isStatic ? total : index)} / ${pad(total)}`;
    }
    if (fill && fill !== bar) {
      const visible = scroller.scrollWidth ? scroller.clientWidth / scroller.scrollWidth : 1;
      fill.style.width = `${Math.min(100, (visible + progress * (1 - visible)) * 100)}%`;
    }
  }

  function go(direction) {
    scroller.scrollBy({
      left: direction * stepSize(),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }

  [
    [prev, -1, "slider.prev"],
    [next, 1, "slider.next"],
  ].forEach(([btn, dir, label]) => {
    if (!btn) return;
    if (!btn.getAttribute("aria-label")) btn.setAttribute("aria-label", t(label));
    if (btn.tagName !== "BUTTON") btn.setAttribute("role", "button");
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      if (btn.getAttribute("aria-disabled") !== "true") go(dir);
    });
  });

  let ticking = false;
  scroller.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        update();
      });
    },
    { passive: true },
  );
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(update).observe(scroller);
  update();
}

export function initSliders(root = document) {
  root.querySelectorAll("[data-slider]").forEach(setupSlider);
}
