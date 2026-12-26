/* Application event composition. Individual event domains live in focused modules. */
import { registerClickEvents } from "./click-events.js";
import { registerSubmitEvents } from "./form-events.js";
import { registerChangeEvents } from "./settings-events.js";
import { registerInputEvents } from "./search-events.js";
import { registerHashEvents } from "./route-events.js";
import { registerKeyboardEvents } from "./keyboard-events.js";
export function registerAppEvents(ctx) {
  registerClickEvents(ctx);
  registerSubmitEvents(ctx);
  registerChangeEvents(ctx);
  registerInputEvents(ctx);
  registerHashEvents(ctx);
  registerKeyboardEvents(ctx);
}
