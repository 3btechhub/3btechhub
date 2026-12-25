import { useEffect, useState } from "react";
import ManagementPanel from "../components/Management-Panel.jsx";
import { supabase } from "../auth/Database.js";
const KEY="3btechhub:manager:activity-records";
function read(){try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch{return[]}}
export default function Activity(){
 const [records,setRecords]=useState(read),[remoteEvents,setRemoteEvents]=useState([]),[reports,setReports]=useState([]),[reportStatus,setReportStatus]=useState("");
 useEffect(()=>{let active=true;const refresh=()=>setRecords(read());Promise.all([
  supabase.from("activity_events").select("id,user_id,user_email,action,route,created_at").order("created_at",{ascending:false}).limit(500),
  supabase.from("app_records").select("record_id,data").eq("collection","activity-reports").order("created_at",{ascending:false})
 ]).then(([eventsResult,reportsResult])=>{if(!active)return;if(!eventsResult.error)setRemoteEvents(eventsResult.data||[]);if(!reportsResult.error)setReports((reportsResult.data||[]).map(row=>({...row.data,id:row.record_id}))) });window.addEventListener("3btechhub:management-change",refresh);window.addEventListener("storage",refresh);return()=>{active=false;window.removeEventListener("3btechhub:management-change",refresh);window.removeEventListener("storage",refresh)}},[]);
 const month=new Date().toISOString().slice(0,7);
 const monthly=remoteEvents.length?remoteEvents.filter(item=>item.created_at?.slice(0,7)===month):records.filter(item=>(item.reportMonth||item.occurredAt?.slice(0,7))===month);
 async function generate(){const summary={id:`report-${month}`,name:`Monthly Activity Report — ${month}`,user:"System",action:"Monthly report generated",route:"All views",occurredAt:new Date().toISOString(),reportMonth:month,description:`${monthly.length} recorded activity entries for ${month}.`,activityCount:monthly.length};const {error}=await supabase.from("app_records").upsert({collection:"activity-reports",record_id:summary.id,data:summary},{onConflict:"collection,record_id"});if(error){setReportStatus("Unable to save the monthly report. Check your role permissions.");return}setReports(current=>[summary,...current.filter(item=>item.id!==summary.id)]);setReportStatus("Monthly report saved to the shared database.")}
 return <><section style={{padding:24}}><h1>Activity Overview</h1><p>Current month: {month}</p><p>Recorded visits and actions: <strong>{monthly.length}</strong></p><button type="button" onClick={generate}>Generate Monthly Report</button><p role="status">{reportStatus}</p>{reports.length>0&&<section><h2>Saved Monthly Reports</h2><ul>{reports.map(report=><li key={report.id}>{report.name}: {report.activityCount} recorded events</li>)}</ul></section>}{remoteEvents.length>0&&<ul>{remoteEvents.slice(0,20).map(item=><li key={item.id}>{item.user_email || item.user_id} · {item.action} · {item.route} · {new Date(item.created_at).toLocaleString()}</li>)}</ul>}</section><ManagementPanel title="Activity Records" description="Route visits are recorded automatically in this browser. Add additional activity records or review generated monthly summaries." storageKey="activity-records" fields={[
 {name:"name",label:"Activity Summary",required:true},{name:"user",label:"User Email or ID"},{name:"action",label:"Action"},{name:"route",label:"Page or View"},{name:"occurredAt",label:"Date and Time",type:"datetime-local"},{name:"reportMonth",label:"Report Month"},{name:"description",label:"Details",type:"textarea"}
 ]}/></>;
}
