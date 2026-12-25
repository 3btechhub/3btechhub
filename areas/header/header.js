/*
 * Independent Header Controller
 *
 * Responsibilities:
 * - Initialize and manage the header's own state.
 * - Control its dimensions, visibility and positioning.
 * - Expose a small reusable public API.
 * - Communicate through documented custom events.
 * - Avoid dependencies on page, footer or other area scripts.
 *
 * Header content is intentionally not created here.
 */

(() => {
  "use strict";

  const ROOT_SELECTOR = "[data-header-root]";
  const VALID_POSITIONS = new Set([
    "static",
    "relative",
    "sticky",
    "fixed",
    "absolute"
  ]);

  class HeaderController {
    constructor(root) {
      if (!(root instanceof HTMLElement)) {
        throw new TypeError("HeaderController requires a valid root element.");
      }

      this.root = root;
      this.layout = root.querySelector("[data-header-layout]");
      this.state = {
        initialized: false,
        visible: !root.hidden,
        position: root.dataset.headerPosition || "static"
      };

      this.handleCommand = this.handleCommand.bind(this);
      this.handlePageShow = this.handlePageShow.bind(this);
    }

    init() {
      if (this.state.initialized) return this;

      this.root.addEventListener("header:command", this.handleCommand);
      window.addEventListener("pageshow", this.handlePageShow);

      this.root.dataset.headerPosition = this.state.position;
      this.root.dataset.headerState = "ready";
      this.state.initialized = true;

      this.emit("header:ready", { state: this.getState() });
      return this;
    }

    destroy() {
      if (!this.state.initialized) return;

      this.root.removeEventListener("header:command", this.handleCommand);
      window.removeEventListener("pageshow", this.handlePageShow);

      this.state.initialized = false;
      this.root.dataset.headerState = "destroyed";
      this.emit("header:destroyed", { state: this.getState() });
    }

    getState() {
      return Object.freeze({ ...this.state });
    }

    setVisibility(visible) {
      const nextVisible = Boolean(visible);

      this.root.hidden = !nextVisible;
      this.root.classList.toggle("is-hidden", !nextVisible);
      this.state.visible = nextVisible;

      this.emit("header:statechange", {
        property: "visible",
        value: nextVisible,
        state: this.getState()
      });

      return this;
    }

    setDimensions({ width, height } = {}) {
      if (width !== undefined) {
        this.setCssDimension("--header-width", width);
      }

      if (height !== undefined) {
        this.setCssDimension("--header-height", height);
      }

      this.emit("header:statechange", {
        property: "dimensions",
        value: { width, height },
        state: this.getState()
      });

      return this;
    }

    setPosition(position, { top, inline, zIndex } = {}) {
      if (!VALID_POSITIONS.has(position)) {
        this.reportError(new TypeError("Unsupported header position."));
        return this;
      }

      this.state.position = position;
      this.root.dataset.headerPosition = position;

      if (top !== undefined) {
        this.setCssDimension("--header-inset-block-start", top);
      }

      if (inline !== undefined) {
        this.setCssDimension("--header-inset-inline", inline);
      }

      if (zIndex !== undefined) {
        this.root.style.setProperty("--header-z-index", String(zIndex));
      }

      this.emit("header:statechange", {
        property: "position",
        value: position,
        state: this.getState()
      });

      return this;
    }

    setCssDimension(property, value) {
      if (typeof value === "number") {
        this.root.style.setProperty(property, `${value}px`);
        return;
      }

      if (typeof value === "string" && value.trim()) {
        this.root.style.setProperty(property, value.trim());
        return;
      }

      this.reportError(new TypeError(`Invalid value for ${property}.`));
    }

    handleCommand(event) {
      const command = event.detail;

      if (!command || typeof command !== "object") return;

      switch (command.type) {
        case "visibility":
          this.setVisibility(command.value);
          break;
        case "position":
          this.setPosition(command.value, command.options);
          break;
        case "dimensions":
          this.setDimensions(command.value);
          break;
        default:
          this.reportError(new Error("Unknown header command."));
      }
    }

    handlePageShow() {
      this.emit("header:pageshow", { state: this.getState() });
    }

    emit(name, detail = {}) {
      this.root.dispatchEvent(
        new CustomEvent(name, {
          bubbles: true,
          detail
        })
      );
    }

    reportError(error) {
      this.root.dataset.headerState = "error";

      this.emit("header:error", {
        message: error instanceof Error ? error.message : String(error)
      });
    }
  }

  function initializeHeader() {
    const root = document.querySelector(ROOT_SELECTOR);
    if (!root) return null;

    try {
      const controller = new HeaderController(root).init();

      // Public integration point; no other area is imported or required.
      window.siteHeader = controller;
      return controller;
    } catch (error) {
      root.dataset.headerState = "error";
      root.dispatchEvent(
        new CustomEvent("header:error", {
          bubbles: true,
          detail: { message: error.message }
        })
      );
      return null;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeHeader, { once: true });
  } else {
    initializeHeader();
  }
})();
