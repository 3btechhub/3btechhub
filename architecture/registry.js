import { uniqueSlug } from "./slug.js";
import { entityPath } from "./paths.js";

const kinds = ["shell", "page", "view", "component", "area", "icon", "headerSlot", "footerSlot"];

function normalize(items, kind, errors) {
  const used = new Set();
  return (items || []).map((item, index) => {
    if (!item || typeof item !== "object") {
      errors.push(kind + "[" + index + "] must be an object");
      return null;
    }
    if (!item.name || !String(item.name).trim()) errors.push(kind + "[" + index + "] has no name");
    const slug = item.slug ? String(item.slug) : uniqueSlug(item.name || kind, used);
    if (used.has(slug)) errors.push(kind + " has duplicate slug: " + slug);
    used.add(slug);
    return Object.freeze({ ...item, id: String(item.id || kind + ":" + slug), slug, kind });
  }).filter(Boolean);
}

export function createArchitecture(input = {}) {
  const errors = [];
  const entities = Object.fromEntries(kinds.map(kind => [kind, normalize(input[kind + "s"], kind, errors)]));
  const pagesById = new Map(entities.page.map(page => [page.id, page]));
  const viewsByPage = new Map();

  for (const view of entities.view) {
    const parentId = view.parentPageId || view.parentPage || "";
    if (!pagesById.has(String(parentId))) errors.push("View " + view.name + " must reference an existing Parent Page");
    const list = viewsByPage.get(String(parentId)) || [];
    list.push(view);
    viewsByPage.set(String(parentId), list);
  }

  for (const page of entities.page) {
    const list = viewsByPage.get(page.id) || [];
    if (!list.length) errors.push("Page " + page.name + " must have at least one View");
    const orders = new Set();
    for (const view of list) {
      const order = Number(view.order);
      if (!Number.isInteger(order) || order < 1) errors.push("View " + view.name + " needs a positive integer Order");
      else if (orders.has(order)) errors.push("Page " + page.name + " has duplicate View Order " + order);
      else orders.add(order);
    }
    if (list.length && !list.some(view => Number(view.order) === 1)) errors.push("Page " + page.name + " needs an Order 1 default View");
  }

  const all = kinds.flatMap(kind => entities[kind]);
  const paths = new Map();
  for (const entity of all) {
    let path = "";
    if (entity.kind === "shell" || entity.kind === "page" || entity.kind === "component") path = entityPath[entity.kind](entity.slug);
    if (entity.kind === "view") {
      const parent = pagesById.get(String(entity.parentPageId || entity.parentPage || ""));
      path = entityPath.view(parent?.slug || "", entity.slug);
    }
    if (path && paths.has(path)) errors.push("Duplicate file path: " + path);
    if (path) paths.set(path, entity.id);
  }

  const slots = [...entities.headerSlot, ...entities.footerSlot];
  for (const slot of slots) {
    if (!slot.name) errors.push("Every slot needs a name");
    // Slots are neutral placement points; contentRef may reference any entity type.
  }

  return Object.freeze({
    entities: Object.freeze(entities),
    errors: Object.freeze(errors),
    valid: errors.length === 0,
    defaultView(pageId) {
      return (viewsByPage.get(String(pageId)) || []).find(view => Number(view.order) === 1) || null;
    },
    viewsFor(pageId) {
      return [...(viewsByPage.get(String(pageId)) || [])].sort((a, b) => Number(a.order) - Number(b.order));
    }
  });
}
