export function createSidebar({ container }) {
  const panel = document.createElement("aside");
  panel.className = "sidebar";
  panel.id = "sidebar-panel";
  panel.setAttribute("aria-label", "Sidebar navigation");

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
    document.querySelector(".navigation-button")
      ?.setAttribute("aria-expanded", String(isOpen));
    document.querySelector(".navigation-button")
      ?.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  };

  homeLink.addEventListener("click", () => {
    if (isOpen) toggle();
  });

  panel.setAttribute("aria-hidden", "true");
  return { toggle, panel };
}
