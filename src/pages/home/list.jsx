import React from "react";
import {Navigate,useSearchParams} from "react-router-dom";
import ContentList from "../../components/content/ContentList.jsx";

export function HomeList({fixedType=null}) {
  const [params]=useSearchParams();
  if(!fixedType&&!params.get("type")) return <Navigate to="/home/overview" replace/>;
  return <ContentList fixedType={fixedType}/>;
}
