export function renderFixedSlotGrid(slots, renderComponent) {
 const occupied=new Set();const placements=slots.map(item=>{const span=item.span||1;for(let p=item.slot;p<item.slot+span;p++)occupied.add(p);return{slot:item.slot,markup:`<div class="slot-item" data-slot="${item.slot}" data-span="${span}">${renderComponent(item)}</div>`};});
 for(let p=1;p<=10;p++)if(!occupied.has(p))placements.push({slot:p,markup:`<span class="slot-empty" data-slot="${p}" aria-hidden="true"></span>`});
 return placements.sort((a,b)=>a.slot-b.slot).map(x=>x.markup).join("");
}
