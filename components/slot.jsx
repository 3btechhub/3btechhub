import "./slot.css";

/**
 * Responsive grid with two ready-made cell types:
 * - icon: compact rounded-square tile
 * - title: wider rectangular tile for labels or headings
 */
export default function Slot({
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
    <div className={`slot-grid ${className}`.trim()} style={gridStyle} {...props}>
      {children}
    </div>
  );
}

function SlotCell({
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
    <div
      className={`slot-cell slot-cell--${slotType} ${className}`.trim()}
      style={cellStyle}
      {...props}
    >
      {children}
    </div>
  );
}

Slot.Cell = SlotCell;
