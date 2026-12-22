export function renderBrandLogoDisplay(uploadedLogoUrl = null) {
  const safeLogoUrl = typeof uploadedLogoUrl === "string" && uploadedLogoUrl.trim()
    ? uploadedLogoUrl.trim()
    : null;

  if (safeLogoUrl) {
    return `<span class="brand-mark brand-mark--uploaded" aria-label="3B TECH HUB"><img class="brand-uploaded-logo" src="${safeLogoUrl.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}" alt="3B TECH HUB logo"></span>`;
  }

  const marks = [
    { value: "3", label: "3", type: "Number" },
    { value: "B", label: "B", type: "Text" },
    { value: "3B", label: "3B", type: "Text" }
  ];
  const initialIndex = Math.floor(Math.random() * marks.length);

  return `<button class="brand-mark brand-mark--cycling" type="button" data-route="#/" aria-label="3B TECH HUB"><span class="brand-mark-letter" data-mark="3" data-mark-type="Number" ${initialIndex === 0 ? 'data-active="true"' : "hidden"}>${marks[0].label}</span><span class="brand-mark-letter" data-mark="B" data-mark-type="Text" ${initialIndex === 1 ? 'data-active="true"' : "hidden"}>${marks[1].label}</span><span class="brand-mark-letter" data-mark="3B" data-mark-type="Text" ${initialIndex === 2 ? 'data-active="true"' : "hidden"}>${marks[2].label}</span></button>`;
}
