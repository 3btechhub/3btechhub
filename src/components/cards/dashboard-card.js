export function renderDashboardCard({item,path,basePath,escapeText,iconUrl,visibility}){
  const icon=iconUrl?`<img class="item-icon" src="${escapeText(iconUrl)}" alt="" loading="lazy">`:`<span class="item-icon-placeholder" aria-hidden="true">◇</span>`;
  return `<a class="item-card dashboard-card" href="${escapeText(basePath+path)}" data-route="${escapeText(path)}"><span class="dashboard-card-meta"><strong>${escapeText(item.title||item.name)}</strong><small class="visibility-text">${escapeText(visibility)}</small></span>${icon}</a>`;
}