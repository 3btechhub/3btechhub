import React,{useEffect,useRef,useState} from "react";
import {NavLink,useLocation} from "react-router-dom";
import {useAuth} from "../../services/authentication.js";
import {usePermissions} from "../../services/permissions.js";
import {useLanguage} from "../../services/language.js";
import {useRegion} from "../../services/region.js";
import {useTheme} from "../../themes/theme-provider.jsx";
import {supabase} from "../../database/client.js";
import {Icon} from "../../elements/icon/index.jsx";

const groups=[
 {title:"General",links:[
  ["Audit","/dashboard/general/audits","audits","dash-audits"],
  ["Media","/dashboard/general/media","content.media","dash-media"],
  ["Icon","/dashboard/general/icon","content.media","dash-icons"],
  ["Region","/dashboard/general/region","regions","dash-region"],
  ["Language","/dashboard/general/language","settings","dash-language"],
  ["Theme","/dashboard/general/theme","settings","dash-theme"],
  ["Setting","/dashboard/general/settings","settings","dash-settings"]
 ]},
 {title:"Content",links:[
  ["Service","/dashboard/content/service","content.what_we_do","dash-service"],
  ["Product","/dashboard/content/product","content.related_products","dash-product"],
  ["Workshop","/dashboard/content/workshop","content.workshop","dash-workshop"],
  ["Technician","/dashboard/content/technician","content.technician","dash-technician"],
  ["Gallery","/dashboard/content/gallery","content.media","dash-gallery"]
 ]},
 {title:"Administration",links:[
  ["User","/dashboard/administration/user","users","dash-users"],
  ["Role","/dashboard/administration/role","roles","dash-roles"],
  ["Permission","/dashboard/administration/permission","permissions","dash-permissions"]
 ]}
];
export function Navigation(){
 const{user,role,signOut}=useAuth(),{can,loading}=usePermissions(),location=useLocation();
 const{t,language,setLanguage}=useLanguage(),region=useRegion(),theme=useTheme();
 const[open,setOpen]=useState(false),[regions,setRegions]=useState([]),menuRef=useRef(null);
 const showDashboard=Boolean(user)&&["Owner","Admin"].includes(role)&&!loading&&can("dashboard","View");
 useEffect(()=>{setOpen(false)},[location.pathname]);
 useEffect(()=>{let active=true;if(supabase)supabase.from("regions").select("name,slug").order("name").then(({data})=>{if(active)setRegions(data||[]);});return()=>{active=false;};},[]);
 useEffect(()=>{if(!open)return;const closeOutside=e=>{if(menuRef.current&&!menuRef.current.contains(e.target))setOpen(false)};const closeEscape=e=>{if(e.key==="Escape")setOpen(false)};document.addEventListener("pointerdown",closeOutside);document.addEventListener("keydown",closeEscape);return()=>{document.removeEventListener("pointerdown",closeOutside);document.removeEventListener("keydown",closeEscape)};},[open]);
 return <div className="floating-navigation" ref={menuRef}>
  {open&&<nav className="floating-navigation-panel" aria-label="Main navigation">
   <NavLink to="/home/overview"><span>{t("Home")}</span><Icon name="nav-home"/></NavLink>
   <NavLink to={user?"/account/profile":"/account/login"}><span>{t("Account")}</span><Icon name="nav-account"/></NavLink>
   {showDashboard&&<NavLink to="/dashboard/general/overview"><span>{t("Dashboard")}</span><Icon name="nav-dashboard-alt"/></NavLink>}
   <label className="navigation-setting-field"><span className="navigation-setting-label"><span>{t("Region")}</span><Icon name="nav-region" size={16}/></span><select aria-label={t("Select region")} value={region.slug} onChange={event=>{const selected=regions.find(item=>item.slug===event.target.value);if(selected)region.setRegion({region:selected.name,slug:selected.slug});}} disabled={!regions.length}><option value="" disabled>{t("Select region")}</option>{regions.map(item=><option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>
   <label className="navigation-setting-field"><span className="navigation-setting-label"><span>{t("Language")}</span><Icon name="nav-language" size={16}/></span><select aria-label={t("Select Language")} value={language} onChange={event=>setLanguage(event.target.value)}><option value="en">English</option><option value="bn">বাংলা</option><option value="ar">العربية</option></select></label>
   <label className="navigation-setting-field"><span className="navigation-setting-label"><span>{t("Theme")}</span><Icon name="nav-theme" size={16}/></span><select aria-label={t("Theme")} value={theme.variant} onChange={event=>theme.setVariant(event.target.value)}><option value="light">{t("Light")}</option><option value="dark">{t("Dark")}</option></select></label>
   {user&&<button className="button button-small button-quiet" onClick={()=>{setOpen(false);signOut()}}><Icon name="logout"/>{t("Logout")}</button>}
  </nav>}
  <button className="floating-navigation-toggle" type="button" aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} onClick={()=>setOpen(v=>!v)}><Icon name={open?"nav-close":"nav-open"} size={24}/></button>
 </div>;
}
export function DashboardNavigation(){
 const{can,loading}=usePermissions(),{t}=useLanguage();
 if(loading)return <nav className="dashboard-nav" aria-label="Dashboard sections" aria-busy="true"><div className="skeleton-shape skeleton-nav"/></nav>;
 return <nav className="dashboard-nav" aria-label="Dashboard sections">{groups.map(group=>{const links=group.links.filter(([, ,permission])=>can(permission,"View"));if(!links.length)return null;return <section className="dashboard-nav-group" key={group.title}><strong>{t(group.title)}</strong><div>{links.map(([label,to,,iconName])=><NavLink key={to} to={to}><span>{t(label)}</span><Icon name={iconName||`dash-${label.toLowerCase()}`} size={17}/></NavLink>)}</div></section>;})}</nav>;
}
