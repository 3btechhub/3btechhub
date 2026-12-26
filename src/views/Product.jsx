import ManagementPanel from "../components/Management-Panel.jsx";
import productCatalog from "../data/products.js";

const initialProducts = productCatalog.map((product, index) => ({
  ...product,
  id: `static-product-${index}`,
  visibility: "Public",
  region: "Global",
  language: "English",
}));

export default function Product() {
  return <ManagementPanel
    title="Products"
    description="Manage product profiles and assign a unique custom SVG icon to each product. Existing category icons remain as automatic fallbacks."
    storageKey="products"
    initialRecords={initialProducts}
    fields={[
      {name:"name",label:"Product Name",required:true},
      {name:"sku",label:"SKU"},
      {name:"category",label:"Category"},
      {name:"description",label:"Description",type:"textarea"},
      {name:"icon",label:"Custom Product SVG Icon",type:"file",accept:"image/svg+xml",maxSize:1000000},
      {name:"services",label:"Related Services",type:"references",sourceKey:"services"},
      {name:"technicians",label:"Related Technicians",type:"references",sourceKey:"technicians"},
      {name:"workshops",label:"Related Workshops",type:"references",sourceKey:"workshops"},
      {name:"images",label:"Image Gallery",type:"references",sourceKey:"images"},
      {name:"videos",label:"Video Gallery",type:"references",sourceKey:"videos"},
      {name:"files",label:"Related Files",type:"references",sourceKey:"files"},
      {name:"region",label:"Region",type:"dynamic-select",sourceKey:"regions",defaultValue:"Global"},
      {name:"language",label:"Language",type:"dynamic-select",sourceKey:"languages",defaultValue:"English"},
      {name:"visibility",label:"Publication",type:"select",options:["Draft","Public"]}
    ]}
  />;
}
