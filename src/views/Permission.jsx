import ManagementPanel from "../components/Management-Panel.jsx";
export default function Permission() {
  return <ManagementPanel title="Permissions" description="Define role-based access. Use view:/route-path for opening a View, or manage:collection for create, edit, delete, and view operations on a data collection." storageKey="permissions" fields={[
    {name:"name",label:"Permission Name",required:true},{name:"key",label:"Permission Key",required:true,placeholder:"view:/content/service or manage:services"},{name:"description",label:"Description",type:"textarea"},{name:"scope",label:"Scope",type:"select",options:["Page","View","Content","Media","User","System"]},{name:"actions",label:"Allowed Actions (comma-separated)",placeholder:"view, create, edit, delete"},{name:"roles",label:"Assigned Roles (comma-separated)",placeholder:"Owner, Admin"}
  ]} />;
}
