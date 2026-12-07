export function createWebsiteTitle({ container }) {
  const title = document.createElement("h1");
  title.className = "website-title";
  title.textContent = "3B TECH HUB";
  container.replaceChildren(title);
  return title;
}
