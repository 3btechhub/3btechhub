/* Independent registry of regular application pages. Root Page is intentionally excluded. */
import { page as home } from "./pages/home.js";
import { page as account } from "./pages/account.js";
import { page as settings } from "./pages/settings.js";
import { page as content } from "./pages/content.js";
import { page as media } from "./pages/media.js";
import { page as preferences } from "./pages/preferences.js";
import { page as customization } from "./pages/customization.js";
import { page as administration } from "./pages/administration.js";
export const pages = [home, account, settings, content, media, preferences, customization, administration].map(({name,path})=>[name,path]);
