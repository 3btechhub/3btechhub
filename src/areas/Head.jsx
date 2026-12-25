import Slot from "../components/Slot.jsx";

export default function Head() {
  return (
    <header className="area-header">
      <Slot columns="repeat(7, minmax(0, 1fr))" gap={8} className="area-slots">
        <Slot.Cell type="icon" />
        <Slot.Cell type="icon" />
        <Slot.Cell type="title" colSpan={3} />
        <Slot.Cell type="icon" />
        <Slot.Cell type="icon" />
      </Slot>
    </header>
  );
}
