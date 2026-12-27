import { slugify } from "./slug.js";

export const entityPath = Object.freeze({
  shell: slug => "/shell/" + slug + "/",
  page: slug => "/page/" + slug + "/",
  component: slug => "/component/" + slug + "/",
  view: (parentSlug, viewSlug) => parentSlug
    ? "/" + parentSlug + "/" + viewSlug + "/"
    : "/view/" + viewSlug + "/"
});

export function pathFor(kind, name, parentName = "") {
  const slug = slugify(name);
  if (kind === "view") return entityPath.view(parentName ? slugify(parentName) : "", slug);
  if (!entityPath[kind]) throw new TypeError("Unsupported path entity: " + kind);
  return entityPath[kind](slug);
}
