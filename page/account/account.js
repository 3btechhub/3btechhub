const panels = [...document.querySelectorAll("[data-account-view]")];
const status = document.querySelector(".account-status");

function showView(name) {
  for (const panel of panels) panel.hidden = panel.dataset.accountView !== name;
  if (status) status.textContent = "";
}

document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-show-view]");
  if (trigger) showView(trigger.dataset.showView);
  if (event.target.closest("[data-sign-out]")) showView("sign-in");
});

document.querySelectorAll("[data-account-form]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (status) status.textContent = "Authentication service is not connected. No account action was performed.";
  });
});

showView("sign-in");
