import { renderParent } from "../relations/composition.js";
export function renderMainArea(props) {
 return renderParent("main-area",({children}) =>
  `<main class="main-area">${children["header-area"]||""}${children["middle-area"]||""}${children["footer-area"]||""}</main>`,
  props.renderModule,props,{
   "header-area":()=>({active:props.active}),
   "middle-area":()=>({active:props.active}),
   "footer-area":()=>({active:props.active})
  });
}