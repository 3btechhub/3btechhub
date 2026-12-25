import ManagementPanel from "../components/Management-Panel.jsx";
export default function Workshop() {
  return <ManagementPanel title="Workshops" description="Create workshop profiles and associate services, products, technicians, and media." storageKey="workshops" fields={[
    {name:"name",label:"Workshop Name",required:true},{name:"location",label:"Location"},{name:"description",label:"Workshop Details",type:"textarea"},
    {name:"services",label:"Related Services",type:"references",sourceKey:"services"},{name:"products",label:"Related Products",type:"references",sourceKey:"products"},{name:"technicians",label:"Related Technicians",type:"references",sourceKey:"technicians"},{name:"images",label:"Image Gallery",type:"references",sourceKey:"images"},{name:"videos",label:"Video Gallery",type:"references",sourceKey:"videos"},{name:"icons",label:"Icon Gallery",type:"references",sourceKey:"icons"}, {name:"files",label:"Related Files",type:"references",sourceKey:"files"},{name:"region",label:"Region",type:"dynamic-select",sourceKey:"regions",defaultValue:"Global"}, {name:"visibility",label:"Publication",type:"select",options:["Draft","Public"]}
  ]} />;
}