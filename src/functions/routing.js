const basePath = document.querySelector('meta[name="base-path"]')?.content || '/3btechhub/';
export function currentRoute() {
  let path = location.pathname;
  if (path.startsWith(basePath)) path = path.slice(basePath.length);
  path = path.replace(/^\/+|\/+$/g,'');
  const parts = path.split('/').filter(Boolean);
  if (!parts.length) return {page:'home'};
  if (parts[0]==='list') return {page:'list',slug:parts[1] || null};
  if (parts[0]==='detail') return {page:'detail',slug:parts[1] || null};
  return {page:parts[0]};
}
export function navigate(path='') {
  const clean = String(path).replace(/^\/+|\/+$/g,'');
  history.pushState({},'',basePath+clean);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
