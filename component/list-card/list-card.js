// List Card Component: presents configured records without prescribing their field structure.
export function createListCard(configuration = {}) {
  const config = configuration || {};
  const list = document.createElement(config.element || "div");
  list.className = ["component--list-card", config.className || ""].filter(Boolean).join(" ");
  (Array.isArray(config.items) ? config.items : []).forEach(item => {
    const record = typeof item === "string" ? {title:item} : (item || {});
    const card = document.createElement("article");
    card.className = "list-card__item";
    if (record.title) {
      const title = document.createElement("h3");
      title.className = "list-card__title";
      title.textContent = String(record.title);
      card.append(title);
    }
    if (record.content !== undefined && record.content !== null && record.content !== "") {
      const content = document.createElement("p");
      content.className = "list-card__content";
      content.textContent = String(record.content);
      card.append(content);
    }
    (record.fields || []).forEach(field => {
      if (!field || field.value === undefined || field.value === null || field.value === "") return;
      const row = document.createElement("p");
      row.className = "list-card__field";
      if (field.label) {
        const label = document.createElement("strong");
        label.textContent = String(field.label) + ": ";
        row.append(label);
      }
      row.append(document.createTextNode(Array.isArray(field.value) ? field.value.join(", ") : String(field.value)));
      card.append(row);
    });
    if (record.footer instanceof Node) {
      const footer = document.createElement("footer");
      footer.className = "list-card__footer";
      footer.append(record.footer);
      card.append(footer);
    }
    list.append(card);
  });
  return list;
}
