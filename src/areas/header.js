export function renderHeader({headerSlots,registry,renderFixedSlotGrid}) {
 const renderItem=item=>{switch(item.component){
 case "brand-logo-display":return '<button class="brand-mark" type="button" data-route="#/" aria-label="3B TECH HUB">3B</button>';
 case "brand-title-display":return '<button class="brand-title" type="button" data-route="#/">3B TECH HUB</button>';
 case "notification-icon":return '<div class="floating-anchor notification-anchor"><button class="icon-button" type="button" id="notification-toggle" aria-label="Notifications" title="Notifications" aria-expanded="false"><svg class="slot-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"></path><path d="M10 21h4"></path></svg></button><div id="notification-panel" class="notification-panel" hidden></div></div>';
 default:return "";}};
 return `<header class="header-area"><div class="slot-row slot-grid" aria-label="Header slots">${renderFixedSlotGrid(headerSlots.filter(x=>registry.has(x.component)),renderItem)}</div></header>`;
}
