import React from "react";
import {Statement} from "../statement/index.jsx";
export function Form({children,onSubmit,className="field-stack",error="",success="",loading=false,disabled=false,...props}){
 return <form className={className} onSubmit={onSubmit} aria-busy={loading||undefined} {...props}>
  {children}
  {error&&<Statement tone="error">{error}</Statement>}
  {success&&<Statement tone="success">{success}</Statement>}
 </form>;
}