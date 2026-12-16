export const layout={slug:"navigation",codeName:"layout-navigation",components:[],recordIds:["438ad32e357481699ea6d77c635b8b14"]};

export function renderNavigationMenu({items=[]}={}) {
  const links=items.map(item=>{
    const path=String(item.path||'').replace(/"/g,'&quot;');
    const label=String(item.label||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const avatar=item.path==='profile'
      ? '<svg class="profile-avatar-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'
      : '';
    return '<a class="navigation-menu-link" href="#" data-route="'+path+'">'+avatar+'<span>'+label+'</span></a>';
  }).join('');
  return '<nav class="floating-menu" aria-label="Navigation Menu">'+links+'</nav>';
}
