import ManagementPanel from "../components/Management-Panel.jsx";
export default function Service() {
  return <ManagementPanel title="Services" description="Create and manage service profiles and connect related products, technicians, workshops, and media." storageKey="services" fields={[
    {name:"name",label:"Service Name",required:true},{name:"slug",label:"URL Slug"},{name:"description",label:"Description",type:"textarea"},
    {name:"products",label:"Related Products",type:"references",sourceKey:"products"},{name:"technicians",label:"Related Technicians",type:"references",sourceKey:"technicians"},{name:"workshops",label:"Related Workshops",type:"references",sourceKey:"workshops"},{name:"images",label:"Image Gallery",type:"references",sourceKey:"images"},{name:"videos",label:"Video Gallery",type:"references",sourceKey:"videos"},{name:"icons",label:"Icon Gallery",type:"references",sourceKey:"icons"},{name:"region",label:"Region",type:"select",options:["Global","Bangladesh","Saudi Arabia"]}, {name:"visibility",label:"Publication",type:"select",options:["Draft","Public"]},{name:"language",label:"Language",type:"select",options:["English","Bengali","Arabic"]}
  ]} />;
}