import { startAnimations } from "./animations.js";
import { renderContacts } from "./contact.js";
import { startGrid } from "./grid.js";
import { startLanguage } from "./language.js";
import { startNavigation } from "./navigation.js";
import { startPortrait } from "./portrait.js";
import { startShutter } from "./shutter.js";
import { renderProjects } from "./work.js";

startShutter();
startGrid();
startLanguage();
startPortrait();
startAnimations();

// Work and Contact are filled in the first time they are opened.
startNavigation({ work: renderProjects, contact: renderContacts });
