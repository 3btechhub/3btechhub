import "./slot.css";

/**
 * Responsive grid container for arranging independent content areas.
 *
 * Example:
 * <Slot columns="repeat(3, minmax(0, 1fr))" gap={12}>
 *   <Slot.Cell>...</Slot.Cell>
 *   <Slot.Cell colSpan={2}>...</Slot.Cell>
 * </Slot>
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

  return (
    <div className={`slot-cell ${className}`.trim()} style={cellStyle} {...props}>
      {children}
    </div>
  );
}

Slot.Cell = SlotCell;
