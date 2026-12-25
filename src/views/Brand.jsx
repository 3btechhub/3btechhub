import ManagementPanel from "../components/Management-Panel.jsx";
export default function Brand() {
  return <ManagementPanel title="Brand" description="Manage the brand logo, brand title, and favicon assets." storageKey="brand-settings" fields={[
    {name:"name",label:"Brand Item",required:true},{name:"value",label:"Brand Title or Asset Name"},{name:"file",label:"Upload Logo or Favicon",type:"file",accept:"image/*"},{name:"media",label:"Select Existing Image Assets",type:"references",sourceKey:"images"},{name:"type",label:"Asset Type",type:"select",options:["Logo","Brand Title","Favicon"]},{name:"status",label:"Status",type:"select",options:["Active","Draft"]}
  ]} />;
}