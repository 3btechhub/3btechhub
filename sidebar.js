export function createSidebar({ container }) {
  const panel = document.createElement("aside");
  panel.className = "sidebar";
  panel.id = "sidebar-panel";
  panel.setAttribute("aria-label", "Sidebar navigation");
  panel.setAttribute("aria-hidden", "true");

  const homeLink = document.createElement("a");
  homeLink.className = "sidebar-home-link";
  homeLink.href = "./home.html";
  homeLink.textContent = "Home";
  panel.append(homeLink);
  container.replaceChildren(panel);

  let isOpen = false;
  const toggle = () => {
    isOpen = !isOpen;
    panel.classList.toggle("is-open", isOpen);
    panel.setAttribute("aria-hidden", String(!isOpen));
    return isOpen;
  };

  homeLink.addEventListener("click", () => {
    if (isOpen) toggle();
  });

  return { toggle, panel };
}
