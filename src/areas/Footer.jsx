import Slot from "../components/Slot.jsx";
import NavigationMenu from "../components/Navigation-Menu.jsx";
import { navigate } from "../lib/Route.js";
import "./Footer.css";

const NAVIGATION_MENU_EVENT = "3btechhub:navigation-menu-toggle";

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z" />
    </svg>
  );
}

function AccountIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

function RootIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function NavigationIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function FooterButton({ label, onClick, children }) {
  return (
    <button className="footer-icon-button" type="button" aria-label={label} onClick={onClick}>
      {children}
    </button>
  );
}

export default function Foot() {
  const openNavigation = () => {
    window.dispatchEvent(new Event(NAVIGATION_MENU_EVENT));
  };

  return (
    <footer className="area-footer footer-area">
      <Slot columns="repeat(5, minmax(0, 1fr))" gap={8} className="area-slots">
        <Slot.Cell type="icon">
          <FooterButton label="Home" onClick={() => navigate("/home")}>
            <HomeIcon />
          </FooterButton>
        </Slot.Cell>

        <Slot.Cell type="icon">
          <FooterButton label="Account" onClick={() => navigate("/account")}>
            <AccountIcon />
          </FooterButton>
        </Slot.Cell>

        <Slot.Cell type="icon">
          <FooterButton label="Root" onClick={() => navigate("/")}>
            <RootIcon />
          </FooterButton>
        </Slot.Cell>

        <Slot.Cell type="icon" />

        <Slot.Cell type="icon">
          <FooterButton label="Navigation menu" onClick={openNavigation}>
            <NavigationIcon />
          </FooterButton>
        </Slot.Cell>
      </Slot>

      <NavigationMenu className="footer-navigation-panel" label="Navigation menu" />
    </footer>
  );
}
