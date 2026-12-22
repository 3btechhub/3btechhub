import { page as home } from "./home-page.js";
import { page as account } from "./account-page.js";
import { page as content } from "./content-page.js";
import { page as media } from "./media-page.js";
import { page as preference } from "./preference-page.js";
import { page as customization } from "./customization-page.js";
import { page as administration } from "./administration-page.js";
import { page as settings } from "./settings-page.js";
import { page as root } from "./root-shell-entry.js";

// The first seven records are the authoritative Root card order from Notion.
// Root remains routable as the application entry but is not shown as its own card.
export const pageLayout = Object.freeze([home, account, content, media, preference, customization, administration, settings, root]);
