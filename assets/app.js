(() => {
  const pages = [
    {name:"Home",slug:"home",id:"4426156ae4b381d68d7ee7c5aef0b823"},
    {name:"Content",slug:"content",id:"4426156ae4b381d7a26efb1c7a98ea37"},
    {name:"Account",slug:"account",id:"4426156ae4b38174acadfb89458842f1"},
    {name:"Administration",slug:"administration",id:"4426156ae4b3811ca120f9a0d69cd348"},
    {name:"Customization",slug:"customization",id:"4426156ae4b3811798cee00584e48ca0"},
    {name:"Preferences",slug:"preferences",id:"4426156ae4b3818c961df185cb3e00af"},
    {name:"Settings",slug:"settings",id:"4426156ae4b38196a5b2decb4a20ce2f"},
    {name:"Media",slug:"media",id:"4426156ae4b3814c9f30fba3e1b36d94}
  ];
  const views = [
    ["Account","Sign-In",1],["Account","Sign Up",2],["Account","Profile",3],
    ["Administration","User",1],["Administration","Role",2],["Administration","Permission",3],
    ["Content","Service",1],["Content","Product",2],["Content","Technician",3],["Content","Workshop",4],
    ["Customization","Color",1],
    ["Home","Overview",1],["Home","Service",2],["Home","Product",3],["Home","Technician",4],["Home","Workshop",5],["Home","Gallery",6],
    ["Media","Image",1],["Media","Video",2],["Media","Icon",3],["Media","File",4],
    ["Preferences","Region",1],["Preferences","Language",2],["Preferences","Theme",3],
    ["Settings","Brand",1],["Settings","Navigation",2],["Settings","Notification",3],["Settings","Header",4],["Settings","Footer",5],["Settings","Activity",6]
  ].map(([page,name,order]) => ({page,name,slug:slugify(name),order}));
  function slugify(value){return value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
  const header=document.getElementById("header-shell"), body=document.getElementById("body-shell"), footer=document.getElementById("footer-shell");
  const rootPath="/";
  function href(page,view){return page?"/"+page.slug+"/"+view.slug:"/"}
  function current(){
    const parts=location.pathname.split("/").filter(Boolean);
    if(parts.length<2)return {root:true};
    const page=pages.find(p=>p.slug===parts[0]); const view=views.find(v=>v.page===page?.name&&v.slug===parts[1]);
    return page&&view?{page,view}:{notFound:true};
  }
  function link(path,label,extra=""){return '<a class="'+extra+'" href="'+path+'" data-route>'+label+'</a>'}
  function renderNavigation(){
    return '<details class="nav-menu"><summary aria-label="Open navigation">☰ <span>Navigation</span></summary><nav class="nav-panel"><div class="nav-heading">Pages and Views</div>'+pages.map(p=>{
      const pv=views.filter(v=>v.page===p.name).sort((a,b)=>a.order-b.order);
      return '<section class="nav-group"><div class="nav-page">'+link(href(p),p.name)}</div>'+pv.map(v=>link(href(p,v),v.name,"nav-view")).join("")+'</section>';
    }).join("")+'</nav></details>';
  }
  function renderShells(){
    header.innerHTML='<div class="header-inner"><a class="brand" href="/" data-route><span class="brand-mark">3B</span><span>TECH HUB</span></a><div class="header-actions">'+renderNavigation()+'</div></div>';
    footer.innerHTML='<div class="footer-inner"><span>3B TECH HUB</span><span>Independent entities · Neutral slots</span></div>';
  }
  function render(){
    renderShells(); const route=current();
    if(route.root){
      body.innerHTML='<section class="page-root"><div class="eyebrow">APPLICATION ROOT</div><h1>3B TECH HUB</h1><p class="lead">A flexible application structure built from independent Pages, Views, Components, Areas and Shells.</p><div class="root-grid">'+pages.map(p=>'<article class="page-card"><div class="card-top"><span class="card-dot"></span><span>'+views.filter(v=>v.page===p.name).length+' views</span></div><h2>'+p.name+'</h2><p>Independent Page</p>'+link(href(p,views.filter(v=>v.page===p.name).sort((a,b)=>a.order-b.order)[0]),"Open default view","card-link")+'</article>').join("")+'</div></section>';
    } else if(route.notFound){
      body.innerHTML='<section class="empty-state"><div class="eyebrow">404</div><h1>Page not found</h1><p>This route does not match a registered Page and View.</p>'+link("/","Return to root","primary-link")+'</section>';
    } else {
      const siblings=views.filter(v=>v.page===route.page.name).sort((a,b)=>a.order-b.order);
      body.innerHTML='<section class="view-page"><div class="breadcrumbs">'+link("/","Root")+" / "+link(href(route.page,siblings[0]),route.page.name)+" / <span>"+route.view.name+"</span></div><div class="view-heading"><div><div class="eyebrow">'+route.page.name.toUpperCase()+' · VIEW '+route.view.order+'</div><h1>'+route.view.name+'</h1><p class="lead">An independent View within the '+route.page.name+' Page.</p></div><span class="view-count">'+siblings.length+' views</span></div><div class="view-tabs">'+siblings.map(v=>link(href(route.page,v),v.name,v.slug===route.view.slug?"active":"")).join("")+'</div><div class="view-content"><div class="content-placeholder"><span class="placeholder-icon">◇</span><h2>'+route.view.name+'</h2><p>This View is registered and routable. Its content is intentionally empty because Notion does not prescribe content or components for this View.</p></div></div></section>';
    }
    document.title=route.root?"3B TECH HUB":route.notFound?"Not Found":route.page.name+" · "+route.view.name+" | 3B TECH HUB";
  }
  document.addEventListener("click",e=>{const a=e.target.closest("a[data-route]");if(!a)return;const url=new URL(a.href);if(url.origin!==location.origin)return;e.preventDefault();history.pushState({}, "",url.pathname);render();window.scrollTo(0,0);});
  window.addEventListener("popstate",render); render();
})();