import Slot from "../components/slot.jsx";

export default function Header() {
  return (
    <header className="area-surface header-surface" aria-label="Site header">
      <Slot
        columns="minmax(0, 1fr)"
        className="header-slot"
        aria-label="Header slot layout"
      />
    </header>
  );
}
