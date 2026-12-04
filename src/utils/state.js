// src/utils/state.js
// Classes d'état (is-active, is-open, is-current) posées par le JS.
//
// Webflow n'accepte pas les sélecteurs descendants : chaque enfant stylé selon
// l'état porte son propre combo (.missions-tab-dot.is-active…). On pose donc la
// classe sur l'élément ET sur tous ses descendants ; sans combo, elle n'a aucun effet.

export function setState(el, className, on) {
  if (!el) return;
  el.classList.toggle(className, on);
  el.querySelectorAll("*").forEach((child) => child.classList.toggle(className, on));
}

// Éléments d'une liste CMS de premier niveau (pas ceux des listes imbriquées).
export function topLevelItems(container) {
  if (!container) return [];
  return [...container.querySelectorAll(".w-dyn-item")].filter(
    (item) => !item.parentElement.closest(".w-dyn-item") || !container.contains(item.parentElement.closest(".w-dyn-item")),
  );
}

// Identifiant unique pour relier aria-controls / aria-labelledby.
let uid = 0;
export function ensureId(el, prefix = "ink") {
  if (!el.id) el.id = `${prefix}-${++uid}`;
  return el.id;
}

// Texte -> slug simple ("Livre blanc / étude" -> "livre-blanc-etude").
export function slugify(str = "") {
  return String(str)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Les liens Webflow utilisés comme boutons (href="#") : clavier + pas de saut de page.
export function asButton(el, onActivate) {
  if (el.tagName !== "BUTTON" && !el.hasAttribute("role")) el.setAttribute("role", "button");
  el.addEventListener("click", (e) => {
    e.preventDefault();
    onActivate(e);
  });
  if (el.tagName !== "BUTTON") {
    // Focusable au clavier même sans href.
    if (!el.hasAttribute("href") && !el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
    el.addEventListener("keydown", (e) => {
      // Espace toujours ; Entrée seulement sans href (un lien avec href déclenche déjà le clic).
      const enter = e.key === "Enter" && !el.hasAttribute("href");
      if (e.key === " " || e.key === "Spacebar" || enter) {
        e.preventDefault();
        onActivate(e);
      }
    });
  }
}
