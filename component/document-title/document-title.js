// Document Title Component: presents only the active View's name.
export function createDocumentTitle(viewName) {
  const wrapper=document.createElement("div");
  wrapper.className="view-heading component--document-title";
  wrapper.dataset.component="Document Title";
  const heading=document.createElement("h1");
  heading.textContent=String(viewName ?? "");
  wrapper.append(heading);
  return wrapper;
}
