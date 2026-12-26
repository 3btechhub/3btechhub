/**
 * DOM helpers used by the Vanilla JavaScript interface.
 * All user-facing UI text remains authored in English.
 */

export function element(tag, attributes = {}, children = []) {
  const node = document.createElement(tag);

  for (const [name, value] of Object.entries(attributes)) {
    if (name === "className") node.className = value;
    else if (name === "text") node.textContent = value;
    else if (name.startsWith("on") && typeof value === "function") {
      node.addEventListener(name.slice(2).toLowerCase(), value);
    } else if (value !== undefined && value !== null && value !== false) {
      node.setAttribute(name, value === true ? "" : String(value));
    }
  }

  for (const child of (Array.isArray(children) ? children : [children])) {
    if (child instanceof Node) node.append(child);
    else if (child !== undefined && child !== null) node.append(document.createTextNode(String(child)));
  }

  return node;
}

export function replaceContent(container, content) {
  if (!container) throw new Error("A valid mount element is required.");
  container.replaceChildren();
  if (content instanceof Node) container.append(content);
  else if (content !== undefined && content !== null) {
    container.append(document.createTextNode(String(content)));
  }
}

export function setBusy(container, busy) {
  if (!container) return;
  if (busy) container.setAttribute("aria-busy", "true");
  else container.removeAttribute("aria-busy");
}
