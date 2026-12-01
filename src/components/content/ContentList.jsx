import React,{useEffect,useMemo,useState} from "react";
import {useSearchParams} from "react-router-dom";
import {Card} from "../../elements/card/index.jsx";
import {entityTypes,fetchVisibleContent,fetchVisibleHomeRelations,fetchVisibleHomeProductRelations} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import {usePublicListControls} from "../../services/public-list-controls.js";
import ContentGrid from "./ContentGrid.jsx";
import PageHeader from "./PageHeader.jsx";
import ContentCard from "./ContentCard.jsx";
const searchableFields=["name","slug","description","location","skill"];
function compareByName(a,b){return String(a.name||"").localeCompare(String(b.name||""),undefined,{sensitivity:"base"});}
export default function ContentList({fixedType=null}){
 const[params]=useSearchParams(),selectedType=fixedType||params.get("type")||"all";
 const[rows,setRows]=useState([]),[serviceRelations,setServiceRelations]=useState([]),[productRelations,setProductRelations]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const[search,setSearch]=useState(""),[filter,setFilter]=useState("all"),[sort,setSort]=useState("newest");
 const region=useRegion(),{t}=useLanguage(),controls=usePublicListControls();
 useEffect(()=>{
  let active=true;if(region.loading)return;setLoading(true);setError("");
  Promise.allSettled([fetchVisibleContent(region.slug),fetchVisibleHomeRelations(region.slug),fetchVisibleHomeProductRelations(region.slug)])
   .then(results=>{
    if(!active)return;
    if(results[0].status==="rejected")throw results[0].reason;
    setRows(results[0].value||[]);
    setServiceRelations(results[1].status==="fulfilled"?results[1].value||[]:[]);
    setProductRelations(results[2].status==="fulfilled"?results[2].value||[]:[]);
   }).catch(err=>{console.error("[3B TECH HUB] List content could not be loaded.",err);if(active)setError(t("Content could not be loaded. Please try again later."));})
   .finally(()=>{if(active)setLoading(false);});
  return()=>{active=false;};
 },[region.slug,region.loading,t]);
 useEffect(()=>{setSearch("");setFilter("all");setSort("newest");},[selectedType]);
 const serviceProductIds=useMemo(()=>new Set(serviceRelations.filter(x=>x.target_type==="product").map(x=>x.target_id)),[serviceRelations]);
 const sellableProductIds=useMemo(()=>new Set(productRelations.map(x=>x.product_id)),[productRelations]);
 const scopedRows=useMemo(()=>rows.filter(record=>{
  if(selectedType==="all")return true;
  if(selectedType==="gallery")return record.entity_type==="media"&&["Image","Video"].includes(record.file_type)&&Boolean(record.signed_url);
  if(selectedType==="products_we_service")return record.entity_type==="product"&&serviceProductIds.has(record.id);
  if(selectedType==="products_we_sell")return record.entity_type==="product"&&sellableProductIds.has(record.id);
  return record.entity_type===selectedType;
 }),[rows,selectedType,serviceProductIds,sellableProductIds]);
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
 const specialTitles={products_we_service:"Products We Service",products_we_sell:"Products We Sell",gallery:"Gallery"};
 const pageTitle=specialTitles[selectedType]||entityTypes.find(item=>item.type===selectedType)?.label;
 const gridType=selectedType==="products_we_service"||selectedType==="products_we_sell"?"product":selectedType==="all"?"all":selectedType;
 const sortOptions=[{value:"newest",label:"Newest"},{value:"oldest",label:"Oldest"},{value:"name",label:"Name A–Z"},{value:"name-desc",label:"Name Z–A"}];
 return <main className="page-shell home-page home-list-page"><PageHeader to="/home/overview" label="Home"><h1>{t(pageTitle||"Explore 3B TECH HUB")}</h1></PageHeader><Card className="directory-card">
  {error?<div className="directory-state" role="alert"><p>{error}</p></div>:<>
   {(controls.search||controls.sort||(controls.filter&&filterField))&&<div className="directory-controls">
    {controls.search&&<label className="directory-search"><span className="directory-control-label">{t("Search")}</span><input className="input input-medium" type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder={t("Search this list")} aria-label={t("Search this list")}/></label>}
    {controls.sort&&<label className="directory-filter"><span className="directory-control-label">{t("Sort")}</span><select className="input input-medium" value={sort} onChange={event=>setSort(event.target.value)} aria-label={t("Sort records")}>{sortOptions.map(option=><option key={option.value} value={option.value}>{t(option.label)}</option>)}</select></label>}
    {controls.filter&&filterField&&<label className="directory-filter directory-filter-specific"><span className="directory-control-label">{t("Filter")}</span><select className="input input-medium" value={filter} onChange={event=>setFilter(event.target.value)} aria-label={t("Filter records")}><option value="all">{t("All")}</option>{filterOptions.map(option=><option key={option} value={option}>{t(option)}</option>)}</select></label>}
   </div>}
   {(controls.search||controls.filter)&&<div className="directory-summary" aria-live="polite"><span>{t("Showing")} {preparedRows.length} {t("of")} {scopedRows.length}</span>{(search||filter!=="all")&&<button className="directory-reset" type="button" onClick={()=>{setSearch("");setFilter("all");}}>{t("Clear search and filters")}</button>}</div>}
   {scopedRows.length===0?<p className="directory-state muted">{t("No public content is available yet.")}</p>:preparedRows.length===0?<p className="directory-state muted">{t("No matching records found.")}</p>:<ContentGrid className={"home-list-grid home-list-grid-"+gridType}>{preparedRows.map(record=><ContentCard key={record.entity_type+record.id} record={record}/>)}</ContentGrid>}
  </>}
 </Card></main>;
}
