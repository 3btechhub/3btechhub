/* Navigation menu controller. */
document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-navigation-toggle]");
  if (!trigger) return;
  const menu = document.querySelector("[data-navigation-menu]");
  if (!menu) return;
  const open = menu.hidden;
  menu.hidden = !open;
  trigger.setAttribute("aria-expanded", String(open));
});
