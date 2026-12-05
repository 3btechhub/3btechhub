import React,{useEffect,useRef,useState} from "react";
import {Link,NavLink,useLocation,useNavigate} from "react-router-dom";
import {useAuth} from "../../services/authentication.js";
import {usePermissions} from "../../services/permissions.js";
import {useLanguage} from "../../services/language.js";
import {useRegion} from "../../services/region.js";
import {useTheme} from "../../themes/theme-provider.jsx";
import {supabase} from "../../database/client.js";
import {Icon} from "../../elements/icon/index.jsx";

export function Navigation(){
 const{user,role,signOut}=useAuth(),{can,loading}=usePermissions(),location=useLocation(),{t,language,setLanguage,availableLanguages}=useLanguage();
 const navigate=useNavigate();
 const region=useRegion(),theme=useTheme();
 const[open,setOpen]=useState(false),[regions,setRegions]=useState([]),menuRef=useRef(null);
 const showDashboard=Boolean(user)&&["Owner","Admin"].includes(role)&&!loading&&can("dashboard","View");
 useEffect(()=>{setOpen(false);},[location.pathname,location.search]);
 useEffect(()=>{let active=true;if(!supabase)return()=>{active=false;};supabase.from("Region").select("name,slug").order("name").then(({data})=>{if(active)setRegions(data||[]);});return()=>{active=false;};},[]);
 useEffect(()=>{if(!open)return;const closeOutside=e=>{if(menuRef.current&&!menuRef.current.contains(e.target))setOpen(false);};const closeEscape=e=>{if(e.key==="Escape")setOpen(false);};document.addEventListener("pointerdown",closeOutside);document.addEventListener("keydown",closeEscape);return()=>{document.removeEventListener("pointerdown",closeOutside);document.removeEventListener("keydown",closeEscape);};},[open]);
 return <div className="floating-navigation" ref={menuRef}>
  {open&&<nav className="floating-navigation-panel" aria-label="Main navigation">
   <NavLink to="/" end><span>{t("Home")}</span><Icon name="nav-home"/></NavLink>
   {user&&role!=="Visitor"&&<NavLink to="/profile"><span>{t("Profile")}</span><Icon name="nav-account"/></NavLink>}
   {showDashboard&&<NavLink to="/dashboard"><span>{t("Dashboard")}</span><Icon name="nav-dashboard-alt"/></NavLink>}
   {user&&<button className="button button-small button-quiet" type="button" onClick={async()=>{await signOut();navigate("/login");}}><span>{t("Logout")}</span><Icon name="log-out"/></button>}
   <div className="navigation-preferences" aria-label="Preferences">
    <label><span>{t("Region")}</span><select className="input input-medium" aria-label={t("Region")} value={region.slug} onChange={event=>{const selected=regions.find(item=>item.slug===event.target.value);if(selected)region.setRegion({region:selected.name,slug:selected.slug});}} disabled={!regions.length}>{regions.map(item=><option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>
    <label><span>{t("Language")}</span><select className="input input-medium" aria-label={t("Language")} value={language} onChange={event=>setLanguage(event.target.value)}>{availableLanguages.map(code=><option key={code} value={code}>{code==="en"?"English":code==="bn"?"Bangla":"Arabic"}</option>)}</select></label>
    <button className="button button-small button-quiet" type="button" role="switch" aria-checked={theme.variant==="dark"} onClick={()=>theme.setVariant(theme.variant==="dark"?"light":"dark")}><Icon name={theme.variant==="dark"?"sun":"moon"}/><span>{t("Light / Dark")}</span></button>
   </div>
  </nav>}
  <button className="floating-navigation-toggle" type="button" aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} onClick={()=>setOpen(v=>!v)}><Icon name={open?"nav-close":"nav-open"} size={24}/></button>
 </div>;
}
