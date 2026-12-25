import "./Slot.css";

/**
 * Independent responsive grid.
 * Slot controls layout only; it does not create or provide page icons.
 * Put the referenced page's own icon/component inside its Cell.
 */
export default function Slot({
  as: Element = "div",
  children,
  columns = "repeat(2, minmax(0, 1fr))",
  rows,
  areas,
  gap = 12,
  autoRows = "minmax(0, auto)",
  minHeight,
  className = "",
  style = {},
  ...props
}) {
  const gridStyle = {
    gridTemplateColumns: columns,
    ...(rows ? { gridTemplateRows: rows } : {}),
    ...(areas ? { gridTemplateAreas: areas } : {}),
    gridAutoRows: autoRows,
    gap: typeof gap === "number" ? `${gap}px` : gap,
    ...(minHeight ? { minHeight } : {}),
    ...style,
  };

  return (
    <Element className={`slot-grid ${className}`.trim()} style={gridStyle} {...props}>
      {children}
    </Element>
  );
}

function SlotCell({
  as: Element = "div",
  children,
  type = "title",
  colSpan,
  rowSpan,
  area,
  className = "",
  style = {},
  ...props
}) {
  const cellStyle = {
    ...(colSpan ? { gridColumn: `span ${colSpan}` } : {}),
    ...(rowSpan ? { gridRow: `span ${rowSpan}` } : {}),
    ...(area ? { gridArea: area } : {}),
    ...style,
  };

  const slotType = type === "icon" ? "icon" : "title";

  return (
    <Element
      className={`slot-cell slot-cell--${slotType} ${className}`.trim()}
      style={cellStyle}
      {...props}
    >
      {children}
    </Element>
  );
}

Slot.Cell = SlotCell;
