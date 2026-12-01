import React,{useEffect,useMemo,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import {Card} from "../../elements/card/index.jsx";
import {entityTypes,fetchVisibleContent} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import {usePublicListControls} from "../../services/public-list-controls.js";
import ContentGrid from "./ContentGrid.jsx";
import PageHeader from "./PageHeader.jsx";
import ContentCard from "./ContentCard.jsx";
import {supabase} from "../../database/client.js";
const canonicalWhatWeDo=["Buy","Sell","Repair","Install","Maintenance","Home Delivery"];
const categoryProducts={
 television:["LED TV","TV Remote","TV Stand","TV Wall Mount"],
 phone:["Feature Phone","Smartphone","Phone Cover","Phone Display"],
 "satellite-dish":["Satellite Dish","Satellite LNB","Satellite Receiver","Coaxial Cable","HDMI Cable","Receiver Charger","Receiver Remote"],
 "security-camera":["Security Camera","Camera DVR","Camera Adapter"]
};
const searchableFields=["name","slug","description","location","skill"];
function compareByName(a,b){return String(a.name||"").localeCompare(String(b.name||""),undefined,{sensitivity:"base"});}
export default function ContentList({fixedType=null}){
 const[params]=useSearchParams(),selectedType=fixedType||params.get("type")||"all",category=params.get("category")||"";
 const[rows,setRows]=useState([]),[categories,setCategories]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const[search,setSearch]=useState(""),[filter,setFilter]=useState("all"),[sort,setSort]=useState("newest");
 const region=useRegion(),{t}=useLanguage(),controls=usePublicListControls();
 useEffect(()=>{
  let active=true;if(region.loading)return;setLoading(true);setError("");
  Promise.all([fetchVisibleContent(region.slug),supabase.from("Product Category").select("id,name,slug").order("name")])
   .then(([content,categoryResult])=>{if(!active)return;if(categoryResult.error)throw categoryResult.error;setRows(content||[]);setCategories(categoryResult.data||[]);})
   .catch(err=>{console.error("[3B TECH HUB] List content could not be loaded.",err);if(active)setError(t("Content could not be loaded. Please try again later."));})
   .finally(()=>{if(active)setLoading(false);});
  return()=>{active=false;};
 },[region.slug,region.loading,t]);
 useEffect(()=>{setSearch("");setFilter("all");setSort("newest");},[selectedType,category]);
 const scopedRows=useMemo(()=>{
  if(selectedType==="product_category")return categories.map(item=>({...item,entity_type:"product_category"}));
  let list=rows.filter(record=>selectedType==="all"||record.entity_type===selectedType);
  if(selectedType==="service")list=list.filter(record=>canonicalWhatWeDo.includes(record.name));
  if(selectedType==="media"||selectedType==="gallery")list=list.filter(record=>record.entity_type==="media"&&["Image","Video"].includes(record.file_type)&&record.signed_url);
  if(selectedType==="product"&&category)list=list.filter(record=>(categoryProducts[category]||[]).includes(record.name));
  if(selectedType==="product")list=list.filter(record=>Object.values(categoryProducts).flat().includes(record.name));
  return list;
 },[rows,categories,selectedType,category]);
 const filterField=selectedType==="workshop"?"location":selectedType==="technician"?"skill":selectedType==="gallery"?"file_type":null;
 const filterOptions=useMemo(()=>filterField?[...new Set(scopedRows.map(record=>String(record[filterField]||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b)):[],[scopedRows,filterField]);
 const preparedRows=useMemo(()=>{
  let filtered=scopedRows;
  if(controls.filter&&filter!=="all"&&filterField)filtered=filtered.filter(record=>String(record[filterField]||"").trim()===filter);
  const query=controls.search?search.trim().toLocaleLowerCase():"";
  if(query)filtered=filtered.filter(record=>searchableFields.some(field=>String(record[field]||"").toLocaleLowerCase().includes(query)));
  return [...filtered].sort((a,b)=>!controls.sort?0:sort==="name"?compareByName(a,b):sort==="name-desc"?compareByName(b,a):sort==="oldest"?new Date(a.created_at||0)-new Date(b.created_at||0):new Date(b.created_at||0)-new Date(a.created_at||0));
 },[scopedRows,filter,filterField,search,sort,controls.search,controls.filter,controls.sort]);
 if(loading||region.loading)return <PageSkeleton variant="home-list"/>;
 const categoryName=categories.find(x=>x.slug===category)?.name||"";
 const titles={service:"What We Do",product_category:"Product Category",product:categoryName?"Our Products · "+categoryName:"Our Products",workshop:"Our Workshops",technician:"Our Technicians",gallery:"Gallery"};
 const pageTitle=t(titles[selectedType]||entityTypes.find(item=>item.type===selectedType)?.label||"Explore 3B TECH HUB");
 const sortOptions=[{value:"newest",label:"Newest"},{value:"oldest",label:"Oldest"},{value:"name",label:"Name A–Z"},{value:"name-desc",label:"Name Z–A"}];
 return <main className="page-shell home-page home-list-page"><PageHeader to="/home/overview" label="Home"><h1>{pageTitle}</h1></PageHeader><Card className="directory-card">
  {error?<div className="directory-state" role="alert"><p>{error}</p></div>:<>
   {(controls.search||controls.sort||(controls.filter&&filterField))&&<div className="directory-controls">
    {controls.search&&<label className="directory-search"><span className="directory-control-label">{t("Search")}</span><input className="input input-medium" type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder={t("Search this list")} aria-label={t("Search this list")}/></label>}
    {controls.sort&&<label className="directory-filter"><span className="directory-control-label">{t("Sort")}</span><select className="input input-medium" value={sort} onChange={event=>setSort(event.target.value)} aria-label={t("Sort records")}>{sortOptions.map(option=><option key={option.value} value={option.value}>{t(option.label)}</option>)}</select></label>}
    {controls.filter&&filterField&&<label className="directory-filter directory-filter-specific"><span className="directory-control-label">{t("Filter")}</span><select className="input input-medium" value={filter} onChange={event=>setFilter(event.target.value)} aria-label={t("Filter records")}><option value="all">{t("All")}</option>{filterOptions.map(option=><option key={option} value={option}>{t(option)}</option>)}</select></label>}
   </div>}
   {(controls.search||controls.filter)&&<div className="directory-summary" aria-live="polite"><span>{t("Showing")} {preparedRows.length} {t("of")} {scopedRows.length}</span>{(search||filter!=="all")&&<button className="directory-reset" type="button" onClick={()=>{setSearch("");setFilter("all");}}>{t("Clear search and filters")}</button>}</div>}
   {scopedRows.length===0?<p className="directory-state muted">{t("No public content is available yet.")}</p>:preparedRows.length===0?<p className="directory-state muted">{t("No matching records found.")}</p>:selectedType==="product_category"?<div className="content-grid home-list-grid">{preparedRows.map(item=><Link key={item.id} className="content-tile home-list-card" to={"/home/list?type=product&category="+encodeURIComponent(item.slug)}><strong>{item.name}</strong></Link>)}</div>:<ContentGrid className={"home-list-grid home-list-grid-"+selectedType}>{preparedRows.map(record=><ContentCard key={record.entity_type+record.id} record={record}/>)}</ContentGrid>}
  </>}
 </Card></main>;
}