import Slot from "../components/Slot.jsx";

export default function Head() {
  return (
    <header className="area-header">
      <Slot columns="repeat(2, minmax(0, 1fr))" gap={8} className="area-slots">
        <Slot.Cell type="title" />
        <Slot.Cell type="title" />
      </Slot>
    </header>
  );
}
