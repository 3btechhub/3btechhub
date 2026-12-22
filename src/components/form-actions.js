import { renderParent } from "../relations/composition.js";
export function renderFormActions(props) {
 return renderParent("form-actions",({children}) =>
  `<div class="form-actions">${children["sign-in-button"]||""}${children["sign-up-button"]||""}</div>`,
  props.renderModule,props,{
   "sign-in-button":()=>({formId:props.formId,layoutHref:props.layoutHref}),
   "sign-up-button":()=>({formId:props.formId,layoutHref:props.layoutHref})
  });
}