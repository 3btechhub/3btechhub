import Slot from "../components/Slot.jsx";

export default function Foot() {
  return (
    <footer className="area-footer">
      <Slot columns="repeat(5, minmax(0, 1fr))" gap={8} className="area-slots">
        <Slot.Cell type="icon" />
        <Slot.Cell type="icon" />
        <Slot.Cell type="icon" />
        <Slot.Cell type="icon" />
        <Slot.Cell type="icon" />
      </Slot>
    </footer>
  );
}
