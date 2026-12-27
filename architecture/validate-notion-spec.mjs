import { shells, pages, views, tokens, areas, components, icons, headerSlots, footerSlots } from "./notion-spec.mjs";
const errors=[];
if(shells.length!==3)errors.push("Expected exactly three Shell records.");
if(pages.length!==8)errors.push("Expected 8 Page records; got "+pages.length+".");
if(views.length!==30)errors.push("Expected 30 View records; got "+views.length+".");
if(tokens.length!==55)errors.push("Expected 55 design tokens; got "+tokens.length+".");
if(areas.length!==1||components.length!==1||icons.length!==1)errors.push("Area, Component, and Icon snapshot counts do not match Notion.");
if(headerSlots.length!==5||footerSlots.length!==5)errors.push("Expected five Header Slots and five Footer Slots.");
if(footerSlots[4].containedIcon!=="Navigation"||footerSlots[4].action!=="Open Navigation Menu")errors.push("Footer Slot 5 must open Navigation Menu with the Navigation Icon.");
const pageIds=new Set(pages.map(x=>x.id));
for(const p of pages){const group=views.filter(v=>v.parentId===p.id);if(!group.length)errors.push(p.name+" has no View.");const orders=new Set();for(const v of group){if(!Number.isInteger(v.order)||v.order<1)errors.push(v.name+" has invalid Order.");if(orders.has(v.order))errors.push(p.name+" has duplicate Order "+v.order+".");orders.add(v.order)}if(!group.some(v=>v.order===1))errors.push(p.name+" has no Order 1 default View.");}
for(const v of views)if(!pageIds.has(v.parentId))errors.push(v.name+" references an unknown Parent Page.");
if(new Set(tokens.map(x=>x.variable)).size!==tokens.length)errors.push("Design token CSS Variable names must be unique.");
if(!pages.some(p=>p.isRoot&&p.name==="Home"&&p.defaultView==="Overview"))errors.push("Home/Overview must be the root Page and default View.");
if(errors.length)throw new Error(errors.join("\n"));
console.log("Notion snapshot valid: "+shells.length+" Shells, "+pages.length+" Pages, "+views.length+" Views, "+areas.length+" Areas, "+components.length+" Components, "+icons.length+" Icons, "+headerSlots.length+" Header Slots, "+footerSlots.length+" Footer Slots, "+tokens.length+" tokens.");
