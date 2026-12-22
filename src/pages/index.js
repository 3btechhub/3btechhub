import { page as home } from "./home-page.js";
import { page as account } from "./account-page.js";
import { page as content } from "./content-page.js";
import { page as media } from "./media-page.js";
import { page as preference } from "./preference-page.js";
import { page as customization } from "./customization-page.js";
import { page as administration } from "./administration-page.js";
import { page as settings } from "./settings-page.js";
import { page as root } from "./root-shell-entry.js";
import { getChildren } from "../relations/composition.js";

const records=[home,account,content,media,preference,customization,administration,settings,root];
export const pageLayout=Object.freeze(records.map(record=>Object.freeze({
 ...record,
 children:getChildren(record.page)
})));
// Root is the application entry and is not shown as a page card.
