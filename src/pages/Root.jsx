import { createPortal } from "react-dom";
import Head from "../areas/Header.jsx";
import Body from "../areas/Body.jsx";
import Foot from "../areas/Footer.jsx";
import Route from "../lib/Route.js";

export default function Root() {
  const shell = document.querySelector(".site-shell");
  const headerMount = document.getElementById("header-mount");
  const bodyMount = document.getElementById("body-mount");
  const footerMount = document.getElementById("footer-mount");

  if (!shell || !headerMount || !bodyMount || !footerMount) return null;

  return (
    <>
      {createPortal(<Head />, headerMount)}
      {createPortal(<Body><Route /></Body>, bodyMount)}
      {createPortal(<Foot />, footerMount)}
    </>
  );
}
