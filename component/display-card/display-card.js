// Display Card Component: the caller supplies the information and presentation fields.
export function createDisplayCard(configuration = {}) {
  const config = configuration || {};
  const card = document.createElement(config.element || "article");
  card.className = ["component--display-card", config.className || ""].filter(Boolean).join(" ");
  if (config.title) {
    const heading = document.createElement(config.headingLevel || "h3");
    heading.className = "display-card__title";
    heading.textContent = String(config.title);
    card.append(heading);
  }
  if (config.content !== undefined && config.content !== null && config.content !== "") {
    const content = document.createElement("div");
    content.className = "display-card__content";
    if (config.content instanceof Node) content.append(config.content);
    else content.textContent = String(config.content);
    card.append(content);
  }
  (config.fields || []).forEach(field => {
    if (!field || field.value === undefined || field.value === null || field.value === "") return;
    const row = document.createElement("p");
    row.className = "display-card__field";
    if (field.label) {
      const label = document.createElement("strong");
      label.className = "display-card__label";
      label.textContent = String(field.label) + ": ";
      row.append(label);
    }
    row.append(document.createTextNode(Array.isArray(field.value) ? field.value.join(", ") : String(field.value)));
    card.append(row);
  });
  if (config.footer) {
    const footer = document.createElement("footer");
    footer.className = "display-card__footer";
    if (config.footer instanceof Node) footer.append(config.footer);
    else footer.textContent = String(config.footer);
    card.append(footer);
  }
  return card;
}
