import ManagementPanel from "../components/Management-Panel.jsx";
const roles=[{id:"owner",name:"Owner",description:"Full application ownership."},{id:"admin",name:"Admin",description:"Application administration."},{id:"member",name:"Member",description:"Standard authenticated access."},{id:"visitor",name:"Visitor",description:"Public access."}];
export default function Role() {
  return <ManagementPanel title="Roles" description="Create and manage role definitions. Built-in roles are retained as initial role records." storageKey="roles" initialRecords={roles} fields={[
    {name:"name",label:"Role Name",required:true},{name:"description",label:"Description",type:"textarea"}
  ]} />;
}