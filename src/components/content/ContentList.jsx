import React,{useEffect,useMemo,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import {Card} from "../../elements/card/index.jsx";
import {fetchVisibleContent,fetchVisibleHomeRelations,entityTypes} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import {usePublicListControls} from "../../services/public-list-controls.js";
import ContentGrid from "./ContentGrid.jsx";
import PageHeader from "./PageHeader.jsx";
import ContentCard,{ContactGroupCard} from "./ContentCard.jsx";
const searchableFields=["name","slug","description","location","skill"];
function groupContacts(records){const groups=new Map();records.forEach(item=>{const key=item.name||"Contact";if(!groups.has(key))groups.set(key,{name:key,items:[]});groups.get(key).items.push(item);});return [...groups.values()];}
function compareByName(a,b){return String(a.name||"").localeCompare(String(b.name||""),undefined,{sensitivity:"base"});}
export default function ContentList({fixedType=null}){
 const[params]=useSearchParams(),selectedType=fixedType||params.get("type")||"all";
 const[rows,setRows]=useState([]),[relations,setRelations]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const[search,setSearch]=useState(""),[filter,setFilter]=useState("all"),[sort,setSort]=useState("newest");
 const region=useRegion(),{t}=useLanguage(),controls=usePublicListControls();
 const pageTitle=selectedType==="gallery"?"Gallery":entityTypes.find(x=>x.type===selectedType)?.label;
 useEffect(()=>{let active=true;if(region.loading)return;setLoading(true);setError("");const contentRequest=fetchVisibleContent(region.slug);const relationRequest=selectedType==="what_we_do"?fetchVisibleHomeRelations(region.slug):Promise.resolve([]);Promise.all([contentRequest,relationRequest]).then(([data,relationRows])=>{if(active){setRows(data||[]);setRelations(relationRows||[]);}}).catch(error=>{console.error("[3B TECH HUB] List content or relationships could not be loaded.",error);if(active){setError(t("Content could not be loaded. Please try again later."));setRelations([]);}}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[region.slug,region.loading,t,selectedType]);
 useEffect(()=>{setSearch("");setFilter("all");setSort("newest");},[selectedType]);
 const scopedRows=useMemo(()=>rows.filter(record=>selectedType==="all"?true:selectedType==="gallery"?record.entity_type==="media"&&["Image","Video"].includes(record.file_type)&&Boolean(record.signed_url):record.entity_type===selectedType),[rows,selectedType]);
 const relationItemsByCategory=useMemo(()=>{if(selectedType!=="what_we_do")return{};const byKey=new Map(rows.map(item=>[item.entity_type+"|"+item.id,item]));const grouped={};relations.forEach(relation=>{const item=byKey.get(relation.target_type+"|"+relation.target_id);if(!item)return;(grouped[relation.category_id]||(grouped[relation.category_id]=[])).push({...item,display_order:relation.display_order});});Object.values(grouped).forEach(items=>items.sort((a,b)=>(a.display_order??0)-(b.display_order??0)||String(a.name||"").localeCompare(String(b.name||""))));return grouped;},[relations,rows,selectedType]);
 const filterField=selectedType==="workshop"?"location":selectedType==="technician"?"skill":selectedType==="contact"?"type":selectedType==="gallery"?"file_type":null;
 const filterOptions=useMemo(()=>filterField?[...new Set(scopedRows.map(record=>String(record[filterField]||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b)):[],[scopedRows,filterField]);
 const preparedRows=useMemo(()=>{
  let filtered=scopedRows;
  if(controls.filter&&filter!=="all"&&filterField)filtered=filtered.filter(record=>String(record[filterField]||"").trim()===filter);
  const query=controls.search?search.trim().toLocaleLowerCase():"";
  if(query)filtered=filtered.filter(record=>searchableFields.some(field=>String(record[field]||"").toLocaleLowerCase().includes(query)));
  if(selectedType==="contact"){
   const groups=groupContacts(filtered);
   return groups.filter(group=>!query||group.name.toLocaleLowerCase().includes(query)).sort((a,b)=>controls.sort?(sort==="name"?compareByName(a,b):sort==="name-desc"?compareByName(b,a):sort==="oldest"?new Date(a.items[0]?.created_at||0)-new Date(b.items[0]?.created_at||0):new Date(b.items[0]?.created_at||0)-new Date(a.items[0]?.created_at||0)):0);
  }
  return [...filtered].sort((a,b)=>!controls.sort?0:sort==="name"?compareByName(a,b):sort==="name-desc"?compareByName(b,a):sort==="oldest"?new Date(a.created_at||0)-new Date(b.created_at||0):new Date(b.created_at||0)-new Date(a.created_at||0));
 },[scopedRows,filter,filterField,search,selectedType,sort,controls.search,controls.filter,controls.sort]);
 if(loading||region.loading)return <PageSkeleton variant="home-list"/>;
 const gridType=selectedType==="gallery"?"gallery":selectedType==="all"?"all":selectedType;
 const sortOptions=[{value:"newest",label:"Newest"},{value:"oldest",label:"Oldest"},{value:"name",label:"Name A–Z"},{value:"name-desc",label:"Name Z–A"}];
 return <main className="page-shell home-page home-list-page"><PageHeader to="/home/overview" label="Home"><h1>{t(pageTitle||"Explore 3B TECH HUB")}</h1></PageHeader><Card className="directory-card">
  {error?<div className="directory-state" role="alert"><p>{error}</p></div>:<>
   {(controls.search||controls.sort||(controls.filter&&filterField))&&<div className="directory-controls">
    {controls.search&&<label className="directory-search"><span className="directory-control-label">{t("Search")}</span><input className="input input-medium" type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder={t("Search this list")} aria-label={t("Search this list")}/></label>}
    {controls.sort&&<label className="directory-filter"><span className="directory-control-label">{t("Sort")}</span><select className="input input-medium" value={sort} onChange={event=>setSort(event.target.value)} aria-label={t("Sort records")}>{sortOptions.map(option=><option key={option.value} value={option.value}>{t(option.label)}</option>)}</select></label>}
    {controls.filter&&filterField&&<label className="directory-filter directory-filter-specific"><span className="directory-control-label">{t("Filter")}</span><select className="input input-medium" value={filter} onChange={event=>setFilter(event.target.value)} aria-label={t("Filter records")}><option value="all">{t("All")}</option>{filterOptions.map(option=><option key={option} value={option}>{t(option)}</option>)}</select></label>}
   </div>}
   {(controls.search||controls.filter)&&<div className="directory-summary" aria-live="polite"><span>{t("Showing")} {preparedRows.length} {t("of")} {selectedType==="contact"?groupContacts(scopedRows).length:scopedRows.length}</span>{(search||filter!=="all")&&<button className="directory-reset" type="button" onClick={()=>{setSearch("");setFilter("all");}}>{t("Clear search and filters")}</button>}</div>}
   {scopedRows.length===0?<p className="directory-state muted">{t("No public content is available yet.")}</p>:preparedRows.length===0?<p className="directory-state muted">{t("No matching records found.")}</p>:<ContentGrid className={"home-list-grid home-list-grid-"+gridType}>{selectedType==="contact"?preparedRows.map(group=><ContactGroupCard key={group.name} group={group}/>):preparedRows.map(record=>selectedType==="what_we_do"?<article className="home-list-category-group" key={record.id}><ContentCard record={record}/>{(relationItemsByCategory[record.id]||[]).length>0&&<div className="home-list-category-relations"><span className="home-list-category-relations-label">{t("Related Items")}</span><div className="home-list-category-relations-links">{relationItemsByCategory[record.id].map(item=><Link className="home-related-link" key={item.entity_type+item.id} to={"/home/detail?type="+encodeURIComponent(item.entity_type)+"&id="+encodeURIComponent(item.id)}>{item.name}</Link>)}</div></div>}</article>:<ContentCard key={record.entity_type+record.id} record={record}/>)}</ContentGrid>}
  </>}
 </Card></main>;
}
