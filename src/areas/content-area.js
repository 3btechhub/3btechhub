export function renderContentArea(components,renderComponent){return `<section class="content-area" aria-label="Content Area">${components.map(renderComponent).join("")}</section>`;}
