const DOCUMENT_TITLE_EVENT = "3btechhub:document-title-change";

/** Update the browser tab title for the active page and view. */
export function setDocumentTitle(parentName, viewName) {
  if (!parentName || !viewName) return;
  const title = `${parentName} | ${viewName}`;
  if (document.title === title) return;
  document.title = title;
  window.dispatchEvent(new CustomEvent(DOCUMENT_TITLE_EVENT, { detail: { title } }));
}
