import "./Page-Card.css";

/**
 * Reusable page card container.
 * The caller supplies the page content; this component does not invent
 * page titles, icons, descriptions, or navigation targets.
 */
export default function PageCard({
  children,
  as: Element = "article",
  className = "",
  ...props
}) {
  return (
    <Element className={`page-card ${className}`.trim()} {...props}>
      {children}
    </Element>
  );
}
