import "./View-Card.css";

/**
 * Reusable view card container.
 * The caller supplies the content; this component does not invent
 * titles, icons, descriptions, or navigation targets.
 */
export default function ViewCard({
  children,
  as: Element = "article",
  className = "",
  ...props
}) {
  return (
    <Element className={`view-card ${className}`.trim()} {...props}>
      {children}
    </Element>
  );
}
