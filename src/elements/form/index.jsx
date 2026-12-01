import React,{useEffect} from "react";
import {Statement} from "../statement/index.jsx";
import {useFeedback} from "../../services/feedback.js";
export function Form({children,onSubmit,className="field-stack",error="",success="",loading=false,disabled=false,...props}){
 const{feedback,setFeedback,clearFeedback}=useFeedback();
 useEffect(()=>{if(error)setFeedback(error,"error");else if(success)setFeedback(success,"success");else clearFeedback();return()=>clearFeedback();},[error,success,setFeedback,clearFeedback]);
 return <form className={className} onSubmit={onSubmit} aria-busy={loading||undefined} aria-disabled={disabled||undefined} data-loading={loading||undefined} {...props}>
  {children}
  {feedback?.message&&<Statement tone={feedback.tone}>{feedback.message}</Statement>}
 </form>;
}