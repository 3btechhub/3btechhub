import React,{useEffect,useRef,useState} from "react";
import {NavLink,useLocation} from "react-router-dom";
import {useAuth} from "../../services/authentication.js";
import {usePermissions} from "../../services/permissions.js";
import {useLanguage} from "../../services/language.js";
import {useRegion} from "../../services/region.js";
import {useTheme} from "../../themes/theme-provider.jsx";
import {supabase} from "../../database/client.js";
import {Icon} from "../../elements/icon/index.jsx";

export function Navigation(){
 const{user,role}=useAuth(),{can,loading}=usePermissions(),location=useLocation(),{t}=useLanguage();
 const region=useRegion(),theme=useTheme();
 const[open,setOpen]=useState(false),[regions,setRegions]=useState([]),menuRef=useRef(null);
 const showDashboard=Boolean(user)&&["Owner","Admin"].includes(role)&&!loading&&can("dashboard","View");
 useEffect(()=>{setOpen(false);},[location.pathname]);
 useEffect(()=>{let active=true;if(!supabase)return()=>{active=false;};supabase.from("Region").select("name,slug").order("name").then(({data})=>{if(active)setRegions(data||[]);});return()=>{active=false;};},[]);
 useEffect(()=>{if(!open)return;const closeOutside=e=>{if(menuRef.current&&!menuRef.current.contains(e.target))setOpen(false);};const closeEscape=e=>{if(e.key==="Escape")setOpen(false);};document.addEventListener("pointerdown",closeOutside);document.addEventListener("keydown",closeEscape);return()=>{document.removeEventListener("pointerdown",closeOutside);document.removeEventListener("keydown",closeEscape);};},[open]);
 return <div className="floating-navigation" ref={menuRef}>
  {open&&<nav className="floating-navigation-panel" aria-label="Main navigation">
   <NavLink to="/"><span>{t("Home")}</span><Icon name="nav-home"/></NavLink>
   <NavLink to="/list"><span>{t("List")}</span><Icon name="content-browser"/></NavLink>
   {user&&role!=="Visitor"&&<NavLink to="/profile"><span>{t("Profile")}</span><Icon name="nav-account"/></NavLink>}
   {showDashboard&&<NavLink to="/dashboard"><span>{t("Dashboard")}</span><Icon name="nav-dashboard-alt"/></NavLink>}
   {!user&&<><NavLink to="/login"><span>{t("Login")}</span><Icon name="nav-account"/></NavLink><NavLink to="/create-account"><span>{t("Create Account")}</span><Icon name="nav-account"/></NavLink></>}
   <div className="navigation-preferences" aria-label="Preferences">
    <label><span>{t("Region")}</span><select className="input input-medium" aria-label={t("Region")} value={region.slug} onChange={event=>{const selected=regions.find(item=>item.slug===event.target.value);if(selected)region.setRegion({region:selected.name,slug:selected.slug});}} disabled={!regions.length}>{regions.map(item=><option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>
    <button className="button button-small button-quiet" type="button" onClick={()=>theme.setVariant(theme.variant==="dark"?"light":"dark")}><Icon name={theme.variant==="dark"?"sun":"moon"}/><span>{t("Light / Dark")}</span></button>
   </div>
  </nav>}
  <button className="floating-navigation-toggle" type="button" aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} onClick={()=>setOpen(v=>!v)}><Icon name={open?"nav-close":"nav-open"} size={24}/></button>
 </div>;
}