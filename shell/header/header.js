export const headerSlots = [
  {name:"Slot 1",contained:"Brand Logo",action:"Redirect to Home",pageSlug:"home",viewSlug:"overview"},
  {name:"Slot 2",contained:"Brand Title",action:"Nothing",spanTo:["Slot 3","Slot 4"]},
  {name:"Slot 3"},{name:"Slot 4"},
  {name:"Slot 5",contained:"Notification",action:"Open Notification Panel"}
];

// Header Shell: renders only the slots and actions supplied by its slot records.
export function renderHeader({headerShell,headerSlots,pages,homePage,defaultView,hrefFor,esc,BASE,createBrandLogo,createBrandTitle}) {
  const navIcon='<svg class="notification-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="'+BASE+'/icon/notification/notification.svg#bell"></use></svg>';
  const slotsByName=new Map(headerSlots.map(slot=>[slot.name,slot]));
  const consumedSlots=new Set();
  const renderedSlots=[];
  headerSlots.forEach(slot=>{
    if(consumedSlots.has(slot.name))return;
    const spanTargets=Array.isArray(slot.spanTo)?slot.spanTo:[];
    const validTargets=spanTargets.filter(name=>slotsByName.has(name));
    const spanCount=1+validTargets.length;
    validTargets.forEach(name=>consumedSlots.add(name));
    let markup="";
    if(slot.contained==="Brand Logo"&&slot.action==="Redirect to Home"){
      const logo=createBrandLogo(null);
      markup='<a class="header-slot header-slot--brand" href="'+hrefFor(homePage,defaultView(homePage))+'" aria-label="Home" title="Home">'+logo.outerHTML+'</a>';
    }else if(slot.contained==="Brand Title"&&slot.action==="Nothing"){
      markup='<div class="header-slot header-slot--brand-title">'+createBrandTitle().outerHTML+'</div>';
    }else if(slot.action==="Open Notification Panel"&&slot.contained==="Notification"){
      markup='<button class="header-slot header-slot--action" type="button" data-notification-toggle aria-label="Open Notification Panel" aria-expanded="false">'+navIcon+'</button>';
    }else{
      markup='<div class="header-slot" data-slot="'+esc(slot.name)+'" aria-hidden="true"></div>';
    }
    const spanStyle=spanCount>1?' style="grid-column: span '+spanCount+';"':"";
    renderedSlots.push(markup.replace(/class="([^"]+)"/,'class="$1"'+spanStyle));
  });
  headerShell.innerHTML='<div class="header-slot-grid">'+renderedSlots.join("")+'</div>';
}
