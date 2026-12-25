import "./Navigation-Icon.css";

const NAVIGATION_MENU_EVENT = "3btechhub:navigation-menu-toggle";

/**
 * A reusable trigger for the independently positioned NavigationMenu.
 * Supply the icon as children; this component does not provide an icon.
 */
export default function NavigationIcon({
  children,
  className = "",
  label = "Toggle navigation menu",
  onClick,
  ...props
}) {
  function handleClick(event) {
    onClick?.(event);
    if (event.defaultPrevented) return;

    window.dispatchEvent(new CustomEvent(NAVIGATION_MENU_EVENT));
  }

  return (
    <button
      type="button"
      className={`navigation-icon ${className}`.trim()}
      aria-label={label}
      onClick={handleClick}
      {...props}
    >
      {children}
    </button>
  );
}
