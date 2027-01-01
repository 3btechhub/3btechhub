// List Card Component: displays a configurable list using the shared Display Card.
import { createDisplayCard } from "../display-card/display-card.js";

export function createListCard(configuration = {}) {
  const config = configuration || {};
  const list = document.createElement(config.element || "div");
  list.className = ["component--list-card", config.className || ""].filter(Boolean).join(" ");
  (Array.isArray(config.items) ? config.items : []).forEach(item => {
    const card = typeof item === "string" ? {title:item} : (item || {});
    list.append(createDisplayCard(card));
  });
  return list;
}
