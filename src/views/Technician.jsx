import ManagementPanel from "../components/Management-Panel.jsx";
export default function Technician() {
  return <ManagementPanel title="Technicians" description="Create technician profiles and associate services, products, workshops, and media." storageKey="technicians" fields={[
    {name:"name",label:"Technician Name",required:true},{name:"specialty",label:"Specialty"},{name:"description",label:"Profile Details",type:"textarea"},
    {name:"services",label:"Related Services",type:"references",sourceKey:"services"},{name:"products",label:"Related Products",type:"references",sourceKey:"products"},{name:"workshops",label:"Related Workshops",type:"references",sourceKey:"workshops"},{name:"images",label:"Image Gallery",type:"references",sourceKey:"images"},{name:"videos",label:"Video Gallery",type:"references",sourceKey:"videos"},{name:"icons",label:"Icon Gallery",type:"references",sourceKey:"icons"}, {name:"files",label:"Related Files",type:"references",sourceKey:"files"},{name:"region",label:"Region",type:"dynamic-select",sourceKey:"regions",defaultValue:"Global"}, {name:"visibility",label:"Publication",type:"select",options:["Draft","Public"]}
  ]} />;
}