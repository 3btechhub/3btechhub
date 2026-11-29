import React,{useEffect,useState} from "react";
import {useSearchParams} from "react-router-dom";
import {Card} from "../../elements/card/index.jsx";
import {fetchVisibleContent,entityTypes} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import ContentCard from "./ContentCard.jsx";
import ContentGrid from "./ContentGrid.jsx";
import PageHeader from "./PageHeader.jsx";

export default function ContentList({fixedType=null}) {
  const [params]=useSearchParams();
  const selectedType=fixedType||params.get("type")||"all";
  const [rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
  const region=useRegion(),{t}=useLanguage();
  const pageTitle=selectedType==="gallery"?"Gallery":entityTypes.find(x=>x.type===selectedType)?.label;

  useEffect(()=>{
    let active=true;
    if(region.loading)return;
    setLoading(true);setError("");
    fetchVisibleContent(region.slug)
      .then(data=>{if(active)setRows(data||[]);})
      .catch(()=>{if(active)setError(t("Content could not be loaded. Please try again later."));})
      .finally(()=>{if(active)setLoading(false);});
    return()=>{active=false;};
  },[region.slug,region.loading,t]);

  if(loading||region.loading)return <PageSkeleton variant="home-list"/>;
  const visible=rows.filter(record=>selectedType==="all"||(selectedType==="gallery"?record.entity_type==="media"&&["Image","Video"].includes(record.file_type):record.entity_type===selectedType));

  return <main className="page-shell home-page home-list-page">
    <PageHeader to="/home/overview" label="Home">
      <h1>{t(pageTitle||"Explore 3B TECH HUB")}</h1>
    </PageHeader>
    <Card className="directory-card">
      {error?<div className="directory-state" role="alert"><p>{error}</p></div>
        :visible.length===0?<p className="directory-state muted">{t("No public content is available yet.")}</p>
        :<ContentGrid>{visible.map(record=><ContentCard key={record.entity_type+record.id} record={record}/>)}</ContentGrid>}
    </Card>
  </main>;
}
