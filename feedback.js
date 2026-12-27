/* Activity tracking and transient toast feedback. */
export function createFeedbackModule({ $, get, set, api, getUser }) {
function recordActivity(action,route){try{const list=get("activity-records",[]);list.unshift({id:crypto.randomUUID?.()||String(Date.now()),name:action,user:getUser()?.email||"Visitor",action,route,occurredAt:new Date().toISOString(),reportMonth:new Date().toISOString().slice(0,7)});set("activity-records",list.slice(0,1000));window.dispatchEvent(new Event("3btechhub:management-change"));if(getUser())api("/rest/v1/activity_events",{method:"POST",body:{user_id:getUser().id,user_email:getUser().email,action,route},prefer:"return=minimal"}).catch(()=>{})}catch(e){}}
function showToast(message,type="info"){const root=$("#toast-root");if(!root)return;const node=document.createElement("div");node.className="toast-message "+type;node.textContent=message;root.appendChild(node);setTimeout(()=>node.remove(),3800)}
return { recordActivity, showToast };
}
