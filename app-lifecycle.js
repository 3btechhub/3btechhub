/* Application composition and startup lifecycle. */
import { views, pages, STATIC, collection } from "./app-data.js";
import { icon, routeIcon } from "./app-icons.js";
import { $, esc, get, set, go } from "./app-utils.js";
import { createApi } from "./app-api.js";
import { createRecordRepository } from "./app-records.js";
import { createHeaderModule } from "./app-header.js";
import { createPageCards } from "./app-page-cards.js";
import { createRecordCards } from "./app-record-cards.js";
import { createNavigationModule } from "./app-navigation.js";
import { createFeedbackModule } from "./app-feedback.js";
import { createThemeManager } from "./app-theme.js";
import { createAuthManager } from "./app-auth.js";
import { renderDocumentTitle } from "./document-title.js";
import { createPageModule } from "./app-pages.js";
import { createShellModule } from "./app-shell.js";
import { createRenderer } from "./app-renderer.js";
import { registerAppEvents } from "./app-events.js";

export function startApplication() {
  const BASE="https://sburxeuxkrilbfppxylm.supabase.co", KEY="sb_publishable_lqGGahZ0ST267jqsI3Zelg_477szacT";
  const state={session:get("session",null),user:null,role:"Visitor",panel:"",navOpen:false};
  state.user=state.session&&state.session.user||null;
  const api=createApi({BASE,KEY,getSession:()=>state.session});
  const records=createRecordRepository({get,set,api,STATIC});
  const feedback=createFeedbackModule({$,get,set,api,getUser:()=>state.user});
  const theme=createThemeManager({get,set});
  const auth=createAuthManager({api,BASE,KEY,getSession:()=>state.session,setSession:value=>{state.session=value},getUser:()=>state.user,setUser:value=>{state.user=value},setRole:value=>{state.role=value},get,set});
  const cards=createPageCards({esc,icon,routeIcon});
  const rowCards=createRecordCards({esc,icon});
  let renderer;
  const header=createHeaderModule({$,esc,get,api,getUser:()=>state.user,renderDocumentTitle,resolve:()=>renderer.resolve()});
  const navigation=createNavigationModule({$,get,api,esc,icon,routeIcon,pages,views,getRole:()=>state.role,getUser:()=>state.user,getPanel:()=>state.panel,getNavOpen:()=>state.navOpen});
  const pageModule=createPageModule({$,esc,get,set,api,records,collection,STATIC,cards,rowCards,state});
  const shellModule=createShellModule({$,icon,state});
  renderer=createRenderer({views,$,api,go,feedback,esc,state,navigation,header,theme,get,set,shell:shellModule.shell,enableFooterScroll:shellModule.enableFooterScroll,page:pageModule.page});
  registerAppEvents({$,esc,get,set,go,api,header,records,collection,theme,auth,feedback,navigation,BASE,KEY,state,render:renderer.render,refreshShell:renderer.refreshShell});
  const { shell, enableFooterScroll } = shellModule;
  const { render, loadRemoteSettings } = renderer;
(async function init(){ theme.applyColor(get("color-settings",{mode:"system"}).mode);document.documentElement.dataset.theme=get("active-theme","Classic").toLowerCase();if(state.session?.refresh_token&&!state.session.expires_at&&state.session.expires_in)state.session.expires_at=Math.floor(Date.now()/1000)+state.session.expires_in;if(state.session?.refresh_token&&state.session.expires_at&&state.session.expires_at*1000<Date.now()+60000)await auth.refreshAuthSession();if(state.session?.access_token){try{const r=await fetch(BASE+"/auth/v1/user",{headers:{apikey:KEY,Authorization:"Bearer "+state.session.access_token}});if(!r.ok)throw Error();state.user=await r.json();await auth.roleLoad();await auth.loadUserPreferences()}catch(e){state.session=null;state.user=null;set("session",null)}}await loadRemoteSettings();$("#app").innerHTML=shell();header.renderHeader();enableFooterScroll();header.startHeaderRotation();await render();matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change",()=>{if(get("color-settings",{mode:"system"}).mode==="system")theme.applyColor("system")});setInterval(()=>{if(state.session?.expires_at&&state.session.expires_at*1000<Date.now()+90000)auth.refreshAuthSession()},30000)})();
}
