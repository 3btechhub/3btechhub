/**
 * Reusable presentation rules for Home Page content views.
 * List and Detail are presentation configurations, not application Views.
 */
export const CONTENT_CONFIGURATIONS = {
  list: {
    id: "list",
    name: "List",
    purpose: "Browse published items. Select an item to open its details.",
    fields: ["name", "description"],
  },
  detail: {
    id: "detail",
    name: "Detail",
    purpose: "Present the selected record with its available fields and media.",
    fields: ["name", "description", "recordFields", "media"],
  },
};

export const HOME_CONTENT_VIEWS = {
  service: {
    id: "service", name: "Service", collection: "services",
    detailFields: ["name", "slug", "description", "products", "technicians", "workshops"],
  },
  product: {
    id: "product", name: "Product", collection: "products",
    detailFields: ["name", "category", "sku", "description", "services", "technicians", "workshops"],
  },
  technician: {
    id: "technician", name: "Technician", collection: "technicians",
    detailFields: ["name", "specialty", "skills", "workshop", "description", "services", "products", "workshops"],
  },
  workshop: {
    id: "workshop", name: "Workshop", collection: "workshops",
    detailFields: ["name", "location", "technician", "skills", "description", "mapLink", "services", "products", "technicians"],
  },
  gallery: {
    id: "gallery", name: "Gallery", collections: ["images", "videos", "icons", "files"],
    detailFields: ["name", "description", "alt", "tags"],
  },
};
