/* SVG icon element renderer. */
import { iconPaths } from "./icon-paths.js";
export function icon(name) {
 const path = iconPaths[name] || "M4 4h16v16H4z";
 return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + path + '"/></svg>';
}
