import { useEffect, useState } from "react";
import ManagementPanel from "../components/Management-Panel.jsx";
const KEY="3btechhub:manager:activity-records";
function read(){try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch{return[]}}
export default function Activity(){
 const [records,setRecords]=useState(read);
 useEffect(()=>{const refresh=()=>setRecords(read());window.addEventListener("3btechhub:management-change",refresh);window.addEventListener("storage",refresh);return()=>{window.removeEventListener("3btechhub:management-change",refresh);window.removeEventListener("storage",refresh)}},[]);
 const month=new Date().toISOString().slice(0,7);
 const monthly=records.filter(item=>(item.reportMonth||item.occurredAt?.slice(0,7))===month);
 function generate(){const summary={id:`report-${month}`,name:`Monthly Activity Report — ${month}`,user:"System",action:"Monthly report generated",route:"All views",occurredAt:new Date().toISOString(),reportMonth:month,description:`${monthly.length} recorded activity entries for ${month}.`};const next=[summary,...records];localStorage.setItem(KEY,JSON.stringify(next));setRecords(next);window.dispatchEvent(new Event("3btechhub:management-change"))}
 return <><section style={{padding:24}}><h1>Activity Overview</h1><p>Current month: {month}</p><p>Recorded visits and actions: <strong>{monthly.length}</strong></p><button type="button" onClick={generate}>Generate Monthly Report</button></section><ManagementPanel title="Activity Records" description="Route visits are recorded automatically in this browser. Add additional activity records or review generated monthly summaries." storageKey="activity-records" fields={[
 {name:"name",label:"Activity Summary",required:true},{name:"user",label:"User Email or ID"},{name:"action",label:"Action"},{name:"route",label:"Page or View"},{name:"occurredAt",label:"Date and Time",type:"datetime-local"},{name:"reportMonth",label:"Report Month"},{name:"description",label:"Details",type:"textarea"}
 ]}/></>;
}
