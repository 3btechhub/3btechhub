/** Stable, filesystem-safe slugs. Non-Latin names receive deterministic Unicode-safe IDs. */
export function slugify(value) {
  const source = String(value ?? "").trim();
  const latin = source.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (latin) return latin;
  let hash = 2166136261;
  for (const char of source) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return source ? "entity-" + (hash >>> 0).toString(36) : "entity";
}

export function uniqueSlug(value, used = new Set()) {
  const base = slugify(value);
  let candidate = base;
  let index = 2;
  while (used.has(candidate)) candidate = base + "-" + index++;
  used.add(candidate);
  return candidate;
}
