import { useEffect } from "react";

/** Keeps the browser tab title synchronized without rendering a duplicate page heading. */
export default function DocumentTitle({ viewName }) {
  useEffect(() => {
    if (viewName) document.title = `${viewName} | 3B TECH HUB`;
  }, [viewName]);

  return null;
}
