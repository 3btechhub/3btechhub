// Brand Title Component: presents the application's configured name.
export function createBrandTitle(value="3B TECH HUB") {
  const title=document.createElement("span");
  title.className="component--brand-title";
  title.textContent=String(value);
  return title;
}
