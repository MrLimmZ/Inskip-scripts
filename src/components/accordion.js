// src/components/accordion.js — FAQ et listes dépliables.
//
// STRUCTURE (attributs à poser dans Webflow) :
//   [data-accordion]                    conteneur (ex. .faq)
//     [data-accordion-item]             une question (ex. .faq-item)
//       [data-accordion-trigger]        bouton / lien qui ouvre et ferme
//       [data-accordion-panel]          réponse (masquée par le style Webflow)
// ÉTAT : .is-open sur l'item et ses enfants (combos .faq-item.is-open,
// .faq-answer.is-open, .accordion-panel.is-open…). Un item qui a déjà .is-open
// dans Webflow reste ouvert au chargement.
//
// OPTIONS :
//   data-accordion-single   une seule réponse ouverte à la fois

import { setState, ensureId, asButton } from "../utils/state.js";

export function initAccordions(root = document) {
  root.querySelectorAll("[data-accordion]").forEach((acc) => {
    const single = acc.hasAttribute("data-accordion-single");
    const items = [...acc.querySelectorAll("[data-accordion-item]")].filter(
      (item) => item.closest("[data-accordion]") === acc,
    );

    const entries = items
      .map((item) => ({
        item,
        trigger: item.querySelector("[data-accordion-trigger]"),
        panel: item.querySelector("[data-accordion-panel]"),
      }))
      .filter((e) => e.trigger && e.panel);

    function setOpen(entry, open) {
      setState(entry.item, "is-open", open);
      entry.trigger.setAttribute("aria-expanded", String(open));
    }

    entries.forEach((entry) => {
      entry.trigger.setAttribute("aria-controls", ensureId(entry.panel, "faq"));
      setOpen(entry, entry.item.classList.contains("is-open"));

      asButton(entry.trigger, () => {
        const open = !entry.item.classList.contains("is-open");
        if (open && single) entries.forEach((other) => other !== entry && setOpen(other, false));
        setOpen(entry, open);
      });
    });
  });
}
