export function createWebsiteIntro({ container }) {
  const intro = document.createElement("div");
  intro.className = "website-intro";

  const welcome = document.createElement("h2");
  welcome.textContent = "Welcome";

  intro.append(welcome);
  container.replaceChildren(intro);
  return intro;
}
