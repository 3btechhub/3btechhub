import React,{useEffect,useRef,useState} from "react";
import {NavLink,useLocation} from "react-router-dom";
import {useAuth} from "../../services/authentication.js";
import {usePermissions} from "../../services/permissions.js";
import {useRegion} from "../../services/region.js";
import {useLanguage} from "../../services/language.js";
import {useTheme} from "../../themes/theme-provider.jsx";
import {supabase} from "../../database/client.js";
import {Icon} from "../../elements/icon/index.jsx";

const dashboardLinks=[
 ["Audit","/dashboard/general/audit","audit","dash-audits"],
 ["Icon","/dashboard/general/icon","content.icon","dash-icons"],
 ["Photo","/dashboard/general/photo","content.photo","dash-photos"],
 ["Video","/dashboard/general/video","content.video","dash-videos"],
 ["Region","/dashboard/general/region","region","field-region"],
 ["Language","/dashboard/general/language","language","card-language"],
 ["Theme","/dashboard/general/theme","theme","nav-theme"],
 ["Setting","/dashboard/general/setting","setting","dash-settings"],
 ["What We Do","/dashboard/content/service","content.service","dash-service"],
 ["Product Category","/dashboard/content/product-category","content.product_category","dash-product"],
 ["Our Products","/dashboard/content/product","content.product","dash-product"],
 ["Our Workshops","/dashboard/content/workshop","content.workshop","dash-workshop"],
 ["Our Technicians","/dashboard/content/technician","content.technician","dash-technician"],
 ["Gallery","/dashboard/content/gallery","content.gallery","section-gallery"],
 ["Contact","/dashboard/content/contact","content.contact","dash-contact"],
 ["User","/dashboard/administration/user","user","dash-user"],
 ["Role","/dashboard/administration/role","role","dash-role"],
 ["Permission","/dashboard/administration/permission","permission","dash-permission"]
];
export function Navigation(){
 const{user,role}=useAuth(),{can,loading}=usePermissions(),location=useLocation(),{t}=useLanguage();
 const region=useRegion(),theme=useTheme();
 const[open,setOpen]=useState(false),[regions,setRegions]=useState([]),menuRef=useRef(null);
 const showDashboard=Boolean(user)&&["Owner","Admin"].includes(role)&&!loading&&can("dashboard","View");
 useEffect(()=>{setOpen(false);},[location.pathname]);
 useEffect(()=>{let active=true;if(supabase)supabase.from("Region").select("name,slug").order("name").then(({data})=>{if(active)setRegions(data||[]);});return()=>{active=false;};},[]);
 useEffect(()=>{if(!open)return;const closeOutside=e=>{if(menuRef.current&&!menuRef.current.contains(e.target))setOpen(false);};const closeEscape=e=>{if(e.key==="Escape")setOpen(false);};document.addEventListener("pointerdown",closeOutside);document.addEventListener("keydown",closeEscape);return()=>{document.removeEventListener("pointerdown",closeOutside);document.removeEventListener("keydown",closeEscape);};},[open]);
 return <div className="floating-navigation" ref={menuRef}>
  {open&&<nav className="floating-navigation-panel" aria-label="Main navigation">
   <NavLink to="/home/overview"><span>{t("Home")}</span><Icon name="nav-home"/></NavLink>
   <NavLink to={user&&role!=="Visitor"?"/account/profile":"/account/login"}><span>{t("Profile")}</span><Icon name="nav-account"/></NavLink>
   <NavLink to="/what-we-do"><span>{t("What We Do")}</span><Icon name="section-what-we-do"/></NavLink>
   <NavLink to="/product-category"><span>{t("Product Category")}</span><Icon name="section-related-products"/></NavLink>
   <NavLink to="/our-products"><span>{t("Our Products")}</span><Icon name="section-related-products"/></NavLink>
   <NavLink to="/our-workshops"><span>{t("Our Workshops")}</span><Icon name="section-workshop"/></NavLink>
   <NavLink to="/our-technicians"><span>{t("Our Technicians")}</span><Icon name="section-technicians"/></NavLink>
   <NavLink to="/gallery"><span>{t("Gallery")}</span><Icon name="section-gallery"/></NavLink>
   {showDashboard&&<NavLink to="/dashboard/overview"><span>{t("Dashboard")}</span><Icon name="nav-dashboard-alt"/></NavLink>}
   <label className="navigation-setting-field"><span className="navigation-setting-label"><span>{t("Region")}</span><Icon name="nav-region" size={16}/></span><select aria-label="Region" value={region.slug} onChange={event=>{const selected=regions.find(item=>item.slug===event.target.value);if(selected)region.setRegion({region:selected.name,slug:selected.slug});}} disabled={!regions.length}><option value="" disabled>{t("Select region")}</option>{regions.map(item=><option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>
   <button className="button button-small button-quiet" type="button" onClick={()=>theme.setVariant(theme.variant==="dark"?"light":"dark")}><Icon name={theme.variant==="dark"?"sun":"moon"}/><span>{t("Light / Dark")} · {t(theme.variant==="dark"?"Dark":"Light")}</span></button>
  </nav>}
  <button className="floating-navigation-toggle" type="button" aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} onClick={()=>setOpen(v=>!v)}><Icon name={open?"nav-close":"nav-open"} size={24}/></button>
 </div>;
}
export function DashboardNavigation(){
 const{can,loading}=usePermissions(),{t}=useLanguage();
 if(loading)return <nav className="dashboard-nav" aria-label="Dashboard modules" aria-busy="true"><div className="skeleton-shape skeleton-nav"/></nav>;
 return <nav className="dashboard-nav" aria-label="Dashboard modules"><div className="dashboard-nav-links">{dashboardLinks.filter(([, ,permission])=>can(permission,"View")).map(([label,to,,iconName])=><NavLink key={to} to={to}><span>{t(label)}</span><Icon name={iconName} size={17}/></NavLink>)}</div></nav>;
}