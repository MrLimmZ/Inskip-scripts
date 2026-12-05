// src/components/toc.js — sommaires (pages légales, article de ressource).
//
// STRUCTURE (attributs à poser dans Webflow) :
//   [data-toc] ou [data-res-toc]                 bloc sommaire
//     [data-toc-toggle] / [data-res-toc-toggle]  bouton « Sommaire » (mobile)
//     [data-toc-list] / [data-res-toc-list]      liste des liens
//       [data-toc-link] ou a[href^="#"]          lien vers une section
//     [data-toc-chevron]                         chevron du bouton (facultatif)
// Article : si [data-res-toc-list] n'a pas de liens, ils sont générés depuis les
// titres h2 du corps [data-res-body] (un id est ajouté à chaque h2). Sans h2, le
// bloc sommaire est masqué (.is-hidden).
// Les intitulés générés sont limités à 2 lignes, terminés par « … »
// (OPTION : data-res-toc-lines="3" sur le bloc sommaire pour en garder plus).
// ÉTAT : .is-active sur le lien de la section visible, .is-open sur la liste
// (et le chevron) quand le sommaire mobile est déplié.

import { setState, slugify, asButton } from "../utils/state.js";

const LINK_SELECTOR = "[data-toc-link], a[href^='#']";

// Génère les liens du sommaire d'un article depuis ses h2.
function buildArticleLinks(toc, list) {
  const existing = [...list.querySelectorAll(LINK_SELECTOR)];
  if (existing.some((a) => (a.getAttribute("href") || "").length > 1)) return;
  existing.forEach((a) => a.remove()); // liens d'exemple posés dans Webflow
  const body = document.querySelector("[data-res-body]");
  const headings = body ? [...body.querySelectorAll("h2")] : [];
  if (!headings.length) {
    toc.classList.add("is-hidden");
    return;
  }
  headings.forEach((h, i) => {
    if (!h.id) h.id = slugify(h.textContent) || `section-${i + 1}`;
    const a = document.createElement("a");
    a.href = `#${h.id}`;
    a.className = "res-t-toc-link";
    a.setAttribute("data-toc-link", "");
    // Texte dans un span : la limite de lignes y est posée (sur le lien,
    // la ligne coupée resterait visible dans son padding).
    const label = document.createElement("span");
    label.setAttribute("data-line-clamp", toc.getAttribute("data-res-toc-lines") || "2");
    label.textContent = h.textContent.trim();
    a.title = label.textContent; // titre complet au survol
    a.appendChild(label);
    list.appendChild(a);
  });
}

function setupToc(toc) {
  const list = toc.querySelector("[data-toc-list], [data-res-toc-list]");
  const toggle = toc.querySelector("[data-toc-toggle], [data-res-toc-toggle]");
  const chevron = toc.querySelector("[data-toc-chevron]");
  if (toc.hasAttribute("data-res-toc") && list) buildArticleLinks(toc, list);

  // Dépliage mobile
  if (toggle && list) {
    const setOpen = (open) => {
      setState(list, "is-open", open);
      if (chevron) setState(chevron, "is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    setOpen(false);
    asButton(toggle, () => setOpen(!list.classList.contains("is-open")));
    list.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });
  }

  // Lien actif selon la section visible
  const links = [...toc.querySelectorAll(LINK_SELECTOR)];
  const targets = links
    .map((link) => {
      const id = decodeURIComponent((link.getAttribute("href") || "").slice(1));
      return { link, target: id ? document.getElementById(id) : null };
    })
    .filter((e) => e.target);
  if (!targets.length || typeof IntersectionObserver === "undefined") return;

  const setActive = (entry) => links.forEach((l) => l.classList.toggle("is-active", l === entry.link));
  setActive(targets[0]);

  const visible = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      const first = targets.find((t) => visible.has(t.target));
      if (first) setActive(first);
    },
    { rootMargin: "-20% 0px -60% 0px" },
  );
  targets.forEach((t) => observer.observe(t.target));
}

export function initTocs(root = document) {
  root.querySelectorAll("[data-toc], [data-res-toc]").forEach(setupToc);
}
