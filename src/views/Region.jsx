import ManagementPanel from "../components/Management-Panel.jsx";
const regions=[{id:"global",name:"Global",code:"GLOBAL",description:"Worldwide content. Permanent system region."},{id:"bangladesh",name:"Bangladesh",code:"BD",description:"Content for Bangladesh."},{id:"saudi-arabia",name:"Saudi Arabia",code:"SA",description:"Content for Saudi Arabia."}];
export default function Region() {
  return <ManagementPanel title="Regions" description="Manage content regions. Global is permanent and cannot be deleted; the active region can be changed without deleting it." storageKey="regions" initialRecords={regions} immutableNames={["Global"]} fields={[
    {name:"name",label:"Region Name",required:true},{name:"code",label:"Region Code",required:true},{name:"description",label:"Description",type:"textarea"}
  ]} />;
}