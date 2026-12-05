// src/index.js — point d'entrée du bundle (compilé en /main.js).
//
// Chaque module exporte initXxx(root = document) et ne fait rien si sa
// section est absente de la page. L'ordre compte :
//   - transformations du contenu CMS (rich text, offres rangées dans leurs
//     panneaux, sommaire généré) avant tout ce qui lit la mise en page ;
//   - composants interactifs ensuite ;
//   - animations en dernier, mesurées sur la mise en page finale.
// Ajouter une fonctionnalité : créer son fichier, l'importer ici, l'appeler.

import { onReady } from "./utils/on-ready.js";
import { initJsAttrs } from "./utils/js-attrs.js";
import { initLocaleAttrs } from "./utils/locale-attrs.js";
import { initLocaleLinks } from "./utils/locale-links.js";
import { initCore } from "./core/core.js";
import { initReadingTime } from "./content/reading-time.js";
import { initTabOffers } from "./components/tab-offers.js";
import { initTocs } from "./components/toc.js";
import { initCollapses } from "./components/collapse.js";
import { initAccordions } from "./components/accordion.js";
import { initTabs } from "./components/tabs.js";
import { initSteppers } from "./components/stepper.js";
import { initFilters } from "./components/filters.js";
import { initMore } from "./components/more.js";
import { initSliders } from "./components/slider.js";
import { initMarquees } from "./components/marquee.js";
import { initOfficeLists } from "./components/office-list.js";
import { initMemberPanel } from "./components/member-panel.js";
import { initShare } from "./components/share.js";
import { initJobs } from "./components/jobs.js";
import { initTextReveal } from "./animations/text-reveal.js";
import { initHeroIntro } from "./animations/hero-intro.js";
import { initReveal } from "./animations/reveal.js";
import { initParallax } from "./animations/parallax.js";
import { initOfficeMaps } from "./animations/office-map.js";
import { initMissionHub } from "./sections/mission-hub.js";
import { initHeaderTheme } from "./components/header-theme.js";
import { initHeaderAway } from "./components/header-away.js";
import { initSkipLink } from "./components/skip-link.js";
import { initHeaderMenu } from "./components/header-menu.js";
import { initSiteSearch } from "./components/site-search.js";
import { initLangSwitch } from "./components/lang-switch.js";
import { initSchema } from "./schema/page-schema.js";
import { initCookies } from "./components/cookies.js";

// Bandeau cookies le plus tôt possible : mode consentement Google « refusé »
// avant tout traceur, puis tarteaucitron (components/cookies.js).
initCookies();

onReady(() => {
  // En tout premier : recrée les attributs data-* des composants (prop « Attribut JS »).
  initJsAttrs();
  // Version EN : attributs que Webflow ne sait pas traduire (aria-label, placeholder…).
  initLocaleAttrs();
  initLocaleLinks();
  initCore();
  initSkipLink();

  // Contenu CMS
  initReadingTime();
  initTabOffers();
  initTocs();

  // Composants
  initHeaderMenu();
  initSiteSearch();
  initLangSwitch();
  initCollapses();
  initAccordions();
  initTabs();
  initSteppers();
  initFilters();
  initMore();
  initSliders();
  initMarquees();
  initOfficeLists();
  initMemberPanel();
  initShare();
  initJobs();

  // Sections animées (après les onglets : la scène déplace leur bloc)
  initMissionHub();
  initHeaderTheme();
  initHeaderAway();

  // Animations
  initHeroIntro();
  initTextReveal();
  initReveal();
  initParallax();
  initOfficeMaps();

  // Données structurées (lit le contenu final, FAQ comprises)
  initSchema();
});

console.log(`%c[Inskip] main.js — build ${__BUILD_DATE__}`, "color:#7dd3fc");
