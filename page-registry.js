import { pageHome } from "./page-home.js";
import { pageAccount } from "./page-account.js";
import { pageSettings } from "./page-settings.js";
import { pageContent } from "./page-content.js";
import { pageMedia } from "./page-media.js";
import { pagePreferences } from "./page-preferences.js";
import { pageCustomization } from "./page-customization.js";
import { pageAdministration } from "./page-administration.js";

export const pages = [[pageHome.name, pageHome.path],[pageAccount.name, pageAccount.path],[pageSettings.name, pageSettings.path],[pageContent.name, pageContent.path],[pageMedia.name, pageMedia.path],[pagePreferences.name, pagePreferences.path],[pageCustomization.name, pageCustomization.path],[pageAdministration.name, pageAdministration.path]];
