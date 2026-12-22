import { bindPageCardReordering } from "./page-card-reorder.js";
import { setupScrollInteractions } from "./scroll-controller.js";
export function createInteractionBinder(context) {
 const { app, getActivePageAndLayout, layoutHref, canAccessLayout, getSelectedColorMode, getEffectiveColorMode, applyColorMode, renderNotificationPanel, renderNavigationPanel, handleAuthSubmit, render } = context;
 const {closeFloatingPanels}=context.floatingPanelController;
 const navigateToRoute = route => {
  if (!route) return;
  // Close and restore the portalled panel before the route replaces the app shell.
  closeFloatingPanels(false);
  if (location.hash !== route) location.hash = route;
  else render();
 };
 const {positionFloatingPanel,restoreFloatingPanel,activateFloatingArea}=context.floatingPanelController;
 let brandLogoTimer = null;
 const logoTransitions = ["flip","rotate","slide","fade","bounce"];
 function bindInteractions() {
    bindPageCardReordering(app);
    if (!brandLogoTimer) {
      brandLogoTimer = window.setInterval(() => {
        document.querySelectorAll(".brand-mark--cycling").forEach(mark => {
          const variants = Array.from(mark.querySelectorAll(".brand-mark-letter"));
          if (variants.length < 2) return;
          const currentIndex = variants.findIndex(item => !item.hidden);
          let nextIndex = Math.floor(Math.random() * variants.length);
          if (nextIndex === currentIndex) nextIndex = (nextIndex + 1 + Math.floor(Math.random() * (variants.length - 1))) % variants.length;
          const next = variants[nextIndex];
          variants.forEach(item => {
            item.hidden = item !== next;
            item.removeAttribute("data-active");
            item.classList.remove("is-transitioning");
          });
          next.setAttribute("data-active", "true");
          next.dataset.transition = logoTransitions[Math.floor(Math.random() * logoTransitions.length)];
          void next.offsetWidth;
          next.classList.add("is-transitioning");
        });
      }, 5000);
    }
    const toggle = document.getElementById("navigation-toggle");
    const panel = document.getElementById("navigation-panel");
    const notificationToggle = document.getElementById("notification-toggle");
    const notificationPanel = document.getElementById("notification-panel");
    notificationToggle?.setAttribute("aria-controls", "notification-panel");
    toggle?.setAttribute("aria-controls", "navigation-panel");

    notificationToggle?.addEventListener("click", () => {
      const open = notificationToggle.getAttribute("aria-expanded") === "true";
      if (!open) {
        activateFloatingArea(notificationToggle.closest(".floating-anchor"));
        if (toggle && panel) {
          toggle.setAttribute("aria-expanded", "false");
          panel.hidden = true;
          panel.innerHTML = "";
        }
      }
      notificationToggle.setAttribute("aria-expanded", String(!open));
      notificationPanel.hidden = open;
      notificationPanel.innerHTML = open ? "" : renderNotificationPanel();
      if (!open) positionFloatingPanel(notificationPanel, notificationToggle, "below");
      else restoreFloatingPanel(notificationPanel, notificationToggle);
    });
    toggle?.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      // Use the panel's actual visibility as the source of truth so the
      // same navigation icon reliably toggles an already-open panel closed.
      const open = panel ? !panel.hidden : toggle.getAttribute("aria-expanded") === "true";
      if (open) {
        toggle.setAttribute("aria-expanded", "false");
        if (panel) {
          panel.hidden = true;
          panel.innerHTML = "";
          restoreFloatingPanel(panel, toggle);
        }
        return;
      }
      activateFloatingArea(toggle.closest(".floating-anchor"));
      if (notificationToggle && notificationPanel) {
        notificationToggle.setAttribute("aria-expanded", "false");
        notificationPanel.hidden = true;
        notificationPanel.innerHTML = "";
        restoreFloatingPanel(notificationPanel, notificationToggle);
      }
      toggle.setAttribute("aria-expanded", "true");
      if (panel) {
        panel.hidden = false;
        panel.innerHTML = renderNavigationPanel();
        positionFloatingPanel(panel, toggle, "above");
      }
    });

    panel?.addEventListener("pointerdown", () => activateFloatingArea(toggle?.closest(".floating-anchor")));
    notificationPanel?.addEventListener("pointerdown", () => activateFloatingArea(notificationToggle?.closest(".floating-anchor")));

    // Navigation is portalled to document.body while open, outside #app.
    // Handle its route buttons on the panel itself so taps are not lost.
    panel?.addEventListener("click", event => {
      const routeButton = event.target.closest("[data-route]");
      if (routeButton && !routeButton.disabled) {
        const route = routeButton.getAttribute("data-route");
        if (route) navigateToRoute(route);
        return;
      }
      if (event.target?.id !== "color-mode-toggle") return;
      const next = getEffectiveColorMode() === "dark" ? "light" : "dark";
      applyColorMode(next);
      event.target.textContent = "Color: " + next.charAt(0).toUpperCase() + next.slice(1);
      event.target.setAttribute("aria-label", "Color mode: " + next + ". Activate to switch to the other mode");
    });

    ["sign-in-form", "sign-up-form"].forEach(id => {
      document.getElementById(id)?.addEventListener("submit", handleAuthSubmit);
    });

    app.addEventListener("keydown", event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const group = event.target.closest(".layout-pill-group");
      if (!group) return;
      const buttons = Array.from(group.querySelectorAll(".layout-pill-item"));
      const currentIndex = buttons.indexOf(document.activeElement);
      if (currentIndex < 0 || buttons.length < 2) return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = buttons[(currentIndex + direction + buttons.length) % buttons.length];
      next.focus();
      next.scrollIntoView({ block: "nearest", inline: "nearest" });
    });

    // Footer page shortcuts live inside #app and need their own delegated route handler.
    // Without this, the Account footer icon renders correctly but does not navigate.
    if (app.dataset.footerRouteBound !== "true") {
      app.dataset.footerRouteBound = "true";
      app.addEventListener("click", event => {
        const footerLink = event.target.closest(".footer-icon-link[data-route]");
        if (!footerLink || footerLink.disabled) return;
        const route = footerLink.getAttribute("data-route");
        if (route) navigateToRoute(route);
      });
    }

    if (app.dataset.pageCardRouteBound !== "true") {
      app.dataset.pageCardRouteBound = "true";
      app.addEventListener("click", event => {
        const pageCard = event.target.closest(".page-card[data-route]");
        if (!pageCard || pageCard.disabled) return;
        if (pageCard.closest(".page-card-manager")?.classList.contains("is-editing")) return;
        const route = pageCard.getAttribute("data-route");
        if (route) navigateToRoute(route);
      });
    }

    app.addEventListener("click", event => {
      const layoutButton = event.target.closest("[data-layout]");
      if (layoutButton && !layoutButton.disabled) {
        const active = getActivePageAndLayout();
        const layout = layoutButton.getAttribute("data-layout");
        if (layout && active.page.children.includes(layout) && canAccessLayout(layout)) {
          navigateToRoute(layoutHref(active.page.page, layout));
        }
      }
    });
    setupScrollInteractions();
  }
 return bindInteractions;
}
