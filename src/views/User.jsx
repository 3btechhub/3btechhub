import ManagementPanel from "../components/Management-Panel.jsx";
export default function User() {
  return <ManagementPanel title="Users" description="Maintain user administration records and assign an application role. Creating authentication accounts and changing live Supabase roles require a protected server-side workflow." storageKey="admin-users" fields={[
    {name:"name",label:"User Name",required:true},{name:"email",label:"Email",type:"email",required:true},{name:"role",label:"Role",type:"select",options:["Owner","Admin","Member","Visitor"],required:true},{name:"status",label:"Account Status",type:"select",options:["Invited","Active","Suspended"]}
  ]} />;
}