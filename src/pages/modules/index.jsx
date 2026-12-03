import React,{useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {Card} from "../../elements/card/index.jsx";
import {PageSkeleton} from "../../components/page-skeleton/index.jsx";
import {supabase} from "../../database/client.js";
import {useLanguage} from "../../services/language.js";
const MODULES={
  "audit": {
    "label": "Audit",
    "table": "Audit",
    "icon": "audit-history",
    "fields": [
      "action",
      "module",
      "summary"
    ]
  },
  "icon": {
    "label": "Icon",
    "table": "Icon",
    "icon": "dash-icons",
    "fields": [
      "name",
      "slug",
      "file_path"
    ]
  },
  "photo": {
    "label": "Photo",
    "table": "Photo",
    "icon": "dash-photos",
    "fields": [
      "name",
      "slug",
      "mime_type"
    ]
  },
  "video": {
    "label": "Video",
    "table": "Video",
    "icon": "dash-videos",
    "fields": [
      "name",
      "slug",
      "mime_type"
    ]
  },
  "region": {
    "label": "Region",
    "table": "Region",
    "icon": "field-region",
    "fields": [
      "name",
      "slug"
    ]
  },
  "language": {
    "label": "Language",
    "table": "Language",
    "icon": "card-language",
    "fields": [
      "name",
      "code"
    ]
  },
  "theme": {
    "label": "Theme",
    "table": "Theme",
    "icon": "nav-theme",
    "fields": [
      "name",
      "variant"
    ]
  },
  "setting": {
    "label": "Setting",
    "table": "Setting",
    "icon": "dash-settings",
    "fields": [
      "name",
      "value"
    ]
  },
  "what-we-do": {
    "label": "What We Do",
    "table": "What We Do",
    "icon": "what-we-do-editor",
    "fields": [
      "name",
      "slug",
      "description"
    ]
  },
  "product-category": {
    "label": "Product Category",
    "table": "Product Category",
    "icon": "field-category",
    "fields": [
      "name",
      "slug"
    ]
  },
  "our-products": {
    "label": "Our Products",
    "table": "Our Products",
    "icon": "our-products-editor",
    "fields": [
      "name",
      "slug",
      "description"
    ]
  },
  "workshops": {
    "label": "Workshops",
    "table": "Workshops",
    "icon": "dash-workshop",
    "fields": [
      "name",
      "location",
      "description"
    ]
  },
  "technicians": {
    "label": "Technicians",
    "table": "Technicians",
    "icon": "dash-technician",
    "fields": [
      "name",
      "skill",
      "phone_number"
    ]
  },
  "gallery": {
    "label": "Gallery",
    "table": "Gallery",
    "icon": "section-gallery",
    "fields": [
      "name",
      "file_type",
      "description"
    ]
  },
  "contact": {
    "label": "Contact",
    "table": "Contact",
    "icon": "contact",
    "fields": [
      "type",
      "name",
      "value"
    ]
  },
  "user": {
    "label": "User",
    "table": "User",
    "icon": "dash-user",
    "fields": [
      "name",
      "email",
      "status"
    ]
  },
  "role": {
    "label": "Role",
    "table": "Role",
    "icon": "dash-role",
    "fields": [
      "name",
      "description"
    ]
  },
  "permission": {
    "label": "Permission",
    "table": "Permission",
    "icon": "dash-permission",
    "fields": [
      "name",
      "action"
    ]
  }
};
function ModulePage({moduleKey}){
 const config=MODULES[moduleKey],{t}=useLanguage();
 const[rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 useEffect(()=>{let active=true;async function load(){if(!config||!supabase){setError("This module is not available.");setLoading(false);return;}setLoading(true);setError("");const{data,error:queryError}=await supabase.from(config.table).select("*").limit(100);if(!active)return;if(queryError)setError(queryError.message);else setRows((data||[]).slice().sort((a,b)=>String(a.name||a.summary||"").localeCompare(String(b.name||b.summary||""))));setLoading(false);}load().catch(err=>{if(active){setError(err.message||"Module information could not be loaded.");setLoading(false);}});return()=>{active=false;};},[moduleKey]);
 if(!config)return <main className="page-shell"><Card><h1>Module not found</h1><Link to="/dashboard">Dashboard</Link></Card></main>;
 if(loading)return <PageSkeleton variant="dashboard"/>;
 return <main className="page-shell module-page"><div className="module-page-header"><Link className="button button-quiet button-small" to="/dashboard">{t("Dashboard")}</Link><h1>{t(config.label)}</h1></div>{error?<Card><p className="error-message" role="alert">{error}</p></Card>:rows.length===0?<Card><p className="muted">{t("No records available.")}</p></Card>:<div className="page-grid module-record-grid">{rows.map((row,index)=>{const title=row.name||row.summary||row.action||row.key||row.id||("Record "+(index+1));const details=config.fields.filter(field=>field!=="name"&&row[field]!==null&&row[field]!==undefined&&String(row[field]).trim()!=="").map(field=>[field,String(row[field])]);return <Card key={row.id||row.key||index}><h2 className="card-title">{String(title)}</h2>{details.map(([field,value])=><p className="module-record-field" key={field}><strong>{t(field.replaceAll("_"," "))}:</strong> {value.length>180?value.slice(0,177)+"…":value}</p>)}</Card>;})}</div>}</main>;
}
export function Audit(){return <ModulePage moduleKey="audit"/>;}
export function Icon(){return <ModulePage moduleKey="icon"/>;}
export function Photo(){return <ModulePage moduleKey="photo"/>;}
export function Video(){return <ModulePage moduleKey="video"/>;}
export function Region(){return <ModulePage moduleKey="region"/>;}
export function Language(){return <ModulePage moduleKey="language"/>;}
export function Theme(){return <ModulePage moduleKey="theme"/>;}
export function Setting(){return <ModulePage moduleKey="setting"/>;}
export function WhatWeDo(){return <ModulePage moduleKey="what-we-do"/>;}
export function ProductCategory(){return <ModulePage moduleKey="product-category"/>;}
export function OurProducts(){return <ModulePage moduleKey="our-products"/>;}
export function Workshops(){return <ModulePage moduleKey="workshops"/>;}
export function Technicians(){return <ModulePage moduleKey="technicians"/>;}
export function Gallery(){return <ModulePage moduleKey="gallery"/>;}
export function Contact(){return <ModulePage moduleKey="contact"/>;}
export function User(){return <ModulePage moduleKey="user"/>;}
export function Role(){return <ModulePage moduleKey="role"/>;}
export function Permission(){return <ModulePage moduleKey="permission"/>;}
