import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./Navigation-Menu.css";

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
  const menuRef = useRef(null);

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

    window.addEventListener(NAVIGATION_MENU_EVENT, toggleMenu);
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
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
      {children}
    </nav>,
    document.body
  );
}
