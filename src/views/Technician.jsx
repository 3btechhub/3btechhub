import ManagementPanel from "../components/Management-Panel.jsx";
export default function Technician() {
  return <ManagementPanel title="Technicians" description="Create technician profiles and associate services, products, workshops, and media." storageKey="technicians" fields={[
    {name:"name",label:"Technician Name",required:true},{name:"specialty",label:"Specialty"},{name:"description",label:"Profile Details",type:"textarea"},
    {name:"services",label:"Related Service IDs"},{name:"products",label:"Related Product IDs"},{name:"workshops",label:"Related Workshop IDs"},{name:"media",label:"Media Gallery IDs"},{name:"region",label:"Region",type:"select",options:["Global","Bangladesh","Saudi Arabia"]}, {name:"visibility",label:"Publication",type:"select",options:["Draft","Public"]}
  ]} />;
}