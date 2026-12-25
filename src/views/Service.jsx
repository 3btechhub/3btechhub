import ManagementPanel from "../components/Management-Panel.jsx";
export default function Service() {
  return <ManagementPanel title="Services" description="Create and manage service profiles and connect related products, technicians, workshops, and media." storageKey="services" fields={[
    {name:"name",label:"Service Name",required:true},{name:"slug",label:"URL Slug"},{name:"description",label:"Description",type:"textarea"},
    {name:"products",label:"Related Product IDs"},{name:"technicians",label:"Related Technician IDs"},{name:"workshops",label:"Related Workshop IDs"},{name:"media",label:"Media Gallery IDs"},{name:"region",label:"Region",type:"select",options:["Global","Bangladesh","Saudi Arabia"]}, {name:"visibility",label:"Publication",type:"select",options:["Draft","Public"]},{name:"language",label:"Language",type:"select",options:["English","Bengali","Arabic"]}
  ]} />;
}