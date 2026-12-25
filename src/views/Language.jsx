import ManagementPanel from "../components/Management-Panel.jsx";
const languages=[{id:"english",name:"English",code:"en",description:"Permanent system language."},{id:"bengali",name:"Bengali",code:"bn",description:"Bengali language."},{id:"arabic",name:"Arabic",code:"ar",description:"Arabic language."}];
export default function Language() {
  return <ManagementPanel title="Languages" description="Manage application languages. English is permanent and cannot be deleted; default language selection is separate from deletion." storageKey="languages" initialRecords={languages} immutableNames={["English"]} fields={[
    {name:"name",label:"Language Name",required:true},{name:"code",label:"Language Code",required:true},{name:"description",label:"Description",type:"textarea"}
  ]} />;
}