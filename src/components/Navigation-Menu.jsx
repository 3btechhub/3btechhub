import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./Navigation-Menu.css";
import { navigate } from "../lib/Route.js";
import { useAuth } from "../auth/Auth.jsx";
import { supabase } from "../auth/Database.js";
import { PAGES, VIEW_RECORDS } from "../data/Pages.js";

const NAVIGATION_MENU_EVENT = "3btechhub:navigation-menu-toggle";

/**
 * A floating navigation container.
 * Its position is independent of NavigationIcon and can be customized
 * with className or style. Menu content is supplied by the caller.
 */
export default function NavigationMenu({
  children,
  className = "",
  style = {},
  label = "Navigation menu",
  ...props
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [revision, setRevision] = useState(0);
  const menuRef = useRef(null);
  const { role } = useAuth();
  const activeRegion = localStorage.getItem("3btechhub:active-region") || "Global";
  const navItems = (() => { try { return JSON.parse(localStorage.getItem("3btechhub:manager:navigation-items") || "[]"); } catch { return []; } })();
  const isVisible = (destination) => {
    const item = navItems.find((entry) => entry.destination === destination);
    if (!item) return true;
    if (item.visibility === "Hidden") return false;
    if (item.roles && !item.roles.split(",").map((value) => value.trim()).includes(role)) return false;
    if (item.regions && !item.regions.split(",").map((value) => value.trim()).includes(activeRegion)) return false;
    return true;
  };

  useEffect(() => {
    const toggleMenu = () => setIsOpen((open) => !open);

    const handlePointerDown = (event) => {
      if (
        !menuRef.current?.contains(event.target) &&
        !event.target.closest('[aria-label="Navigation menu"]')
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    const refresh = () => {
      setRevision((value) => value + 1);
      supabase.from("app_records").select("record_id,data").eq("collection", "navigation-items")
        .then(({ data, error }) => {
          if (!error && data) {
            localStorage.setItem("3btechhub:manager:navigation-items", JSON.stringify(data.map((row) => ({ ...row.data, id: row.record_id }))));
            setRevision((value) => value + 1);
          }
        });
    };
    refresh();
    window.addEventListener("3btechhub:management-change", refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener(NAVIGATION_MENU_EVENT, toggleMenu);
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("3btechhub:management-change", refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener(NAVIGATION_MENU_EVENT, toggleMenu);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <nav
      ref={menuRef}
      className={`navigation-menu ${className}`.trim()}
      aria-label={label}
      {...props}
      style={style}
    >
      {children ?? (
        <div className="navigation-menu-content">
          <section className="navigation-menu-group" aria-labelledby="navigation-pages-heading">
            <h2 id="navigation-pages-heading">Pages</h2>
            {PAGES.filter((page) => isVisible(page.url.replace(/^#/, ""))).map((page) => (
              <button
                className="navigation-menu-link"
                key={page.id}
                type="button"
                onClick={() => navigate(page.url.replace(/^#/, ""))}
              >
                {page.name}
              </button>
            ))}
          </section>
          <section className="navigation-menu-group" aria-labelledby="navigation-views-heading">
            <h2 id="navigation-views-heading">Views</h2>
            {VIEW_RECORDS.filter((view) => isVisible(view.path)).map((view) => (
              <button
                className="navigation-menu-link"
                key={view.id}
                type="button"
                onClick={() => navigate(view.path)}
              >
                {view.name}
              </button>
            ))}
          </section>
        </div>
      )}
    </nav>,
    document.body
  );
}
