import ManagementPanel from "../components/Management-Panel.jsx";
export default function Activity() {
  return <ManagementPanel title="Activity" description="Review recorded activity entries and maintain monthly report records. Automatic event collection and scheduled reporting require server-side event logging." storageKey="activity-records" fields={[
    {name:"name",label:"Activity Summary",required:true},{name:"user",label:"User Email or ID"},{name:"action",label:"Action"},{name:"route",label:"Page or View"},{name:"occurredAt",label:"Date and Time",type:"datetime-local"},{name:"reportMonth",label:"Report Month"}
  ]} />;
}