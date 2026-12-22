import { setupScrollInteractions } from "./scroll-controller.js";
export function createInteractionBinder(context) {
 const { app, getActivePageAndLayout, layoutHref, canAccessLayout, getSelectedColorMode, applyColorMode, renderNotificationPanel, renderNavigationPanel, handleAuthSubmit, handleSignOut } = context;
 function bindInteractions() {
    const toggle = document.getElementById("navigation-toggle");
    const panel = document.getElementById("navigation-panel");
    const notificationToggle = document.getElementById("notification-toggle");
    const notificationPanel = document.getElementById("notification-panel");

    const positionFloatingPanel = (target, trigger, direction) => {
      if (!target || !trigger) return;
      const viewportPadding = 8;
      const triggerGap = 10;
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      const triggerRect = trigger.getBoundingClientRect();

      // Portal the panel to body so Header/Footer backdrop-filter and
      // stacking contexts cannot place it underneath the scrolling content.
      if (target.parentElement !== document.body) document.body.appendChild(target);
      target.style.position = "fixed";
      target.style.zIndex = "2147483000";
      target.style.inset = "auto";
      target.style.maxWidth = Math.max(0, viewportWidth - viewportPadding * 2) + "px";
      target.style.maxHeight = Math.max(0, viewportHeight - viewportPadding * 2) + "px";
      target.style.overflowY = "auto";

      const panelRect = target.getBoundingClientRect();
      const panelWidth = Math.min(panelRect.width, viewportWidth - viewportPadding * 2);
      const centeredLeft = triggerRect.left + triggerRect.width / 2 - panelWidth / 2;
      const left = Math.max(viewportPadding, Math.min(centeredLeft, viewportWidth - panelWidth - viewportPadding));
      target.style.left = left + "px";

      const roomBelow = viewportHeight - triggerRect.bottom - triggerGap - viewportPadding;
      const roomAbove = triggerRect.top - triggerGap - viewportPadding;
      const openBelow = direction === "below"
        ? roomBelow >= Math.min(panelRect.height, 180) || roomBelow >= roomAbove
        : roomAbove < Math.min(panelRect.height, 180) && roomBelow > roomAbove;
      const availableHeight = Math.max(96, openBelow ? roomBelow : roomAbove);
      target.style.maxHeight = availableHeight + "px";
      if (openBelow) {
        target.style.top = Math.min(viewportHeight - availableHeight - viewportPadding, triggerRect.bottom + triggerGap) + "px";
      } else {
        target.style.bottom = Math.max(viewportHeight - triggerRect.top + triggerGap, viewportPadding) + "px";
      }

      const tail = Math.max(12, Math.min(panelWidth - 12, triggerRect.left + triggerRect.width / 2 - left));
      target.style.setProperty("--tail-offset", tail + "px");
    };

    const restoreFloatingPanel = (target, trigger) => {
      if (!target || !trigger) return;
      target.hidden = true;
      target.style.cssText = "";
      const anchor = trigger.closest(".floating-anchor");
      if (anchor && target.parentElement !== anchor) anchor.appendChild(target);
    };

    notificationToggle?.setAttribute("aria-controls", "notification-panel");
    toggle?.setAttribute("aria-controls", "navigation-panel");

    const activateFloatingArea = (anchor) => {
      const header = document.querySelector(".header-area");
      const footer = document.querySelector(".footer-area");
      const parent = anchor?.closest(".header-area, .footer-area");
      if (!parent) return;
      if (header) header.style.zIndex = parent === header ? "100" : "30";
      if (footer) footer.style.zIndex = parent === footer ? "100" : "30";
      document.querySelectorAll(".floating-anchor").forEach(item => {
        item.style.zIndex = item === anchor ? "1000" : "60";
      });
    };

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
    toggle?.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      if (!open) {
        activateFloatingArea(toggle.closest(".floating-anchor"));
        if (notificationToggle && notificationPanel) {
          notificationToggle.setAttribute("aria-expanded", "false");
          notificationPanel.hidden = true;
          notificationPanel.innerHTML = "";
        }
      }
      toggle.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
      panel.innerHTML = open ? "" : renderNavigationPanel();
      if (!open) positionFloatingPanel(panel, toggle, "above");
      else restoreFloatingPanel(panel, toggle);
    });

    panel?.addEventListener("pointerdown", () => activateFloatingArea(toggle?.closest(".floating-anchor")));
    notificationPanel?.addEventListener("pointerdown", () => activateFloatingArea(notificationToggle?.closest(".floating-anchor")));

    panel?.addEventListener("click", event => {
      if (event.target?.id !== "color-mode-toggle") return;
      const modes = ["system", "light", "dark"];
      const next = modes[(modes.indexOf(getSelectedColorMode()) + 1) % modes.length];
      applyColorMode(next);
      event.target.textContent = "Color: " + next.charAt(0).toUpperCase() + next.slice(1);
      event.target.setAttribute("aria-label", "Color mode: " + next + ". Activate to change mode");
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

    app.addEventListener("click", event => {
      const layoutButton = event.target.closest("[data-layout]");
      if (layoutButton && !layoutButton.disabled) {
        const active = getActivePageAndLayout();
        const layout = layoutButton.getAttribute("data-layout");
        if (layout && active.page.children.includes(layout) && canAccessLayout(layout)) {
          location.hash = layoutHref(active.page.page, layout);
        }
        return;
      }
      const routeButton = event.target.closest("[data-route]");
      if (routeButton && !routeButton.disabled) {
        const route = routeButton.getAttribute("data-route");
        if (route) location.hash = route;
      }
    });

    setupScrollInteractions();
  }
 return bindInteractions;
}
