export function renderItemCard({item,path,basePath,escapeText,iconUrl}){
  const icon=iconUrl?`<img class="item-icon" src="${escapeText(iconUrl)}" alt="" loading="lazy">`:`<span class="item-icon-placeholder" aria-hidden="true">◇</span>`;
  return `<a class="item-card" href="${escapeText(basePath+path)}" data-route="${escapeText(path)}"><span><strong>${escapeText(item.title||item.name)}</strong>${item.description?`<br><small>${escapeText(item.description)}</small>`:''}</span>${icon}</a>`;
}
