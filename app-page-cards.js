/* Page card collection renderer. */
export function createPageCards({ esc, icon, routeIcon }) {
  function cards(a){const styles={Home:"home",Account:"account",Settings:"settings",Content:"content",Media:"media",Preferences:"preferences",Customization:"customization",Administration:"administration"};const visible=a.filter(x=>x[1]!=="/"&&x[2]!=="Root");return '<nav class="page-card-grid card-grid" aria-label="Pages">'+visible.map(x=>{const style=styles[x[0]]||"general";return '<button type="button" class="page-card page-card--'+style+'" data-card-style="'+style+'" data-go="'+esc(x[1])+'" aria-label="Go to '+esc(x[0])+'"><span class="page-card__icon">'+icon(routeIcon(x[1]))+'</span><span class="page-card__name">'+esc(x[0])+'</span></button>'}).join("")+'</nav>'}
  return cards;
}
