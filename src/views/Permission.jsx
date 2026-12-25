import ManagementPanel from "../components/Management-Panel.jsx";
export default function Permission() {
  return <ManagementPanel title="Permissions" description="Define permission records and describe which operations each permission allows. Enforcing custom permissions requires connecting these records to route and server authorization." storageKey="permissions" fields={[
    {name:"name",label:"Permission Name",required:true},{name:"key",label:"Permission Key",required:true},{name:"description",label:"Description",type:"textarea"},{name:"scope",label:"Scope",type:"select",options:["Page","View","Content","Media","User","System"]}
  ]} />;
}