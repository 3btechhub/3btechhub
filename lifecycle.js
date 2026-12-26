/* Application composition and startup lifecycle. */
import { views, pages, STATIC, collection } from "./data.js";
import { icon, routeIcon } from "./icons.js";
import { $, esc, get, set, go } from "./utils.js";
import { createApi } from "./api.js";
import { createRecordRepository } from "./records.js";
import { createHeaderModule } from "./header.js";
import { createPageCards } from "./page-cards.js";
import { createRecordCards } from "./record-cards.js";
import { createNavigationModule } from "./navigation.js";
import { createFeedbackModule } from "./feedback.js";
import { createThemeManager } from "./theme.js";
import { createAuthManager } from "./auth.js";
import { renderDocumentTitle } from "./document-title.js";
import { createPageModule } from "./pages.js";
import { createShellModule } from "./shell.js";
import { createRenderer } from "./renderer.js";
import { registerAppEvents } from "./events.js";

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
// Mount the application shell immediately; network checks must never block the UI.
  theme.applyColor(get("color-settings",{mode:"system"}).mode);
  document.documentElement.dataset.theme=get("active-theme","Classic").toLowerCase();
  $("#app").innerHTML=shell();
  header.renderHeader();
  enableFooterScroll();

  const withTimeout=(promise,ms=10000)=>Promise.race([
    promise,
    new Promise((_,reject)=>setTimeout(()=>reject(new Error("Startup request timed out")),ms))
  ]);

  (async function init(){
    try {
      if(state.session?.refresh_token&&!state.session.expires_at&&state.session.expires_in)
        state.session.expires_at=Math.floor(Date.now()/1000)+state.session.expires_in;

      if(state.session?.refresh_token&&state.session.expires_at&&state.session.expires_at*1000<Date.now()+60000) {
        await withTimeout(auth.refreshAuthSession());
      }

      if(state.session?.access_token) {
        try {
          const response=await withTimeout(fetch(BASE+"/auth/v1/user",{headers:{apikey:KEY,Authorization:"Bearer "+state.session.access_token}}));
          if(!response.ok) throw new Error("Session validation failed");
          state.user=await response.json();
          await withTimeout(auth.roleLoad());
          await withTimeout(auth.loadUserPreferences());
        } catch(error) {
          // Keep the shell usable when authentication services are temporarily unavailable.
          if(error.message==="Session validation failed") {
            state.session=null; state.user=null; set("session",null);
          }
        }
      }

      await withTimeout(loadRemoteSettings());
    } catch(error) {
      console.error("Application startup:",error);
    } finally {
      header.renderHeader();
      enableFooterScroll();
      header.startHeaderRotation();
      await render();
      matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change",()=>{
        if(get("color-settings",{mode:"system"}).mode==="system") theme.applyColor("system");
      });
      setInterval(()=>{
        if(state.session?.expires_at&&state.session.expires_at*1000<Date.now()+90000)
          auth.refreshAuthSession().catch(error=>console.warn("Session refresh failed:",error));
      },30000);
    }
  })();
}
