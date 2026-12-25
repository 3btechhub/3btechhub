import ManagementPanel from "../components/Management-Panel.jsx";
export default function Notification() {
  return <ManagementPanel title="Notifications" description="Compose notification records and define role and region audiences. This interface records campaigns locally; live delivery requires a server-side notification service." storageKey="notifications" fields={[
    {name:"name",label:"Notification Title",required:true},{name:"message",label:"Message",type:"textarea",required:true},{name:"roles",label:"Target Roles (comma-separated)",placeholder:"Owner, Admin, Member"},{name:"regions",label:"Target Regions (comma-separated)",placeholder:"Global, Saudi Arabia"},{name:"status",label:"Campaign Status",type:"select",options:["Draft","Test","Ready to Send"]},{name:"createdBy",label:"Created By"}
  ]} />;
}