(() => {
  const BASE="/3btechhub";
  const pages=[
    {name:"Home",slug:"home"},{name:"Content",slug:"content"},{name:"Account",slug:"account"},
    {name:"Administration",slug:"administration"},{name:"Customization",slug:"customization"},
    {name:"Preferences",slug:"preferences"},{name:"Settings",slug:"settings"},{name:"Media",slug:"media"}
  ];
  const views=[
    ["Account","Sign-In",1],["Account","Sign Up",2],["Account","Profile",3],
    ["Administration","User",1],["Administration","Role",2],["Administration","Permission",3],
    ["Content","Service",1],["Content","Product",2],["Content","Technician",3],["Content","Workshop",4],
    ["Customization","Color",1],
    ["Home","Overview",1],["Home","Service",2],["Home","Product",3],["Home","Technician",4],["Home","Workshop",5],["Home","Gallery",6],
    ["Media","Image",1],["Media","Video",2],["Media","Icon",3],["Media","File",4],
    ["Preferences","Region",1],["Preferences","Language",2],["Preferences","Theme",3],
    ["Settings","Brand",1],["Settings","Navigation",2],["Settings","Notification",3],["Settings","Header",4],["Settings","Footer",5],["Settings","Activity",6]
  ].map(([page,name,order])=>({page,name,slug:slugify(name),order}));
  function slugify(s){return s.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
  const header=document.getElementById("header-shell"),body=document.getElementById("body-shell"),footer=document.getElementById("footer-shell");
  const root=()=>BASE+"/";
  function href(page,view){return page?BASE+"/"+page.slug+"/"+view.slug:root()}
  function current(){
    const parts=location.pathname.replace(/^\/3btechhub\/?/,"").split("/").filter(Boolean);
    if(parts.length===0)return {root:true};
    const page=pages.find(p=>p.slug===parts[0]),view=views.find(v=>v.page===page?.name&&v.slug===parts[1]);
    return page&&view?{page,view}:{notFound:true};
  }
  function link(path,label,extra=""){return '<a class="'+extra+'" href="'+path+'" data-route>'+label+'</a>'}
  function navigation(){
    return '<details class="nav-menu"><summary aria-label="Open navigation">☰ <span>Navigation</span></summary><nav class="nav-panel"><div class="nav-heading">Pages and Views</div>'+pages.map(p=>{
      const pv=views.filter(v=>v.page===p.name).sort((a,b)=>a.order-b.order);
      return '<section class="nav-group"><div class="nav-page">'+link(href(p,pv[0]),p.name)+'</div>'+pv.map(v=>link(href(p,v),v.name,"nav-view")).join("")+'</section>';
    }).join("")+'</nav></details>';
  }
  function shells(){
    header.innerHTML='<div class="header-inner">'+link(root(),'<span class="brand-mark">3B</span><span>TECH HUB</span>','brand')+'<div class="header-actions">'+navigation()+'</div></div>';
    footer.innerHTML='<div class="footer-inner"><span>3B TECH HUB</span><span>Independent entities · Neutral slots</span></div>';
  }
  function render(){
    shells();const route=current();
    if(route.root){
      body.innerHTML='<section class="page-root"><div class="eyebrow">APPLICATION ROOT</div><h1>3B TECH HUB</h1><p class="lead">A flexible application structure built from independent Pages, Views, Components, Areas and Shells.</p><div class="root-grid">'+pages.map(p=>{
        const pv=views.filter(v=>v.page===p.name).sort((a,b)=>a.order-b.order);
        return '<article class="page-card"><div class="card-top"><span class="card-dot"></span><span>'+pv.length+' views</span></div><h2>'+p.name+'</h2><p>Independent Page</p>'+link(href(p,pv[0]),"Open default view","card-link")+'</article>';
      }).join("")+'</div></section>';
    }else if(route.notFound){
      body.innerHTML='<section class="empty-state"><div class="eyebrow">404</div><h1>Page not found</h1><p>This route does not match a registered Page and View.</p>'+link(root(),"Return to root","primary-link")+'</section>';
    }else{
      const siblings=views.filter(v=>v.page===route.page.name).sort((a,b)=>a.order-b.order);
      body.innerHTML='<section class="view-page"><div class="breadcrumbs">'+link(root(),"Root")+" / "+link(href(route.page,siblings[0]),route.page.name)+" / <span>"+route.view.name+'</span></div><div class="view-heading"><div><div class="eyebrow">'+route.page.name.toUpperCase()+' · VIEW '+route.view.order+'</div><h1>'+route.view.name+'</h1><p class="lead">An independent View within the '+route.page.name+' Page.</p></div><span class="view-count">'+siblings.length+' views</span></div><div class="view-tabs">'+siblings.map(v=>link(href(route.page,v),v.name,v.slug===route.view.slug?"active":"")).join("")+'</div><div class="view-content"><div class="content-placeholder"><span class="placeholder-icon">◇</span><h2>'+route.view.name+'</h2><p>This View is registered and routable. Its content is intentionally empty because Notion does not prescribe content or components for this View.</p></div></div></section>';
    }
    document.title=route.root?"3B TECH HUB":route.notFound?"Not Found":route.page.name+" · "+route.view.name+" | 3B TECH HUB";
  }
  document.addEventListener("click",e=>{const a=e.target.closest("a[data-route]");if(!a)return;const url=new URL(a.href);if(url.origin!==location.origin)return;e.preventDefault();history.pushState({},"",url.pathname);render();window.scrollTo(0,0)});
  window.addEventListener("popstate",render);render();
})();