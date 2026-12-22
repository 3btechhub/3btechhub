import {renderBrandLogoDisplay} from "../components/brand-logo-display.js";
import {renderBrandTitleDisplay} from "../components/brand-title-display.js";
import {renderNotificationIcon} from "../components/notification-icon.js";
export function renderHeader({headerSlots,registry,renderFixedSlotGrid,uploadedLogoUrl = null}) {
 const renderItem=item=>{switch(item.component){
 case "brand-logo-display":return renderBrandLogoDisplay(uploadedLogoUrl);
 case "brand-title-display":return renderBrandTitleDisplay();
 case "notification-component":return renderNotificationIcon();
 default:return "";}};
 return `<header class="header-area"><div class="slot-row slot-grid" aria-label="Header slots">${renderFixedSlotGrid(headerSlots.filter(x=>registry.has(x.component)),renderItem)}</div></header>`;
}
