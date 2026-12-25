import ManagementPanel from "../components/Management-Panel.jsx";
export default function Permission() {
  return <ManagementPanel title="Permissions" description="Define permission keys, the actions they allow, and the roles that receive them. Server-side enforcement must be connected before these records can grant access." storageKey="permissions" fields={[
    {name:"name",label:"Permission Name",required:true},{name:"key",label:"Permission Key",required:true},{name:"description",label:"Description",type:"textarea"},{name:"scope",label:"Scope",type:"select",options:["Page","View","Content","Media","User","System"]},{name:"actions",label:"Allowed Actions (comma-separated)",placeholder:"view, create, edit, delete"},{name:"roles",label:"Assigned Roles (comma-separated)",placeholder:"Owner, Admin"}
  ]} />;
}
