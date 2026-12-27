import { createArchitecture } from "./registry.js";

const valid = createArchitecture({
  shells: [{ id: "shell:main", name: "Main Shell" }],
  pages: [{ id: "page:home", name: "Home" }],
  views: [
    { id: "view:overview", name: "Overview", parentPageId: "page:home", order: 1 },
    { id: "view:details", name: "Details", parentPageId: "page:home", order: 2 }
  ],
  components: [{ id: "component:sample", name: "Sample Component" }],
  areas: [{ id: "area:body", name: "Body" }],
  icons: [{ id: "icon:home", name: "Home Icon" }],
  headerSlots: [{ id: "header:slot-a", name: "Header Slot A", contentRef: "component:sample" }],
  footerSlots: [{ id: "footer:slot-a", name: "Footer Slot A", contentRef: "view:details" }]
});
if (!valid.valid) throw new Error(valid.errors.join("\n"));
if (valid.defaultView("page:home")?.id !== "view:overview") throw new Error("Order 1 must be the default View");

const invalid = createArchitecture({ pages: [{ id: "page:empty", name: "Empty" }] });
if (invalid.valid || !invalid.errors.some(error => error.includes("at least one View"))) {
  throw new Error("A Page without a View must fail validation");
}
console.log("Architecture validation passed.");
