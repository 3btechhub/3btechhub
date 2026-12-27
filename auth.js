/* Authentication session, role lookup, and user preference services. */
export function createAuthManager({ api, BASE, KEY, getSession, setSession, getUser, setUser, setRole, get, set }) {
async function loadUserPreferences(){if(!getUser())return;try{const a=await api("/rest/v1/user_preferences?select=region,language&user_id=eq."+encodeURIComponent(getUser().id));if(a?.[0]){if(a[0].region)set("active-region",a[0].region);if(a[0].language)set("active-language",a[0].language)}}catch(e){}}
async function refreshAuthSession(){if(!getSession()?.refresh_token)return;try{const r=await fetch(BASE+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:getSession().refresh_token})});const data=await r.json();if(r.ok&&data.access_token){data.expires_at=data.expires_at||Math.floor(Date.now()/1000)+(data.expires_in||3600);setSession(data);setUser(data.user||getUser());set("session",data);await roleLoad()}}catch(e){}}
async function roleLoad(){setRole("Visitor");if(getUser())try{const a=await api("/rest/v1/user_roles?select=role&user_id=eq."+getUser().id);setRole(a[0]?.role||"Visitor")}catch(e){}}
return { loadUserPreferences, refreshAuthSession, roleLoad };
}
