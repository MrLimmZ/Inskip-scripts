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
import { initShare } from "./components/share.js";
import { initTextReveal } from "./animations/text-reveal.js";
import { initSkipLink } from "./components/skip-link.js";
import { initHeaderMenu } from "./components/header-menu.js";
import { initSchema } from "./schema/page-schema.js";

onReady(() => {
  initCore();
  initSkipLink();

  // Contenu CMS
  initReadingTime();
  initTabOffers();
  initTocs();

  // Composants
  initHeaderMenu();
  initCollapses();
  initAccordions();
  initTabs();
  initSteppers();
  initFilters();
  initMore();
  initSliders();
  initMarquees();
  initOfficeLists();
  initShare();

  // Animations
  initTextReveal();

  // Données structurées (lit le contenu final, FAQ comprises)
  initSchema();
});

console.log(`%c[Inskip] main.js — build ${__BUILD_DATE__}`, "color:#7dd3fc");
