import ManagementPanel from "../components/Management-Panel.jsx";
export default function Icon() {
  return <ManagementPanel title="Icon Library" description="Manage reusable icon assets for references throughout the application." storageKey="icons" fields={[
    {name:"name",label:"Icon Name",required:true},{name:"file",label:"Icon File",type:"file",accept:"image/svg+xml,image/png,image/webp"},{name:"description",label:"Description",type:"textarea"},{name:"tags",label:"Tags"}
  ]} />;
}