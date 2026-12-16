export const layout={slug:"navigation",codeName:"layout-navigation",components:[],recordIds:["438ad32e357481699ea6d77c635b8b14"]};

export function renderNavigationMenu({items=[]}={}) {
  const links=items.map(item=>'<a class="navigation-menu-link" href="#" data-route="'+String(item.path||'').replace(/"/g,'&quot;')+'">'+String(item.label||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</a>').join('');
  return '<nav class="floating-menu" aria-label="Navigation Menu">'+links+'</nav>';
}
