import { renderParent } from "../relations/composition.js";
export function renderMiddleArea(props) {
 return renderParent("middle-area",({children}) =>
  `<div class="middle-area" aria-label="Document and Content">${children["document-title-area"]||""}${children["layout-pill-button"]||""}${children["content-area"]||""}</div>`,
  props.renderModule,props,{
   "document-title-area":()=>({active:props.active}),
   "layout-pill-button":()=>({active:props.active}),
   "content-area":()=>({})
  });
}