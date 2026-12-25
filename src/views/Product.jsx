import ManagementPanel from "../components/Management-Panel.jsx";
export default function Product() {
  return <ManagementPanel title="Products" description="Create product profiles and connect related services, technicians, workshops, and media." storageKey="products" fields={[
    {name:"name",label:"Product Name",required:true},{name:"sku",label:"SKU"},{name:"description",label:"Description",type:"textarea"},
    {name:"services",label:"Related Service IDs"},{name:"technicians",label:"Related Technician IDs"},{name:"workshops",label:"Related Workshop IDs"},{name:"media",label:"Media Gallery IDs"},{name:"region",label:"Region",type:"select",options:["Global","Bangladesh","Saudi Arabia"]}, {name:"visibility",label:"Publication",type:"select",options:["Draft","Public"]}
  ]} />;
}