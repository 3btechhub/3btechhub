export function createNavigation({ container, onToggle }) {
  const button = document.createElement("button");
  button.className = "navigation-button";
  button.type = "button";
  button.setAttribute("aria-label", "Open navigation");
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", "sidebar-panel");
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>';

  button.addEventListener("click", () => {
    onToggle();
    const isOpen = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isOpen));
    button.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  });

  container.replaceChildren(button);
  return button;
}
