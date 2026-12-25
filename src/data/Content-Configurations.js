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
    id: "service", name: "Service", collection: "services", listPurpose: "Explore available services and select one to view its full information.",
    detailFields: ["name", "slug", "description", "products", "technicians", "workshops"],
  },
  product: {
    id: "product", name: "Product", collection: "products", listPurpose: "Browse the product catalog by category and open a product for its details.",
    detailFields: ["name", "category", "sku", "description", "services", "technicians", "workshops"],
  },
  technician: {
    id: "technician", name: "Technician", collection: "technicians", listPurpose: "Find technicians by name or skill and view their expertise and workshop.",
    detailFields: ["name", "specialty", "skills", "workshop", "description", "services", "products", "workshops"],
  },
  workshop: {
    id: "workshop", name: "Workshop", collection: "workshops", listPurpose: "Explore workshops, their services and technicians, and available location links.",
    detailFields: ["name", "location", "technician", "skills", "description", "mapLink", "services", "products", "technicians"],
  },
  gallery: {
    id: "gallery", name: "Gallery", collections: ["images", "videos", "icons", "files"], listPurpose: "Browse published photos, videos, icons, and files. Select an item to view it.",
    detailFields: ["name", "description", "alt", "tags"],
  },
};
