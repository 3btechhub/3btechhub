import Slot from "../components/slot.jsx";

export default function Footer() {
  return (
    <footer className="area-surface footer-surface" aria-label="Site footer">
      <Slot
        columns="minmax(0, 1fr)"
        className="footer-slot"
        aria-label="Footer slot layout"
      />
    </footer>
  );
}
