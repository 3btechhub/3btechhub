export const footerSlots = [
  {name:"Slot 1",contained:"Home",pageSlug:"home",viewSlug:"overview"},
  {name:"Slot 2",contained:"Service",pageSlug:"home",viewSlug:"service"},
  {name:"Slot 3",contained:"Product",pageSlug:"home",viewSlug:"product"},
  {name:"Slot 4",contained:"Account",pageSlug:"account",viewSlug:"sign-in"},
  {name:"Slot 5",contained:"Navigation",action:"Open Navigation Menu"}
];

// Footer Shell: renders the configured slots without prescribing their content.
export function renderFooter({footerShell,footerSlots,pages,hrefFor,esc,BASE}) {
  const icons={
    Home:'<svg class="footer-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="'+BASE+'/icon/home/home.svg#home"></use></svg>',
    Service:'<svg class="footer-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="'+BASE+'/icon/service/service.svg#service"></use></svg>',
    Product:'<svg class="footer-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="'+BASE+'/icon/product/product.svg#product"></use></svg>',
    Account:'<svg class="footer-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="'+BASE+'/icon/account/account.svg#account"></use></svg>'
  };
  footerShell.innerHTML='<div class="footer-slot-grid">'+footerSlots.map(slot=>{
    if(slot.action==="Open Navigation Menu"&&slot.contained==="Navigation"){
      const icon='<svg class="footer-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="'+BASE+'/icon/navigation/navigation.svg#menu"></use></svg>';
      return '<button class="footer-slot footer-slot--action" type="button" data-navigation-toggle aria-label="Open Navigation Menu" aria-expanded="false">'+icon+'</button>';
    }
    if(slot.pageSlug&&slot.viewSlug&&icons[slot.contained]){
      const page=pages.find(item=>item.slug===slot.pageSlug);
      const view=page&&page.views.find(item=>item.slug===slot.viewSlug);
      if(page&&view)return '<a class="footer-slot footer-slot--action" href="'+hrefFor(page,view)+'" aria-label="'+esc(slot.contained)+'" title="'+esc(slot.contained)+'">'+icons[slot.contained]+'</a>';
    }
    return '<div class="footer-slot" data-slot="'+esc(slot.name)+'" aria-hidden="true"></div>';
  }).join("")+'</div>';
}
