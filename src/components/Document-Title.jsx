import { useEffect } from "react";

const DOCUMENT_TITLE_EVENT = "3btechhub:document-title-change";

/** Sets the browser tab title to its parent Page and child View hierarchy. */
export default function DocumentTitle({ parentName, viewName }) {
  useEffect(() => {
    if (!parentName || !viewName) return;
    const title = `${parentName} | ${viewName}`;
    document.title = title;
    window.dispatchEvent(new CustomEvent(DOCUMENT_TITLE_EVENT, { detail: { title } }));
  }, [parentName, viewName]);

  return null;
}
