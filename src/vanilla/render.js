/**
 * Vanilla view primitives.
 *
 * These renderers intentionally use the existing Pages/Views data and CSS
 * contracts. They are the DOM equivalents used by the framework-free shell.
 */

import { element, replaceContent } from "./dom.js";
import { navigate } from "./router.js";

const PAGE_STYLES = {
  home: "home",
  account: "account",
  settings: "settings",
  content: "content",
  media: "media",
  preferences: "preferences",
  customization: "customization",
  administration: "administration",
};

export function renderPageCards(container, pages, { className = "" } = {}) {
  const nav = element("nav", {
    className: `page-card-grid ${className}`.trim(),
    "aria-label": "Pages",
  });

  for (const page of pages.filter((item) => item.id !== "root" && item.type !== "root")) {
    const style = PAGE_STYLES[page.id] || "general";
    const link = element("a", {
      className: `page-card page-card--${style}`,
      href: page.url,
      "aria-label": `Go to ${page.name}`,
      "data-card-style": style,
    });
    if (page.icon) link.append(element("span", { className: "page-card__icon", text: page.icon }));
    link.append(element("span", { className: "page-card__name", text: page.name }));
    link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate(page.url.replace(/^#/, ""));
    });
    nav.append(link);
  }

  replaceContent(container, nav);
  return nav;
}

export function showToast(message, { type = "info", duration = 4500, container = document.body } = {}) {
  const toast = element("div", {
    className: `app-toast app-toast--${type}`,
    role: "alert",
    "aria-live": "assertive",
    text: message,
  });
  container.append(toast);
  const timer = window.setTimeout(() => {
    toast.remove();
  }, duration);
  return () => {
    window.clearTimeout(timer);
    toast.remove();
  };
}

export function setDocumentTitle(parentName, viewName) {
  if (!parentName || !viewName) return;
  const title = `${parentName} | ${viewName}`;
  document.title = title;
  window.dispatchEvent(new CustomEvent("3btechhub:document-title-change", {
    detail: { title },
  }));
}

export function mountAreaLayout({ header, body, footer }) {
  const shell = document.querySelector(".site-shell");
  const headerMount = document.getElementById("header-mount");
  const bodyMount = document.getElementById("body-mount");
  const footerMount = document.getElementById("footer-mount");
  if (!shell || !headerMount || !bodyMount || !footerMount) {
    throw new Error("The application shell mount points are missing.");
  }
  replaceContent(headerMount, header);
  replaceContent(bodyMount, body);
  replaceContent(footerMount, footer);
  return { shell, headerMount, bodyMount, footerMount };
}
