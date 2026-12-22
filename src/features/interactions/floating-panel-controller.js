export function createFloatingPanelController(){
     const positionFloatingPanel = (target, trigger, direction) => {
      if (!target || !trigger) return;
      const viewportPadding = 8;
      const triggerGap = 10;
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      const triggerRect = trigger.getBoundingClientRect();

      // Portal the panel to body so chrome backdrop filters cannot clip it.
      if (target.parentElement !== document.body) document.body.appendChild(target);
      target.style.position = "fixed";
      target.style.zIndex = "2147483000";
      target.style.inset = "auto";
      target.style.boxSizing = "border-box";
      target.style.width = "max-content";
      target.style.minWidth = "0";
      target.style.maxWidth = Math.max(0, Math.min(320, viewportWidth - viewportPadding * 2)) + "px";
      target.style.height = "auto";
      target.style.overflowX = "hidden";
      target.style.overflowY = "auto";

      const panelRect = target.getBoundingClientRect();
      const panelWidth = Math.min(panelRect.width, viewportWidth - viewportPadding * 2);
      const centeredLeft = triggerRect.left + triggerRect.width / 2 - panelWidth / 2;
      const left = Math.max(viewportPadding, Math.min(centeredLeft, viewportWidth - panelWidth - viewportPadding));
      target.style.left = left + "px";

      const roomBelow = Math.max(0, viewportHeight - triggerRect.bottom - triggerGap - viewportPadding);
      const roomAbove = Math.max(0, triggerRect.top - triggerGap - viewportPadding);
      const preferredRoom = direction === "below" ? roomBelow : roomAbove;
      const alternateRoom = direction === "below" ? roomAbove : roomBelow;
      const minimumUsefulHeight = Math.min(panelRect.height, 180);
      const openBelow = preferredRoom >= minimumUsefulHeight
        ? direction === "below"
        : alternateRoom > preferredRoom
          ? direction !== "below"
          : direction === "below";
      const availableRoom = openBelow ? roomBelow : roomAbove;
      const maximumPanelHeight = Math.min(viewportHeight * 0.7, 512);
      const availableHeight = Math.max(0, Math.min(maximumPanelHeight, availableRoom));
      target.style.maxHeight = availableHeight + "px";

      if (openBelow) {
        target.style.top = Math.min(viewportHeight - viewportPadding - availableHeight, triggerRect.bottom + triggerGap) + "px";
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


   function closeFloatingPanels(returnFocus = false) {
    const nav = document.getElementById("navigation-panel");
    const navButton = document.getElementById("navigation-toggle");
    const notice = document.getElementById("notification-panel");
    const noticeButton = document.getElementById("notification-toggle");
    const header = document.querySelector(".header-area");
    const footer = document.querySelector(".footer-area");
    if (header) header.style.zIndex = "";
    if (footer) footer.style.zIndex = "";
    document.querySelectorAll(".floating-anchor").forEach(item => { item.style.zIndex = ""; });
    if (nav && !nav.hidden) {
      nav.hidden = true; nav.innerHTML = "";
      navButton?.setAttribute("aria-expanded", "false");
      if (navButton) restoreFloatingPanel(nav, navButton);
      if (returnFocus) navButton?.focus();
    }
    if (notice && !notice.hidden) {
      notice.hidden = true; notice.innerHTML = "";
      noticeButton?.setAttribute("aria-expanded", "false");
      if (noticeButton) restoreFloatingPanel(notice, noticeButton);
      if (returnFocus) noticeButton?.focus();
    }
  }


 return {positionFloatingPanel,restoreFloatingPanel,activateFloatingArea,closeFloatingPanels};
}
