(() => {
  const button = document.querySelector(".menu-toggle");
  const sidebar = document.querySelector("#site-sidebar");
  const backdrop = document.querySelector(".sidebar-backdrop");
  if (!button || !sidebar || !backdrop) return;

  const setOpen = (open) => {
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    sidebar.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("sidebar-open", open);
  };

  button.addEventListener("click", () => {
    setOpen(button.getAttribute("aria-expanded") !== "true");
  });
  document.querySelectorAll("[data-sidebar-close]").forEach((item) => {
    item.addEventListener("click", () => setOpen(false));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
})();
