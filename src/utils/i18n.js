// src/utils/i18n.js
// Langue de la page et textes d'interface générés par le code (aria-label,
// messages, boutons). Le contenu Webflow / CMS est déjà traduit par Webflow.
//
// La langue vient de <html lang>, rempli par Webflow Localization sur chaque
// version. Ajouter une langue : une entrée dans LOCALES + son dictionnaire.

const DEFAULT_LANG = "fr";

const LOCALES = {
  fr: { tag: "fr-FR", prefix: "" },
  en: { tag: "en-GB", prefix: "/en" },
};

const DICT = {
  fr: {
    "menu.open": "Ouvrir le menu",
    "menu.close": "Fermer le menu",
    "slider.prev": "Précédent",
    "slider.next": "Suivant",
    "share.linkedin": "Partager sur LinkedIn",
    "share.copy": "Copier le lien",
    "share.copied": "Lien copié",
    "reading.time": "{min} min de lecture",
    "a11y.skip": "Aller au contenu",
    "crumb.home": "Accueil",
    "crumb.blog": "Ressources",
    "crumb.clients": "Nos clients",
    "crumb.missions": "Missions",
    "crumb.secteurs": "Secteurs",
    "crumb.equipe": "Notre équipe",
    "member.close": "Fermer le profil",
    "member.prev": "Membre précédent : {name}",
    "member.next": "Membre suivant : {name}",
    "member.linkedin": "Profil LinkedIn de {name} (nouvel onglet)",
    "jobs.count.one": "1 offre",
    "jobs.count": "{n} offres",
  },
  en: {
    "menu.open": "Open menu",
    "menu.close": "Close menu",
    "slider.prev": "Previous",
    "slider.next": "Next",
    "share.linkedin": "Share on LinkedIn",
    "share.copy": "Copy link",
    "share.copied": "Link copied",
    "reading.time": "{min} min read",
    "a11y.skip": "Skip to content",
    "crumb.home": "Home",
    "crumb.blog": "Resources",
    "crumb.clients": "Our clients",
    "crumb.missions": "Expertise",
    "crumb.secteurs": "Industries",
    "crumb.equipe": "Our team",
    "member.close": "Close profile",
    "member.prev": "Previous member: {name}",
    "member.next": "Next member: {name}",
    "member.linkedin": "{name}'s LinkedIn profile (new tab)",
    "jobs.count.one": "1 opening",
    "jobs.count": "{n} openings",
  },
};

export function getLang() {
  const lang = (document.documentElement.lang || DEFAULT_LANG).slice(0, 2).toLowerCase();
  return LOCALES[lang] ? lang : DEFAULT_LANG;
}

export function getLocale() {
  return LOCALES[getLang()];
}

// t("slider.position", { index: 1, total: 4 }) -> "1 sur 4"
export function t(key, vars = {}) {
  const str = DICT[getLang()][key] ?? DICT[DEFAULT_LANG][key] ?? key;
  return str.replace(/\{(\w+)\}/g, (_, name) => (name in vars ? vars[name] : `{${name}}`));
}
