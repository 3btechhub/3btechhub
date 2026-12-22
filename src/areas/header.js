import { renderRelation } from "../relations/composition.js";

export function renderHeader({headerSlots,registry,renderFixedSlotGrid,renderModule,uploadedLogoUrl = null}) {
 const renderItem=item=>renderRelation("header-area",item.component,renderModule,{uploadedLogoUrl});
 return `<header class="header-area"><div class="slot-row slot-grid" aria-label="Header slots">${renderFixedSlotGrid(headerSlots.filter(x=>registry.has(x.component)),renderItem)}</div></header>`;
}