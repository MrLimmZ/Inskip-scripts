// src/components/stepper.js — étapes numérotées (template offre « 1 2 3 4 »).
//
// STRUCTURE (attributs à poser dans Webflow) :
//   [data-stepper]                 conteneur
//     [data-stepper-step]          une étape
//       [data-stepper-trigger]     numéro / titre cliquable
//       [data-stepper-panel]       contenu de l'étape
// ÉTAT : .is-active sur l'étape ouverte et ses enfants (combos
// .offre-t-step.is-active, -track, -num, -content). Première étape ouverte par défaut.

import { setState, ensureId, asButton } from "../utils/state.js";

export function initSteppers(root = document) {
  root.querySelectorAll("[data-stepper]").forEach((stepper) => {
    const steps = [...stepper.querySelectorAll("[data-stepper-step]")];
    if (!steps.length) return;

    function activate(index) {
      steps.forEach((step, i) => {
        const on = i === index;
        setState(step, "is-active", on);
        const trigger = step.querySelector("[data-stepper-trigger]");
        if (trigger) trigger.setAttribute("aria-expanded", String(on));
      });
    }

    steps.forEach((step, i) => {
      const trigger = step.querySelector("[data-stepper-trigger]");
      const panel = step.querySelector("[data-stepper-panel]");
      if (!trigger) return;
      if (panel) trigger.setAttribute("aria-controls", ensureId(panel, "step"));
      asButton(trigger, () => activate(i));
    });

    const preset = steps.findIndex((s) => s.classList.contains("is-active"));
    activate(preset >= 0 ? preset : 0);
  });
}
