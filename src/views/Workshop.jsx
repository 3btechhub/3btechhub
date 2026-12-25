import ManagementPanel from "../components/Management-Panel.jsx";
export default function Workshop() {
  return <ManagementPanel title="Workshops" description="Create workshop profiles and associate services, products, technicians, and media." storageKey="workshops" fields={[
    {name:"name",label:"Workshop Name",required:true},{name:"location",label:"Location"},{name:"description",label:"Workshop Details",type:"textarea"},
    {name:"services",label:"Related Service IDs"},{name:"products",label:"Related Product IDs"},{name:"technicians",label:"Related Technician IDs"},{name:"media",label:"Media Gallery IDs"},{name:"region",label:"Region",type:"select",options:["Global","Bangladesh","Saudi Arabia"]}, {name:"visibility",label:"Publication",type:"select",options:["Draft","Public"]}
  ]} />;
}