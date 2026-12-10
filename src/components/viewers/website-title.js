export function renderWebsiteTitleViewer({title,escapeText}){
  return `<section class="surface website-title-viewer"><h1 class="website-title">${escapeText(title||'3B TECH HUB')}</h1></section>`;
}