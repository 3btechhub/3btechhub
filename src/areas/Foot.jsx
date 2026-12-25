import Slot from "../components/Slot.jsx";

export default function Foot() {
  return (
    <footer className="area-footer">
      <Slot columns="repeat(4, minmax(0, 1fr))" gap={8} className="area-slots">
        <Slot.Cell type="title">Dashboard</Slot.Cell>
        <Slot.Cell type="title">Sign In</Slot.Cell>
        <Slot.Cell type="title">Sign Up</Slot.Cell>
        <Slot.Cell type="title">Profile</Slot.Cell>
      </Slot>
    </footer>
  );
}
