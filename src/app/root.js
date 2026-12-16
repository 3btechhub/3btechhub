import { supabase, setClientRegion } from '../services/supabase/client.js';
import { signIn, signUp, signOut } from '../services/supabase/auth.js';
import { createPrivateUrl } from '../services/supabase/storage.js';
import { insertRow, updateRow, deleteRow } from '../services/supabase/database.js';
import { translate as tr } from '../locales/i18n.js';
import { currentRoute, navigate, normalizeInternalRoute, resolveRoutePath } from '../functions/routing/index.js';
import { resolveTargetAccess, canOpenPage } from '../functions/authorization/index.js';
import { hasPermission } from '../functions/permission/index.js';
import { slugify, escapeText as escapeUtility, validateMedia } from '../functions/utilities/index.js';
import { normalizeVisibility } from '../functions/visibility/index.js';
import { moduleContentRelation, contentRelation } from '../functions/relation/index.js';
import { recentActivities } from '../functions/activities/index.js';
import { notificationRecord } from '../functions/notification/index.js';
import { renderField } from '../elements/input.js';
import { renderItemCard } from '../components/cards/item-card.js';
import { renderVisibilityChecklist } from '../components/forms/visibility-checklist.js';
import { renderHeader } from '../layouts/header/index.js';
import { renderBody } from '../layouts/body/index.js';
import { renderFooter } from '../layouts/footer/index.js';
import { renderNavigationMenu } from '../layouts/navigation/index.js';
import { renderIntroViewer } from '../components/viewers/index.js';
import { renderWebsiteTitleViewer } from '../components/viewers/website-title.js';
import { renderNotificationList } from '../components/notifications/index.js';
import { renderNotificationToast } from '../components/notifications/toast.js';
import { renderActivityRows } from '../components/lists/index.js';
import { canCreate } from '../components/creators/index.js';
import { renderJsonEditor } from '../components/editors/index.js';
import { renderManagementRow } from '../components/management/index.js';
import { startLifecycle } from './lifecycle.js';
import { application } from '../configuration/application.js';
import { pageNames, pageDefinitions, layoutDefinitions } from '../pages/index.js';
import { regions, languages, themes, colorModes, defaultLanguageByRegion } from '../configuration/preferences.js';

const state = {
  session:null,user:null,profile:null,role:'Visitor',permissions:new Set(),region:'GLOBAL',accessDenied:false,
  language:localStorage.getItem('3b-language') || 'en',
  theme:localStorage.getItem('3b-theme') || 'classic',
  colorMode:localStorage.getItem('3b-color-mode') || 'system',
  settings:null,standardStyle:null,logoUrl:null,regionRows:[],languageRows:[],themeRows:[],iconUrls:new Map(),notifications:[],menuOpen:false,notificationsOpen:false,notificationActivities:[],toast:null,lifecycleCleanup:null,route:currentRoute(),
  pageTitle:'Home',logoStep:'3',busy:false
};
const appRoot = document.documentElement;
const t = key => tr(state.language,key);
const esc = escapeUtility;
const attr = esc;
const slugifyValue = slugify;
const pageKey = page => ({'sign-in':'signIn','sign-up':'signUp','not-found':'notFound','permission-denied':'denied'}[page] || page);
const pageLabel = page => pageDefinitions.find(record=>record.route===page)?.name || t(pageKey(page)) || page;
const pendingRouteKey = '3b-pending-protected-route';
const lastAuthorizedRouteKey = '3b-last-authorized-route';
function rememberPendingRoute(route){
  sessionStorage.setItem(pendingRouteKey,route.path||route.page);
}
function consumePendingRoute(){
  const path=sessionStorage.getItem(pendingRouteKey)||'';
  sessionStorage.removeItem(pendingRouteKey);
  return normalizeInternalRoute(path,pageNames)||'';
}
const roleLabel = name => t(String(name||'').toLowerCase()) || name || '';
const notify = message => { const note=notificationRecord(message);state.notifications=[note,...(state.notifications||[])].slice(0,10);state.toast=message;renderShell();setTimeout(()=>{state.toast=null;renderShell();},3600); };
const canDo = key => hasPermission(state.permissions,key,state.role);
const safeErrorMessage = error => {
  const message=String(error?.message||'');
  const known=[t('notAllowed'),t('mediaSourceRequired'),t('mediaFormatError'),t('logoFormatError'),t('sourceModuleRequired'),t('sourceContentRequired'),t('requestFailed')];
  if(known.includes(message))return message;
  if(error?.code==='42501')return t('notAllowed');
  return t('requestFailed');
};
const currentBase = () => document.querySelector('meta[name="base-path"]')?.content || application.basePath;
const availableLanguages=()=>state.languageRows?.length?state.languageRows:languages;
const availableThemes=()=>state.themeRows?.length?state.themeRows:themes.map(code=>({code,name:code}));

function applyPreferences(){
  document.documentElement.dataset.theme=state.theme;
  document.documentElement.dataset.colorMode=state.colorMode;
  const direction=availableLanguages().find(language=>language.code===state.language)?.direction||'ltr';
  appRoot.style.setProperty('--content-direction',direction);
  document.documentElement.lang=state.language;
  document.documentElement.dir=direction;
}
async function loadThemeValues(){
  applyPreferences();
  const [{data:themeData},{data:styleData}]=await Promise.all([
    supabase.from('theme').select('variables').eq('code',state.theme).maybeSingle(),
    supabase.from('style').select('slug,style_values').eq('slug','standard-style').maybeSingle()
  ]);
  if(themeData?.variables)for(const [key,value] of Object.entries(themeData.variables))document.documentElement.style.setProperty(key,value);
  state.standardStyle=styleData?.style_values||null;
  if(styleData?.slug)document.documentElement.dataset.standardStyle=styleData.slug;
  if(styleData?.style_values?.zIndex){
    for(const [key,value] of Object.entries(styleData.style_values.zIndex))document.documentElement.style.setProperty('--z-'+key,value);
  }
  if(Number.isFinite(Number(styleData?.style_values?.disabledOpacity)))document.documentElement.style.setProperty('--opacity-disabled',String(styleData.style_values.disabledOpacity));
}
async function loadIdentity(){
  const {data:{session}}=await supabase.auth.getSession();
  state.session=session; state.user=session?.user || null; state.profile=null; state.role='Visitor'; state.permissions=new Set();
  if(!state.user){state.region='GLOBAL';setClientRegion('GLOBAL');return;}
  const savedRegion=localStorage.getItem('3b-region');
  if(savedRegion){state.region=savedRegion;setClientRegion(savedRegion,{persist:true});}
  else if(state.settings?.default_region){state.region=state.settings.default_region;setClientRegion(state.region,{persist:true});}
  else{state.region='GLOBAL';setClientRegion('GLOBAL');}
  const {data:profile}=await supabase.from('profile').select('id,email,name').eq('id',state.user.id).maybeSingle();
  state.profile=profile||null;
  const {data:roles}=await supabase.from('user_role').select('role_id,role:role_id(name)').eq('user_id',state.user.id);
  const roleRows=(roles||[]).map(x=>x.role?.name).filter(Boolean);
  state.role=roleRows.includes('Owner')?'Owner':roleRows.includes('Admin')?'Admin':roleRows.includes('Member')?'Member':'Visitor';
  const roleIds=(roles||[]).map(x=>x.role_id);
  if(roleIds.length){
    const {data:grants}=await supabase.from('role_permission').select('permission:permission_id(permission_key)').in('role_id',roleIds);
    state.permissions=new Set((grants||[]).map(x=>x.permission?.permission_key).filter(Boolean));
  }
}
async function loadSettings(){
  const {data}=await supabase.from('website_info').select('*').limit(1).maybeSingle();
  state.settings=data || {title:'3B TECH HUB',name:'3B TECH HUB',page_title:'3B TECH HUB',website_intro:''};
  if(!localStorage.getItem('3b-language'))state.language=(state.regionRows||regions).find(x=>x.code===state.region)?.default_language_code||state.settings.default_language||defaultLanguageByRegion[state.region]||'en';
  if(!localStorage.getItem('3b-theme'))state.theme=state.settings.default_theme||'classic';
  state.logoUrl=null;
  if(state.settings.logo_path){
    state.logoUrl=await createPrivateUrl(supabase,'branding',state.settings.logo_path);
  }
}
async function loadNotificationActivities(){
  const {data,error}=await supabase.from('notification').select('id,title,message,sent_at,created_at').eq('status','sent').order('sent_at',{ascending:false}).limit(10);
  state.notificationActivities=error?[]:(data||[]);
}
async function loadRegions(){
  const {data}=await supabase.from('region').select('code,name,parent_code,default_language_code,is_permanent').order('name');
  state.regionRows=data||regions;
}
async function loadLanguages(){
  const {data}=await supabase.from('language').select('code,name,direction,is_permanent').order('name');
  state.languageRows=data||languages;
}
async function loadThemes(){
  const {data}=await supabase.from('theme').select('code,name,is_permanent').order('name');
  state.themeRows=data||themes.map(code=>({code,name:code}));
}
async function loadIconUrls(){
  const {data}=await supabase.from('icon').select('id,file_path');
  const pairs=await Promise.all((data||[]).map(async icon=>{
    const signedUrl=await createPrivateUrl(supabase,'icons',icon.file_path);
    return [icon.id,signedUrl||''];
  }));
  state.iconUrls=new Map(pairs.filter(x=>x[1]));
}
function shell(){
  return `
  <div class="root-shell">
    ${renderHeader({websiteTitle:state.settings?.title||'3B TECH HUB',pageTitle:state.pageTitle||'Home',logoUrl:state.logoUrl,logoStep:state.logoStep,notificationsOpen:state.notificationsOpen,escapeText:esc})}
    <div class="viewport-area">
      ${renderBody('')}
    </div>
    ${renderFooter({menuOpen:state.menuOpen,websiteTitle:state.settings?.title||'3B TECH HUB'})}
    ${state.menuOpen ? renderNavigationMenu({items:pageDefinitions.filter(record=>canOpenPage(state.role,record.route,state.permissions)&&!(state.user&&['sign-in','sign-up','reset-password'].includes(record.route))).sort((a,b)=>{const order={home:0,profile:1};return (order[a.route]??2)-(order[b.route]??2)||a.name.localeCompare(b.name);}).map(record=>({label:record.name,path:record.route}))}) : ''}
    ${state.notificationsOpen ? renderNotificationList({notifications:state.notificationActivities,title:t('notifications'),escapeText:esc,language:state.language}) :''}
    ${renderNotificationToast({message:state.toast,escapeText:esc})}
  </div>`;
}
function renderShell(){
  const app=document.getElementById('app');
  const previousBody=app.querySelector('#page-body')?.innerHTML;
  app.innerHTML=shell();
  const nextBody=app.querySelector('#page-body');
  if(nextBody && previousBody!==undefined) nextBody.innerHTML=previousBody;
  bindEvents();
}
function bindEvents(){
  const root=document.getElementById('app');
  root.onclick=async e=>{
    if(state.menuOpen && !e.target.closest('.floating-menu') && !e.target.closest('[data-action="navigation"]')){state.menuOpen=false;renderShell();}
    if(state.notificationsOpen && !e.target.closest('.notification-panel') && !e.target.closest('[data-action="notifications"]'))state.notificationsOpen=false;
    const routeLink=e.target.closest('[data-route]');
    if(routeLink){e.preventDefault();state.menuOpen=false;state.notificationsOpen=false;navigate(routeLink.dataset.route);return;}
    const action=e.target.closest('[data-action]')?.dataset.action;
    if(action==='notifications'){state.notificationsOpen=!state.notificationsOpen;state.menuOpen=false;if(state.notificationsOpen)await loadNotificationActivities();renderShell();return;}
    if(action==='navigation'){state.menuOpen=!state.menuOpen;state.notificationsOpen=false;renderShell();return;}
    if(action==='account'){state.menuOpen=false;navigate(state.user?'profile':'sign-in');return;}
    if(action==='sign-out'){await supabase.auth.signOut();await loadIdentity();notify(t('signOut'));navigate('');return;}
    if(action==='back-home'){state.menuOpen=false;navigate('');return;}
    if(action==='delete-content')await deleteContent(e.target.closest('[data-id]')?.dataset.id);
    if(action==='delete-module')await deleteModule(e.target.closest('[data-id]')?.dataset.id);
    if(action==='grant-role')await assignRole(e.target.closest('[data-user]')?.dataset.user,e.target.closest('[data-user]')?.dataset.role);
    if(action==='delete-role')await deleteRecord('role',e.target.closest('[data-id]')?.dataset.id,'role.delete');
    if(action==='delete-permission')await deleteRecord('permission',e.target.closest('[data-id]')?.dataset.id,'permission.delete');
    if(action==='unassign-permission')await unassignPermission(e.target.closest('[data-role]')?.dataset.role,e.target.closest('[data-role]')?.dataset.permission);
    if(action==='delete-relation')await deleteRecord('relation',e.target.closest('[data-id]')?.dataset.id,'relation.delete');
    if(action==='delete-photo')await deleteMedia('photo',e.target.closest('[data-id]')?.dataset.id);
    if(action==='delete-video')await deleteMedia('video',e.target.closest('[data-id]')?.dataset.id);
    if(action==='delete-gallery-media')await deleteRecord('gallery_media',e.target.closest('[data-id]')?.dataset.id,'relation.delete');
    if(action==='send-notification'){
      const id=e.target.closest('[data-id]')?.dataset.id;
      if(!canDo('notification.send')){notify(t('notAllowed'));return;}
      const {error}=await supabase.rpc('send_notification',{p_notification_id:id});
      if(error)notify(safeErrorMessage(error));else notify(t('send'));
      await renderPage();
    }
    if(action==='delete-icon')await deleteIcon(e.target.closest('[data-id]')?.dataset.id);
    if(action==='delete-style')await deleteRecord('style',e.target.closest('[data-id]')?.dataset.id,'style.delete');
    if(action==='delete-region')await deleteRegion(e.target.closest('[data-code]')?.dataset.code);
    if(action==='remove-logo')await removeLogo();
  };
  root.onchange=async e=>{
    if(e.target.matches('select[name="media_kind"]')){
      const form=e.target.closest('form'),mediaSelect=form?.querySelector('select[name="media_id"]');
      if(mediaSelect){const options=[...mediaSelect.options];options.forEach(option=>{option.hidden=option.dataset.kind!==e.target.value;});const first=options.find(option=>option.dataset.kind===e.target.value);if(first)mediaSelect.value=first.value;}
    }
    if(e.target.matches('[data-field-profile]')){
      const form=e.target.closest('form'),profile=e.target.value;
      form.querySelectorAll('[data-profile-fields]').forEach(group=>{
        const active=group.dataset.profileFields===profile;
        group.hidden=!active;
        group.querySelectorAll('input').forEach(input=>input.disabled=!active);
      });
    }
    const kind=e.target.dataset.preference;
    if(!kind)return;
    const value=e.target.value;
    if(kind==='region'){state.region=value;setClientRegion(value,{persist:Boolean(state.user)});state.language=(state.regionRows||regions).find(x=>x.code===value)?.default_language_code||defaultLanguageByRegion[value]||'en';localStorage.setItem('3b-language',state.language);await loadSettings();await loadIdentity();await loadThemeValues();state.lifecycleCleanup?.();state.lifecycleCleanup=startLifecycle(supabase,{render,loadIdentity,rotateHeader,notify,getUserId:()=>state.user?.id,onNotification:async note=>{await loadNotificationActivities();if(state.notificationActivities.some(item=>item.id===note.id))notify(note.title||t('notifications'));}});await render();}
    if(kind==='language'){state.language=value;localStorage.setItem('3b-language',value);applyPreferences();renderShell();await renderPage();}
    if(kind==='theme'){state.theme=value;localStorage.setItem('3b-theme',value);await loadThemeValues();renderShell();await renderPage();}
    if(kind==='colorMode'){state.colorMode=value;localStorage.setItem('3b-color-mode',value);applyPreferences();renderShell();await renderPage();}
  };
  root.onsubmit=async e=>{if(!e.target.matches('form[data-form]'))return;e.preventDefault();await handleForm(e.target);};
}
const field=(...args)=>renderField(...args);
function empty(message=t('noData')){return `<div class="empty-state">${esc(message)}</div>`;}
function itemCard(item,path){
  const iconUrl=item.icon_id?state.iconUrls?.get(item.icon_id):null;
  return renderItemCard({item,path,basePath:currentBase(),escapeText:esc,iconUrl});
}
async function getModules(){
  const {data,error}=await supabase.from('module').select('id,name,title,slug,description,icon_id').order('title');
  if(error)throw error;state.modules=data||[];return state.modules;
}
async function contentForModule(moduleId){
  const {data:rels,error}=await supabase.from('relation').select('target_content_id').eq('source_module_id',moduleId);
  if(error)throw error;
  const ids=(rels||[]).map(x=>x.target_content_id);
  if(!ids.length)return [];
  const {data,error:contentError}=await supabase.from('content').select('id,name,title,slug,description,location,map_url,phone_number,whatsapp_link,icon_id,allowed_roles,allowed_regions').in('id',ids).order('title');
  if(contentError)throw contentError;return data||[];
}
async function relatedContent(contentId){
  const {data:rels,error}=await supabase.from('relation').select('target_content_id').eq('source_content_id',contentId);
  if(error)throw error;
  const ids=(rels||[]).map(x=>x.target_content_id);if(!ids.length)return [];
  const {data,error:contentError}=await supabase.from('content').select('id,name,title,slug,description,icon_id,allowed_roles,allowed_regions').in('id',ids).order('title');
  if(contentError)throw contentError;return data||[];
}
function contentVisible(item){
  const roles=item.allowed_roles||['Visitor'];
  const regions=item.allowed_regions||['GLOBAL'];
  return (state.role==='Owner'||roles.includes(state.role))&&(regions.includes('GLOBAL')||regions.includes(state.region));
}
async function listLayoutPage(categorySlug){
  const modules=await getModules();
  if(!categorySlug){
    state.pageTitle='List';
    return `<h1 class="page-heading">${esc(pageLabel('home'))}</h1><section class="surface"><div class="grid-cards">${modules.map(module=>itemCard(module,`list/${module.slug}`)).join('')||empty()}</div></section>`;
  }
  const module=modules.find(item=>item.slug===categorySlug);
  if(!module)return pageContentFor('not-found');
  state.pageTitle=module.title;
  const items=(await contentForModule(module.id)).filter(contentVisible);
  return `<h1 class="page-heading">${esc(module.title)}</h1><section class="surface"><div class="grid-cards">${items.map(item=>itemCard(item,`detail/${item.slug}`)).join('')||empty()}</div></section>`;
}
async function detailLayoutPage(itemSlug){
  const {data:item,error}=await supabase.from('content').select('id,name,title,slug,description,location,map_url,phone_number,whatsapp_link,icon_id,allowed_roles,allowed_regions').eq('slug',itemSlug).maybeSingle();
  if(error)throw error;
  if(!item||!contentVisible(item))return pageContentFor('not-found');
  state.pageTitle=item.title;
  const related=(await relatedContent(item.id)).filter(contentVisible);
  return `<h1 class="page-heading">${esc(item.title)}</h1><section class="surface">${item.description?`<p>${esc(item.description)}</p>`:''}${item.location?`<p>${esc(item.location)}</p>`:''}${item.phone_number?`<p>${esc(item.phone_number)}</p>`:''}</section>${related.length?`<section class="surface"><h2>${t('relatedContent')}</h2><div class="grid-cards">${related.map(content=>itemCard(content,`detail/${content.slug}`)).join('')}</div></section>`:''}`;
}
async function homepagePage(){
  const modules=await getModules();
  const bySlug=new Map(modules.map(m=>[m.slug,m]));
  const load=async slug=>{const module=bySlug.get(slug);if(!module)return [];return (await contentForModule(module.id)).filter(contentVisible);};
  const [products,services,workshops,technicians,contacts,galleries]=await Promise.all([
    load('product'),load('service'),load('workshop'),load('technician'),load('contact'),load('gallery')
  ]);
  const section=(title,items,path)=>'<section class="surface"><h2>'+esc(title)+'</h2>'+(items.length?(path?'<div class="grid-cards">'+items.map(item=>itemCard(item,path+'/'+item.slug)).join('')+'</div>':items.map(item=>'<div class="list-row"><strong>'+esc(item.title)+'</strong><small class="muted">'+esc(item.description||'')+'</small></div>').join('')):empty())+'</section>';
  const intro=renderIntroViewer({title:state.settings?.title||'3B TECH HUB',intro:state.settings?.website_intro||'',escapeText:esc});
  return '<div class="homepage-intro">'+intro+'</div>'+
    '<section class="surface"><h2>What We Do</h2><p>Buy · Sell · Repair · Install</p></section>'+
    section('Related Products',products,'product-detail')+
    section('Our Services',services,'service-detail')+
    section('Our Products',products,'product-detail')+
    section('Workshops',workshops,'workshop-detail')+
    section('Technicians',technicians,'technician-detail')+
    section('Contacts',contacts,null)+
    section('Gallery',galleries,'gallery-detail');
}
async function catalogManagementPage(moduleSlug,title){
  const modules=await getModules();
  const module=modules.find(item=>item.slug===moduleSlug);
  if(!module)return '<h1 class="page-heading">'+esc(title)+'</h1>'+empty();
  const items=(await contentForModule(module.id)).filter(contentVisible);
  const extra=moduleSlug==='workshop'?field(t('location'),'location')+field(t('mapUrl'),'map_url','url'):moduleSlug==='technician'?field(t('phoneNumber'),'phone_number','tel')+field(t('whatsappUrl'),'whatsapp_link','url'):'';
  const rows=items.map(item=>'<div class="list-row"><span><strong>'+esc(item.title)+'</strong><small class="muted"> / '+esc(item.slug)+'</small><p class="muted">'+esc(item.description||'')+'</p></span>'+(canDo('content.delete')?'<button class="danger-button" data-action="delete-content" data-id="'+attr(item.id)+'">'+t('delete')+'</button>':'')+'</div>').join('');
  const creator=canDo('content.create')?'<form class="form-grid" data-form="create-module-content"><input type="hidden" name="module_id" value="'+attr(module.id)+'">'+field(t('name'),'name','text',true)+field(t('title'),'title','text',true)+field(t('slug'),'slug','text',true)+field(t('description'),'description')+extra+'<button class="primary-button">'+t('create')+'</button></form>':'';
  return '<h1 class="page-heading">'+esc(title)+'</h1><section class="surface">'+(rows||empty())+creator+'</section>';
}
async function catalogPage(moduleSlug,title,destination){
  const modules=await getModules();
  const module=modules.find(item=>item.slug===moduleSlug);
  const items=module?(await contentForModule(module.id)).filter(contentVisible):[];
  const content=items.length?(destination?'<div class="grid-cards">'+items.map(item=>itemCard(item,destination+'/'+item.slug)).join('')+'</div>':items.map(item=>'<div class="list-row"><strong>'+esc(item.title)+'</strong><small class="muted">'+esc(item.description||'')+'</small></div>').join('')):empty();
  return '<h1 class="page-heading">'+esc(title)+'</h1><section class="surface">'+content+'</section>';
}
async function detailCatalogPage(moduleSlug,title,itemSlug=''){
  const modules=await getModules();
  const module=modules.find(item=>item.slug===moduleSlug);
  if(!module)return '<h1 class="page-heading">'+esc(title)+'</h1>'+empty();
  const items=(await contentForModule(module.id)).filter(contentVisible);
  if(!itemSlug)return catalogPage(moduleSlug,title,moduleSlug+'-detail');
  const item=items.find(record=>record.slug===itemSlug);
  if(!item)return pageContentFor('not-found');
  let media='';
  if(moduleSlug==='gallery'){
    const [{data:photos},{data:videos},{data:links}]=await Promise.all([
      supabase.from('photo').select('id,title,file_path,external_url').order('title'),
      supabase.from('video').select('id,title,file_path,external_url').order('title'),
      supabase.from('gallery_media').select('id,photo_id,video_id').eq('gallery_content_id',item.id).order('created_at')
    ]);
    const mediaRows=await Promise.all((links||[]).map(async link=>{
      if(link.photo_id){
        const photo=(photos||[]).find(row=>row.id===link.photo_id);if(!photo)return '';
        const url=photo.file_path?await createPrivateUrl(supabase,'photos',photo.file_path):photo.external_url;
        return url?'<img class="media-thumb" src="'+attr(url)+'" alt="'+attr(photo.title)+'" loading="lazy">':'';
      }
      const video=(videos||[]).find(row=>row.id===link.video_id);if(!video)return '';
      const url=video.file_path?await createPrivateUrl(supabase,'videos',video.file_path):video.external_url;
      return url?'<video class="media-thumb" controls preload="metadata" src="'+attr(url)+'"></video>':'';
    }));
    media=mediaRows.join('');
  }
  return '<h1 class="page-heading">'+esc(title)+'</h1><section class="surface"><h2>'+esc(item.title)+'</h2><p>'+esc(item.description||'')+'</p>'+
    (item.location?'<p>'+esc(item.location)+'</p>':'')+(item.phone_number?'<p>'+esc(item.phone_number)+'</p>':'')+
    (item.map_url?'<p><a href="'+attr(item.map_url)+'" target="_blank" rel="noopener">Map</a></p>':'')+
    (media?'<div class="grid-cards">'+media+'</div>':'')+'</section>';
}
async function profilePage(){
  return '<h1 class="page-heading">'+esc(pageLabel('profile'))+'</h1><section class="surface">'+
    '<div class="list-row"><span>'+t('email')+'</span><strong>'+esc(state.user?.email||'')+'</strong></div>'+
    '<div class="list-row"><span>'+t('role')+'</span><span class="badge-text">'+esc(state.role)+'</span></div>'+
    '<form class="form-grid" data-form="update-profile">'+field(t('name'),'name','text',true,state.profile?.name||state.user?.user_metadata?.name||'')+'<button class="primary-button">'+t('save')+'</button></form>'+
    '<div class="actions"><button class="secondary-button" data-action="sign-out">'+t('signOut')+'</button></div></section>';
}
async function pageContent(){
  const {page,slug}=state.route;
  state.pageTitle=pageLabel(page);
  if(state.accessDenied)return '';
  if(page==='home')return await homepagePage();
  if(page==='sign-in')return '<h1 class="page-heading">'+t('signIn')+'</h1><section class="surface"><p class="muted">'+t('emailPassword')+'</p><form class="form-grid" data-form="sign-in">'+field(t('email'),'email','email',true)+field(t('password'),'password','password',true)+'<button class="primary-button" type="submit">'+t('signInAction')+'</button></form><p class="muted">'+t('signupInfo')+' <a href="'+attr(currentBase()+'sign-up')+'" data-route="sign-up"><u>'+t('signUp')+'</u></a> · <a href="'+attr(currentBase()+'reset-password')+'" data-route="reset-password"><u>Reset Password</u></a></p></section>';
  if(page==='sign-up')return '<h1 class="page-heading">'+t('signUp')+'</h1><section class="surface"><form class="form-grid" data-form="sign-up">'+field(t('name'),'name','text',true)+field(t('email'),'email','email',true)+field(t('password'),'password','password',true)+'<button class="primary-button" type="submit">'+t('signUpAction')+'</button></form><p class="muted"><a href="'+attr(currentBase()+'sign-in')+'" data-route="sign-in"><u>'+t('signIn')+'</u></a></p></section>';
  if(page==='reset-password')return '<h1 class="page-heading">'+esc(pageLabel(page))+'</h1><section class="surface">'+(state.session?.user?'<form class="form-grid" data-form="reset-password-update">'+field(t('password'),'password','password',true)+'<button class="primary-button" type="submit">Update Password</button></form>':'<form class="form-grid" data-form="reset-password">'+field(t('email'),'email','email',true)+'<button class="primary-button" type="submit">Send reset link</button></form>')+'</section>';
  if(page==='profile')return await profilePage();
  if(page==='dashboard')return await dashboardPage();
  if(page==='activity-log')return await activitiesPage();
  if(page==='notification')return await notificationManagementPage();
  if(['user','role','permission'].includes(page))return await administrationPage();
  if(['theme','color'].includes(page))return await customizationPage();
  if(['region','language'].includes(page))return await preferencePage();
  if(page==='brand')return await settingsPage()+await mediaManagementPage();
  if(page==='navigation')return await settingsPage();
  if(page==='relation')return await contentManagementPage('relation');
  if(page==='gallery')return await photoVideoManagementLayouts()+await contentManagementPage('all');
  if(['service','product','workshop','technician'].includes(page))return await catalogManagementPage(page,pageLabel(page));
  if(page==='service-list')return await catalogPage('service','Service List','service-detail');
  if(page==='product-list')return await catalogPage('product','Product List','product-detail');
  if(page==='workshop-list')return await catalogPage('workshop','Workshop List','workshop-detail');
  if(page==='technician-list')return await catalogPage('technician','Technician List','technician-detail');
  if(page==='gallery-grid')return await catalogPage('gallery','Gallery Grid','gallery-detail');
  if(page==='contact')return await catalogPage('contact','Contact',null);
  if(['service-detail','product-detail','workshop-detail','technician-detail','gallery-detail'].includes(page)){
    const moduleSlug=page.replace('-detail','');
    return await detailCatalogPage(moduleSlug,pageLabel(page),slug||'');
  }
  if(page==='not-found')return pageContentFor('not-found');
  if(page==='permission-denied')return pageContentFor('permission-denied');
  if(pageDefinitions.some(record=>record.route===page))return '<section class="surface"><h1 class="page-heading">'+esc(pageLabel(page))+'</h1></section>';
  return pageContentFor('not-found');
}
function pageContentFor(page){
  const title=page==='not-found'?t('notFound'):t('denied');
  const message=page==='not-found'?'The requested page or route does not exist.':t('notAllowed');
  const lastPath=page==='permission-denied'?normalizeInternalRoute(sessionStorage.getItem(lastAuthorizedRouteKey)||'',pageNames):'';
  const lastPage=lastPath.startsWith('list')||lastPath.startsWith('detail')?'home':lastPath.split('/')[0];
  const canReturn=Boolean(lastPath&&lastPath!=='home'&&canOpenPage(state.role,lastPage,state.permissions));
  const returnAction=canReturn?`<button class="secondary-button" data-route="${attr(lastPath)}">${esc(pageLabel(lastPage))}</button>`:'';
  return `<section class="surface empty-state"><h1 class="page-heading">${esc(title)}</h1><p>${esc(message)}</p><div class="actions"><button class="primary-button" data-action="back-home">${t('backHome')}</button>${returnAction}</div></section>`;
}
async function dashboardPage(){
  const [database,storage,activity]=await Promise.all([
    supabase.from('website_info').select('id').limit(1),
    supabase.storage.from('icons').list('',{limit:1}),
    recentActivities(supabase,6)
  ]);
  const databaseHealthy=!database.error;
  const authHealthy=!!state.session?.user;
  const storageHealthy=!storage.error;
  const recent=activity.error?[]:(activity.data||[]);
  return `<h1 class="page-heading">${t('dashboard')}</h1>
  <section class="surface"><h2>${t('dashboardHealth')}</h2><div class="grid-cards">
    <div class="surface-muted"><small class="muted">${t('database')}</small><strong>${databaseHealthy?t('connected'):t('needsAttention')}</strong></div>
    <div class="surface-muted"><small class="muted">${t('authentication')}</small><strong>${authHealthy?t('connected'):t('needsAttention')}</strong></div>
    <div class="surface-muted"><small class="muted">${t('storage')}</small><strong>${storageHealthy?t('connected'):t('needsAttention')}</strong></div>
  </div></section>
  <section class="surface"><h2>${t('recentActivities')}</h2>${renderActivityRows(recent,state.language,esc)}</section>`;
}
async function renderGalleryMedia(contentId){
  const {data:links,error}=await supabase.from('gallery_media').select('id,photo_id,video_id').eq('gallery_content_id',contentId).order('created_at');
  if(error)throw error;
  const parts=[];
  for(const link of links||[]){
    if(link.photo_id){
      const {data:photo}=await supabase.from('photo').select('id,title,file_path,external_url').eq('id',link.photo_id).maybeSingle();
      if(!photo)continue;
      const url=photo.file_path?await createPrivateUrl(supabase,'photos',photo.file_path):photo.external_url;
      if(url)parts.push(`<img class="content-media" src="${attr(url)}" alt="${attr(photo.title)}" loading="lazy">`);
    }else if(link.video_id){
      const {data:video}=await supabase.from('video').select('id,title,file_path,external_url').eq('id',link.video_id).maybeSingle();
      if(!video)continue;
      const url=video.file_path?await createPrivateUrl(supabase,'videos',video.file_path):video.external_url;
      if(url){
        let embed=null;
        if(!video.file_path){
          try{
            const parsed=new URL(url);
            if(parsed.hostname==='youtu.be')embed='https://www.youtube-nocookie.com/embed/'+parsed.pathname.slice(1);
            else if(['youtube.com','www.youtube.com','m.youtube.com'].includes(parsed.hostname)){
              const videoId=parsed.searchParams.get('v')||parsed.pathname.match(/\/(?:shorts|embed)\/([^/?]+)/)?.[1];
              if(videoId)embed='https://www.youtube-nocookie.com/embed/'+videoId;
            }else if(parsed.hostname==='drive.google.com'){
              const driveId=parsed.pathname.match(/\/file\/d\/([^/]+)/)?.[1];
              if(driveId)embed='https://drive.google.com/file/d/'+driveId+'/preview';
            }
          }catch{}
        }
        parts.push(video.file_path?`<video class="content-media" controls preload="metadata" src="${attr(url)}"></video>`:embed?`<iframe class="content-media" src="${attr(embed)}" title="${attr(video.title)}" loading="lazy" allowfullscreen></iframe>`:`<a class="secondary-button" href="${attr(url)}" target="_blank" rel="noopener">${esc(video.title)}</a>`);
      }
    }
  }
  return parts.length?`<div class="gallery-media-grid">${parts.join('')}</div>`:'';
}
async function mediaManagementPage(){
  const [{data:icons},{data:modules},{data:contents}]=await Promise.all([
    supabase.from('icon').select('id,name,title,slug,file_path').order('title'),
    supabase.from('module').select('id,title,slug,icon_id').order('title'),
    supabase.from('content').select('id,title,slug,icon_id').order('title').limit(200)
  ]);
  const iconRows=icons||[];
  const iconOptions=`<option value="">${t('noIcon')}</option>`+iconRows.map(i=>`<option value="${i.id}">${esc(i.title)}</option>`).join('');
  const assignmentRows=[...(modules||[]).map(x=>({...x,entity_type:'module'})),...(contents||[]).map(x=>({...x,entity_type:'content'}))];
  return `<h1 class="page-heading">${esc(pageLabel('media'))}</h1>
  <section class="surface"><h2>SVG Icons</h2>${iconRows.map(i=>`<div class="list-row"><span>${esc(i.title)} <small class="muted">/${esc(i.slug)}</small></span><span class="actions"><span class="badge-text">SVG</span>${canDo('icon.update')?`<details class="edit-panel"><summary>${t('update')}</summary><form class="form-grid" data-form="update-icon"><input type="hidden" name="id" value="${i.id}">${field(t('name'),'name','text',true,i.name)}${field(t('title'),'title','text',true,i.title)}${field(t('slug'),'slug','text',true,i.slug)}<button class="secondary-button">${t('save')}</button></form></details>`:''}${canDo('icon.delete')?`<button class="danger-button" data-action="delete-icon" data-id="${i.id}">${t('delete')}</button>`:''}</span></div>`).join('')||empty()}
  ${canDo('icon.create')?`<form class="form-grid" data-form="upload-icon"><label class="field"><span>${t('name')}</span><input name="name" required></label><label class="field"><span>${t('title')}</span><input name="title" required></label><label class="field"><span>${t('slug')}</span><input name="slug" required></label><label class="field"><span>SVG</span><input type="file" name="file" accept="image/svg+xml,.svg" required></label><button class="primary-button">${t('upload')}</button></form>`:''}</section>
  <section class="surface"><h2>${t('assignIcon')}</h2>${assignmentRows.map(x=>`<form class="list-row" data-form="assign-icon"><input type="hidden" name="entity_type" value="${x.entity_type}"><input type="hidden" name="entity_id" value="${x.id}"><span>${esc(x.title)}</span><select name="icon_id">${iconOptions.replace(`value="${x.icon_id||''}"`,`value="${x.icon_id||''}" selected`)}</select><button class="secondary-button">${t('save')}</button></form>`).join('')||empty()}</section>`;
}
async function photoVideoManagementLayouts(kind=null){
  const [{data:photos},{data:videos}]=await Promise.all([
    supabase.from('photo').select('id,name,title,slug,description,file_path,external_url,size_bytes,mime_type,created_at').order('created_at',{ascending:false}),
    supabase.from('video').select('id,name,title,slug,description,file_path,external_url,size_bytes,mime_type,created_at').order('created_at',{ascending:false})
  ]);
  const photoRows=(await Promise.all((photos||[]).map(async v=>{
    const url=v.file_path?await createPrivateUrl(supabase,'photos',v.file_path):v.external_url;
    return `<div class="list-row"><span>${url?`<img class="media-thumb" src="${attr(url)}" alt="${attr(v.title)}" loading="lazy">`:''}<strong>${esc(v.title)}</strong><small class="muted"> / ${esc(v.slug)}</small></span><span class="actions">${canDo('photo.update')?`<details class="edit-panel"><summary>${t('update')}</summary><form class="form-grid" data-form="update-photo"><input type="hidden" name="id" value="${v.id}">${field(t('title'),'title','text',true,v.title)}${field(t('slug'),'slug','text',true,v.slug)}${field(t('description'),'description','text',false,v.description||'')}${field(t('externalUrl'),'external_url','url',false,v.external_url||'')}<button class="secondary-button">${t('save')}</button></form></details>`:''}${canDo('photo.delete')?`<button class="danger-button" data-action="delete-photo" data-id="${v.id}">${t('delete')}</button>`:''}</span></div>`;
  }))).join('');
  const videoRows=(await Promise.all((videos||[]).map(async v=>{
    const url=v.file_path?await createPrivateUrl(supabase,'videos',v.file_path):v.external_url;
    let preview='';
    if(url){
      if(v.file_path)preview=`<video class="media-thumb" src="${attr(url)}" controls preload="metadata"></video>`;
      else{
        let embed=null;
        try{const parsed=new URL(url);if(parsed.hostname==='youtu.be')embed='https://www.youtube-nocookie.com/embed/'+parsed.pathname.slice(1);else if(['youtube.com','www.youtube.com','m.youtube.com'].includes(parsed.hostname)){const videoId=parsed.searchParams.get('v')||parsed.pathname.match(/\/(?:shorts|embed)\/([^/?]+)/)?.[1];if(videoId)embed='https://www.youtube-nocookie.com/embed/'+videoId;}else if(parsed.hostname==='drive.google.com'){const driveId=parsed.pathname.match(/\/file\/d\/([^/]+)/)?.[1];if(driveId)embed='https://drive.google.com/file/d/'+driveId+'/preview';}}catch{}
        preview=embed?`<iframe class="media-thumb" src="${attr(embed)}" title="${attr(v.title)}" loading="lazy" allowfullscreen></iframe>`:`<a class="secondary-button" href="${attr(url)}" target="_blank" rel="noopener">${t('view')}</a>`;
      }
    }
    return `<div class="list-row"><span>${preview}<strong>${esc(v.title)}</strong><small class="muted"> / ${esc(v.slug)}</small></span><span class="actions">${canDo('video.update')?`<details class="edit-panel"><summary>${t('update')}</summary><form class="form-grid" data-form="update-video"><input type="hidden" name="id" value="${v.id}">${field(t('title'),'title','text',true,v.title)}${field(t('slug'),'slug','text',true,v.slug)}${field(t('description'),'description','text',false,v.description||'')}${field(t('externalUrl'),'external_url','url',false,v.external_url||'')}<button class="secondary-button">${t('save')}</button></form></details>`:''}${canDo('video.delete')?`<button class="danger-button" data-action="delete-video" data-id="${v.id}">${t('delete')}</button>`:''}</span></div>`;
  }))).join('');
  return `<section class="surface" ${!kind||kind==='photo'?'':'hidden'}><h2>${t('photo')}</h2>${photoRows}${canDo('photo.create')?`<form class="form-grid" data-form="create-photo">${field(t('title'),'title','text',true)}${field(t('slug'),'slug','text',true)}${field(t('description'),'description')}<label class="field"><span>${t('file')}</span><input type="file" name="file" accept="image/jpeg,image/png,image/webp,image/gif"></label>${field(t('externalUrl'),'external_url','url')}<button class="primary-button">${t('create')}</button></form>`:''}</section>
  <section class="surface" ${!kind||kind==='video'?'':'hidden'}><h2>${t('video')}</h2>${videoRows}${canDo('video.create')?`<form class="form-grid" data-form="create-video">${field(t('title'),'title','text',true)}${field(t('slug'),'slug','text',true)}${field(t('description'),'description')}<label class="field"><span>${t('file')}</span><input type="file" name="file" accept="video/mp4,video/webm"></label>${field(t('externalUrl'),'external_url','url')}<button class="primary-button">${t('create')}</button></form>`:''}</section>`;
}
async function notificationManagementPage(){
  const [{data:items},{data:roles},{data:regions}]=await Promise.all([
    supabase.from('notification').select('id,title,message,target_roles,target_regions,status,created_at,updated_at,sent_at').order('created_at',{ascending:false}).limit(200),
    supabase.from('role').select('name').order('name'),
    supabase.from('region').select('code,name').order('name')
  ]);
  const roleOptions=(roles||[]).map(r=>`<option value="${esc(r.name)}">${esc(r.name)}</option>`).join('');
  const regionOptions=(regions||[]).map(r=>`<option value="${esc(r.code)}">${esc(r.name)}</option>`).join('');
  const rows=(items||[]).map(n=>`<section class="surface"><div class="list-row"><strong>${esc(n.title)}</strong><span class="badge-text">${esc(n.status)}</span></div><p>${esc(n.message)}</p><p class="muted">${t('targetRoles')}: ${esc((n.target_roles||[]).join(', '))} · ${t('regions')}: ${esc((n.target_regions||[]).join(', '))}</p><small class="muted">${new Date(n.created_at).toLocaleString(state.language)}${n.sent_at?' · '+new Date(n.sent_at).toLocaleString(state.language):''}</small>${n.status==='draft'?`<div class="actions">${canDo('notification.update')?`<details class="edit-panel"><summary>${t('update')}</summary><form class="form-grid" data-form="update-notification"><input type="hidden" name="id" value="${n.id}">${field(t('title'),'title','text',true,n.title)}<label class="field"><span>${t('message')}</span><textarea name="message" required>${esc(n.message)}</textarea></label><label class="field"><span>${t('targetRoles')}</span><select name="target_roles" multiple size="4">${(roles||[]).map(r=>`<option value="${esc(r.name)}" ${(n.target_roles||[]).includes(r.name)?'selected':''}>${esc(r.name)}</option>`).join('')}</select></label><label class="field"><span>${t('regions')}</span><select name="target_regions" multiple size="4">${(regions||[]).map(r=>`<option value="${esc(r.code)}" ${(n.target_regions||[]).includes(r.code)?'selected':''}>${esc(r.name)}</option>`).join('')}</select></label><button class="secondary-button">${t('save')}</button></form></details>`:''}${canDo('notification.send')?`<button class="primary-button" data-action="send-notification" data-id="${n.id}">${t('send')}</button>`:''}</div>`:''}</section>`).join('');
  return `<h2 class="page-heading">${t('notification')}</h2>${canDo('notification.create')?`<section class="surface"><h2>${t('createNotification')}</h2><form class="form-grid" data-form="create-notification">${field(t('title'),'title','text',true)}<label class="field"><span>${t('message')}</span><textarea name="message" required></textarea></label><label class="field"><span>${t('targetRoles')}</span><select name="target_roles" multiple size="4" required>${roleOptions}</select></label><label class="field"><span>${t('regions')}</span><select name="target_regions" multiple size="4" required>${regionOptions}</select></label><button class="primary-button">${t('saveDraft')}</button></form></section>`:''}
  <section class="surface"><h2>${t('notificationList')}</h2>${rows}</section>`;
}
async function galleryMediaManagementSection(modules,relations,allContent){
  const galleryModule=modules.find(m=>m.slug==='gallery');
  if(!galleryModule)return '';
  const galleryIds=(relations||[]).filter(r=>r.source_module_id===galleryModule.id).map(r=>r.target_content_id);
  const galleries=(allContent||[]).filter(c=>galleryIds.includes(c.id));
  if(!canDo('photo.read')||!canDo('video.read'))return '';
  const [{data:photos},{data:videos},{data:mappings}]=await Promise.all([
    supabase.from('photo').select('id,title').order('title'),
    supabase.from('video').select('id,title').order('title'),
    supabase.from('gallery_media').select('id,gallery_content_id,photo_id,video_id').order('created_at',{ascending:false})
  ]);
  const galleryNames=new Map(galleries.map(g=>[g.id,g.title]));
  const photoNames=new Map((photos||[]).map(p=>[p.id,p.title]));
  const videoNames=new Map((videos||[]).map(v=>[v.id,v.title]));
  const rows=(mappings||[]).map(m=>`<div class='list-row'><span>${esc(galleryNames.get(m.gallery_content_id)||'Gallery')} → ${esc(m.photo_id?photoNames.get(m.photo_id)||'Photo':videoNames.get(m.video_id)||'Video')}</span>${canDo('relation.delete')?`<button class='danger-button' data-action='delete-gallery-media' data-id='${m.id}'>${t('delete')}</button>`:''}</div>`).join('');
  const galleryOptions=galleries.map(g=>`<option value='${g.id}'>${esc(g.title)}</option>`).join('');
  const mediaOptions=`<optgroup label='${t('photo')}'>${(photos||[]).map(p=>`<option data-kind='photo' value='${p.id}'>${esc(p.title)}</option>`).join('')}</optgroup><optgroup label='${t('video')}'>${(videos||[]).map(v=>`<option data-kind='video' value='${v.id}'>${esc(v.title)}</option>`).join('')}</optgroup>`;
  const creator=canDo('relation.create')&&galleryOptions&&((photos||[]).length||(videos||[]).length)?`<form class='form-grid' data-form='gallery-media-relation'><label class='field'><span>${t('gallery')}</span><select name='gallery_content_id' required>${galleryOptions}</select></label><label class='field'><span>${t('mediaType')}</span><select name='media_kind'><option value='photo'>${t('photo')}</option><option value='video'>${t('video')}</option></select></label><label class='field'><span>${t('media')}</span><select name='media_id' required>${mediaOptions}</select></label><small class='muted'>${t('galleryRelationHint')}</small><button class='primary-button'>${t('create')}</button></form>`:'';
  return `<section class='surface'><h2>${t('galleryMedia')}</h2>${rows}${creator}</section>`;
}
async function contentManagementPage(view='all'){
  const modules=await getModules();
  const [{data:rows},{data:allContent},{data:relations}]=await Promise.all([
    supabase.from('content').select('id,name,title,slug,description,location,map_url,phone_number,whatsapp_link,allowed_regions,allowed_roles,created_at').order('created_at',{ascending:false}).limit(100),
    supabase.from('content').select('id,name,title,slug,description,allowed_regions,allowed_roles').order('title'),
    supabase.from('relation').select('id,source_module_id,source_content_id,target_content_id').order('created_at',{ascending:false}).limit(100)
  ]);
  const canModule=canCreate(state.permissions,state.role,'module'),canContent=canCreate(state.permissions,state.role,'content');
  const regionChecklist=(selected=['BD','SA'])=>renderVisibilityChecklist({label:t('regions'),name:'regions',items:(state.regionRows||regions).filter(r=>r.code!=='GLOBAL').map(r=>({value:r.code,label:r.name})),selected,escapeText:esc,description:t('globalOwnerIncluded')});
  const roleChecklist=(selected=['Visitor'])=>renderVisibilityChecklist({label:t('allowedRoles'),name:'roles',items:['Visitor','Member','Admin'].map(role=>({value:role,label:t(role.toLowerCase())})),selected,escapeText:esc,description:t('visitorPublicHint')});
  const galleryManagement=await galleryMediaManagementSection(modules,relations,allContent);
  return `<h1 class="page-heading">${view==='relation'?t('relations'):t('content')}</h1><p class="page-subtitle">${t('contentManage')}</p>
  <section class="surface" ${view==='category'||view==='all'?'':'hidden'}><h2>${t('modules')}</h2>${modules.map(m=>`<div class="list-row"><span><strong>${esc(m.title)}</strong> <small class="muted">/${esc(m.slug)}</small></span><span class="actions">${canDo('module.update')?`<details class="edit-panel"><summary>${t('update')}</summary><form class="form-grid" data-form="update-module"><input type="hidden" name="id" value="${m.id}">${field(t('name'),'name','text',true,m.name)}${field(t('title'),'title','text',true,m.title)}${field(t('slug'),'slug','text',true,m.slug)}${field(t('description'),'description','text',false,m.description||'')}<button class="secondary-button">${t('save')}</button></form></details>`:''}${canDo('module.delete')?`<button class="danger-button" data-action="delete-module" data-id="${m.id}">${t('delete')}</button>`:''}</span></div>`).join('')||empty()}
  ${canModule?`<h3>${t('createModule')}</h3><form class="form-grid" data-form="create-module">${field(t('name'),'name','text',true)}${field(t('title'),'title','text',true)}${field(t('slug'),'slug','text',true)}${field(t('description'),'description')}<button class="primary-button">${t('create')}</button></form>`:''}</section>
  <section class="surface" ${view==='item'||view==='all'?'':'hidden'}><h2>${t('content')}</h2>${(rows||[]).map(x=>{
    const linkedSlugs=(relations||[]).filter(r=>r.source_module_id&&r.target_content_id===x.id).map(r=>modules.find(m=>m.id===r.source_module_id)?.slug);
    const workshopFields=linkedSlugs.includes('workshop')||x.location||x.map_url?`${field(t('location'),'location','text',false,x.location||'')}${field(t('mapUrl'),'map_url','url',false,x.map_url||'')}`:'';
    const technicianFields=linkedSlugs.includes('technician')||x.phone_number||x.whatsapp_link?`${field(t('phoneNumber'),'phone_number','tel',false,x.phone_number||'')}${field(t('whatsappUrl'),'whatsapp_link','url',false,x.whatsapp_link||'')}`:'';
    return `<div class="list-row"><span><strong>${esc(x.title)}</strong><small class="muted"> /${esc(x.slug)}</small></span><span class="actions">${canDo('content.update')?`<details class="edit-panel"><summary>${t('update')}</summary><form class="form-grid" data-form="update-content"><input type="hidden" name="id" value="${x.id}">${field(t('name'),'name','text',true,x.name)}${field(t('title'),'title','text',true,x.title)}${field(t('slug'),'slug','text',true,x.slug)}${field(t('description'),'description','text',false,x.description||'')}${regionChecklist(x.allowed_regions||[])}${roleChecklist(x.allowed_roles||[])}${workshopFields}${technicianFields}<button class="secondary-button">${t('save')}</button></form></details>`:''}${canDo('content.delete')?`<button class="danger-button" data-action="delete-content" data-id="${x.id}">${t('delete')}</button>`:''}</span></div>`;
  }).join('')||empty()}
  ${canContent?`<h3>${t('createContent')}</h3><form class="form-grid" data-form="create-content">${field(t('name'),'name','text',true)}${field(t('title'),'title','text',true)}${field(t('slug'),'slug','text',true)}${field(t('description'),'description')}<label class="field"><span>${t('fieldProfile')}</span><select name="field_profile" data-field-profile><option value="general" selected>${t('generalFields')}</option><option value="workshop">${t('workshop')}</option><option value="technician">${t('technician')}</option></select><small class="muted">${t('relationNotCreatedHint')}</small></label><div data-profile-fields="workshop" hidden>${field(t('location'),'location')}${field(t('mapUrl'),'map_url','url')}</div><div data-profile-fields="technician" hidden>${field(t('phoneNumber'),'phone_number','tel')}${field(t('whatsappUrl'),'whatsapp_link','url')}</div>${regionChecklist()}${roleChecklist()}<button class="primary-button">${t('create')}</button></form>`:''}</section>
  <section class="surface" ${view==='relation'||view==='all'?'':'hidden'}><h2>${t('relations')}</h2><p class="muted">${t('moduleToContent')}: ${relations?.filter(r=>r.source_module_id).length||0} · ${t('contentToContent')}: ${relations?.filter(r=>r.source_content_id).length||0}</p>${(relations||[]).map(r=>`<div class="list-row"><span>${r.source_module_id?t('moduleToContent'):t('contentToContent')} · ${esc((allContent||[]).find(x=>x.id===r.target_content_id)?.title||r.target_content_id.slice(0,8))}</span><span class="actions">${canDo('relation.update')?`<details class="edit-panel"><summary>${t('update')}</summary><form class="form-grid" data-form="update-relation"><input type="hidden" name="id" value="${r.id}"><label class="field"><span>${t('sourceType')}</span><select name="source_type"><option value="module" ${r.source_module_id?'selected':''}>${t('moduleToContent')}</option><option value="content" ${r.source_content_id?'selected':''}>${t('contentToContent')}</option></select></label><label class="field"><span>${t('sourceModule')}</span><select name="source_module_id"><option value="">—</option>${modules.map(m=>`<option value="${m.id}" ${r.source_module_id===m.id?'selected':''}>${esc(m.title)}</option>`).join('')}</select></label><label class="field"><span>${t('sourceContent')}</span><select name="source_content_id"><option value="">—</option>${(allContent||[]).map(x=>`<option value="${x.id}" ${r.source_content_id===x.id?'selected':''}>${esc(x.title)}</option>`).join('')}</select></label><label class="field"><span>${t('targetContent')}</span><select name="target_content_id">${(allContent||[]).map(x=>`<option value="${x.id}" ${r.target_content_id===x.id?'selected':''}>${esc(x.title)}</option>`).join('')}</select></label><button class="secondary-button">${t('save')}</button></form></details>`:''}${canDo('relation.delete')?`<button class="danger-button" data-action="delete-relation" data-id="${r.id}">${t('delete')}</button>`:''}</span></div>`).join('')}
  ${canDo('relation.create')?`<form class="form-grid" data-form="create-relation"><label class="field"><span>${t('sourceType')}</span><select name="source_type"><option value="module">${t('moduleToContent')}</option><option value="content">${t('contentToContent')}</option></select></label><label class="field"><span>${t('sourceModule')}</span><select name="source_module_id"><option value="">—</option>${modules.map(m=>`<option value="${m.id}">${esc(m.title)}</option>`).join('')}</select></label><label class="field"><span>${t('sourceContent')}</span><select name="source_content_id"><option value="">—</option>${(allContent||[]).map(x=>`<option value="${x.id}">${esc(x.title)}</option>`).join('')}</select></label><label class="field"><span>${t('targetContent')}</span><select name="target_content_id" required>${(allContent||[]).map(x=>`<option value="${x.id}">${esc(x.title)}</option>`).join('')}</select></label><button class="primary-button">${t('create')}</button></form>`:''}
${view==='relation'||view==='all'?galleryManagement:''}
}</section>`;
}
async function administrationPage(){
  const [users,roles,perms,userRoles,rolePerms]=await Promise.all([
    supabase.from('profile').select('id,email,name,created_at').order('created_at',{ascending:false}).limit(100),
    supabase.from('role').select('id,name,is_permanent').order('name'),
    supabase.from('permission').select('id,permission_key,action,resource').order('resource'),
    supabase.from('user_role').select('user_id,role_id,role:role_id(name)'),
    supabase.from('role_permission').select('role_id,permission_id,role:role_id(name),permission:permission_id(permission_key)')
  ]);
  const roleRows=roles.data||[],permissionRows=perms.data||[];
  const userList=(users.data||[]).map(u=>{
    const assigned=(userRoles.data||[]).filter(x=>x.user_id===u.id);
    const owner=assigned.some(x=>x.role?.name==='Owner');
    const current=assigned.find(x=>x.role?.name!=='Owner')?.role_id||roleRows.find(x=>x.name==='Member')?.id;
    return `<div class="surface-muted"><div class="list-row"><span><strong>${esc(u.name||u.email)}</strong><br><small class="muted">${esc(u.email)}</small></span><span class="badge-text">${owner?roleLabel('Owner'):esc(assigned.map(x=>roleLabel(x.role?.name)).filter(Boolean).join(', ')||roleLabel('Member'))}</span></div>${canDo('user.update')&&!owner?`<form class="actions" data-form="assign-user-role"><input type="hidden" name="user_id" value="${u.id}"><select name="role_id" aria-label="${t('selectRole')}">${roleRows.filter(r=>!r.is_permanent&&(r.name!=='Admin'||state.role==='Owner')).map(r=>`<option value="${r.id}" ${current===r.id?'selected':''}>${esc(roleLabel(r.name))}</option>`).join('')}</select><button class="secondary-button">${t('save')}</button></form>`:''}</div>`;
  }).join('');
  return `<h1 class="page-heading">${t('administration')}</h1>
  ${canDo('user.create')?`<section class="surface"><h2>${t('inviteUser')}</h2><form class="form-grid" data-form="invite-user">${field(t('name'),'name','text',false)}${field(t('email'),'email','email',true)}<button class="primary-button">${t('inviteUser')}</button></form></section>`:''}
  <section class="surface"><h2>${t('user')}</h2>${userList||empty()}</section>
  <section class="surface"><h2>${t('role')}</h2>${roleRows.map(r=>renderManagementRow({label:roleLabel(r.name),value:r.is_permanent?t('permanent'):t('editable'),escapeText:esc,actionHtml:'',permanent:r.is_permanent})).join('')||empty()}</section>
  <section class="surface"><h2>${t('permission')}</h2>
  <div class="table-wrap"><table><thead><tr><th>${t('resource')}</th><th>${t('action')}</th><th>${t('permissionKey')}</th><th></th></tr></thead><tbody>${permissionRows.map(p=>`<tr><td>${esc(p.resource)}</td><td>${esc(p.action)}</td><td>${esc(p.permission_key)}</td><td><span class="actions">${canDo('permission.update')?`<details class="edit-panel"><summary>${t('update')}</summary><form class="form-grid" data-form="update-permission"><input type="hidden" name="id" value="${p.id}">${field(t('resource'),'resource','text',true,p.resource)}<label class="field"><span>${t('action')}</span><select name="action">${['Create','Read','Update','Delete'].map(a=>`<option ${a===p.action?'selected':''}>${a}</option>`).join('')}</select></label><button class="secondary-button">${t('save')}</button></form></details>`:''}${canDo('permission.delete')?`<button class="danger-button" data-action="delete-permission" data-id="${p.id}">${t('delete')}</button>`:''}</span></td></tr>`).join('')}</tbody></table></div>
  ${canDo('permission.create')?`<form class="form-grid" data-form="create-permission">${field(t('resource'),'resource','text',true)}<label class="field"><span>${t('action')}</span><select name="action"><option>Create</option><option>Read</option><option>Update</option><option>Delete</option></select></label><button class="primary-button">${t('createPermission')}</button></form>`:''}</section>
  <section class="surface"><h2>${t('assignPermission')}</h2>${canDo('permission.update')?`<form class="form-grid" data-form="assign-permission"><label class="field"><span>${t('selectRole')}</span><select name="role_id">${roleRows.filter(r=>!r.is_permanent||r.name==='Owner').map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select></label><label class="field"><span>${t('selectPermission')}</span><select name="permission_id">${permissionRows.map(p=>`<option value="${p.id}">${esc(p.permission_key)}</option>`).join('')}</select></label><button class="primary-button">${t('assignPermission')}</button></form>`:''}
  ${(rolePerms.data||[]).map(x=>`<div class="list-row"><span>${esc(roleLabel(x.role?.name))} · ${esc(x.permission?.permission_key)}</span>${canDo('permission.update')&&x.role?.name!=='Owner'?`<button class="secondary-button" data-action="unassign-permission" data-role="${x.role_id}" data-permission="${x.permission_id}">${t('unassign')}</button>`:''}</div>`).join('')}</section>`;
}

async function customizationPage(){
  const [{data:styles}]=await Promise.all([
    supabase.from('style').select('id,name,title,slug,style_values').order('title')
  ]);
  return `<h1 class="page-heading">${esc(pageLabel('customization'))}</h1>
  <section class="surface preference-grid">
    <label class="field"><span>${t('theme')}</span><select data-preference="theme">${availableThemes().map(x=>`<option value="${x.code}" ${state.theme===x.code?'selected':''}>${esc(t(x.code))}</option>`).join('')}</select></label>
    <label class="field"><span>${t('colorMode')}</span><select data-preference="colorMode">${colorModes.map(x=>`<option value="${x}" ${state.colorMode===x?'selected':''}>${esc(t(x))}</option>`).join('')}</select></label>
  </section>
  <section class="surface"><h2>${t('standardStyle')}</h2>${(styles||[]).map(s=>`<div class="list-row"><strong>${esc(s.title)}</strong><span class="actions"><span class="badge-text">${esc(s.slug)}</span>${canDo('style.delete')?`<button class="danger-button" data-action="delete-style" data-id="${s.id}">${t('delete')}</button>`:''}</span></div>${canDo('style.update')?`<form class="form-grid" data-form="save-style"><input type="hidden" name="id" value="${s.id}">${renderJsonEditor({label:t('standardStyleValues'),name:'style_values',value:s.style_values,escapeText:esc})}<button class="primary-button">${t('saveStyle')}</button></form>`:''}`).join('')||empty()}</section>`;
}

async function preferencePage(){
  await Promise.all([loadRegions(),loadLanguages()]);
  const regionRows=state.regionRows||[];
  return `<h1 class="page-heading">${t('preference')}</h1><section class="surface preference-grid">
  ${state.user ? `<label class="field"><span>${t('region')}</span><select data-preference="region">${(state.regionRows||regions).map(x=>`<option value="${x.code}" ${state.region===x.code?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>` : ''}
  <label class="field"><span>${t('language')}</span><select data-preference="language">${availableLanguages().map(x=>`<option value="${x.code}" ${state.language===x.code?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>
  </section>
  ${canDo('region.create')?`<section class="surface"><h2>${t('regionManager')}</h2>${regionRows.map(r=>`<div class="list-row"><span>${esc(r.name)} · ${esc(r.code)}</span><span class="actions"><span class="badge-text">${r.is_permanent?t('permanent') :t('editable')}</span>${!r.is_permanent&&canDo('region.update')?`<details class="edit-panel"><summary>${t('update')}</summary><form class="form-grid" data-form="update-region"><input type="hidden" name="code" value="${r.code}">${field(t('name'),'name','text',true,r.name)}<label class="field"><span>${t('parentRegion')}</span><select name="parent_code"><option value="">—</option>${regionRows.filter(x=>x.code!==r.code).map(x=>`<option value="${x.code}" ${r.parent_code===x.code?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label><label class="field"><span>${t('defaultLanguage')}</span><select name="default_language_code">${availableLanguages().map(l=>`<option value="${l.code}" ${r.default_language_code===l.code?'selected':''}>${esc(l.name)}</option>`).join('')}</select></label><button class="secondary-button">${t('save')}</button></form></details>`:''}${!r.is_permanent&&canDo('region.delete')?`<button class="danger-button" data-action="delete-region" data-code="${r.code}">${t('delete')}</button>`:''}</span></div>`).join('')}<form class="form-grid" data-form="create-region">${field(t('regionCode'),'code','text',true)}${field(t('name'),'name','text',true)}<label class="field"><span>${t('parentRegion')}</span><select name="parent_code"><option value="">—</option>${regionRows.map(r=>`<option value="${r.code}">${esc(r.name)}</option>`).join('')}</select></label><label class="field"><span>${t('defaultLanguage')}</span><select name="default_language_code">${availableLanguages().map(l=>`<option value="${l.code}" ${state.language===l.code?'selected':''}>${esc(l.name)}</option>`).join('')}</select></label><button class="primary-button">${t('createRegion')}</button></form></section>`:''}`;
}

async function settingsPage(){
  const s=state.settings||{};
  const selected=s.navigation_order||[];
  const options=pageDefinitions.map(page=>page.route);
  return `<h1 class="page-heading">${t('setting')}</h1><section class="surface"><form class="form-grid" data-form="save-settings">
  ${field(t('websiteTitle'),'title','text',true,s.title||'3B TECH HUB')}
  ${field(t('pageTitle'),'page_title','text',true,s.page_title||'3B TECH HUB')}
  <label class="field"><span>${t('websiteIntro')}</span><textarea name="website_intro">${esc(s.website_intro||'')}</textarea></label>
  <label class="field"><span>${t('logo')}</span><input type="file" name="logo_file" accept="image/svg+xml,image/png,image/jpeg,image/webp"></label>${s.logo_path?`<button type="button" class="secondary-button" data-action="remove-logo">${t('removeLogo')}</button>`:''}
  <input type="hidden" name="default_language" value="${attr(s.default_language||'en')}"><input type="hidden" name="default_region" value="${attr(s.default_region||'GLOBAL')}"><input type="hidden" name="default_theme" value="${attr(s.default_theme||'classic')}">
  <label class="field"><span>${t('navigationOrder')}</span><select name="navigation_order" multiple size="7">${options.map(x=>`<option value="${attr(x)}" ${selected.includes(x)?'selected':''}>${esc(x)}</option>`).join('')}</select><small class="muted">${t('navigationOrderHint')}</small></label>
  <button class="primary-button">${t('save')}</button></form></section><section class="surface"><h2>${t('introPreview')}</h2>${renderIntroViewer({title:s.title,intro:s.website_intro,escapeText:esc})}</section>`;
}
async function activitiesPage(){
  const {data,error}=await recentActivities(supabase,500);
  return `<h1 class="page-heading">${t('activities')}</h1><section class="surface">${error?empty(t('notAllowed')):((data||[]).map(x=>`<div class="list-row"><span>${esc(x.summary)}</span><small class="muted">${new Date(x.created_at).toLocaleString(state.language)}</small></div>`).join('')||empty())}</section>`;
}
async function renderPage(){
  const body=document.getElementById('page-body');if(!body)return;
  try{
    body.innerHTML=state.accessDenied?'':await pageContent();
    document.title=`${state.pageTitle} | ${state.settings?.page_title||'3B TECH HUB'}`;
    renderShell();
  }
  catch(error){console.error(error);body.innerHTML=`<section class="surface"><h2>3B TECH HUB</h2><p>${esc(safeErrorMessage(error))}</p></section>`;}
}
async function render(){
  const wasAccessDenied=state.accessDenied;
  state.route=currentRoute();
  const knownPages=new Set([...pageNames,'not-found','permission-denied']);
  if(!knownPages.has(state.route.page)) state.route={page:'not-found',path:state.route.path||''};
  const activeLayout=state.route.layout?layoutDefinitions.find(layout=>layout.codeName==='layout-'+state.route.layout):null;
  const access=resolveTargetAccess(Boolean(state.user),state.route.page,activeLayout,state.role,state.permissions);
  if(access.redirect==='sign-in'){
    rememberPendingRoute(state.route);
    state.route={page:'sign-in',path:'sign-in'};
    const url=currentBase()+'sign-in';
    if(location.pathname!==url)history.replaceState({},'',url);
    state.accessDenied=false;
  }else if(access.redirect==='permission-denied'){
    const deniedUrl=currentBase()+'permission-denied';
    if(location.pathname!==deniedUrl)history.replaceState({},'',deniedUrl);
    state.route={page:'permission-denied',path:'permission-denied'};
    state.accessDenied=false;
    if(!wasAccessDenied)notify(t('denied'));
  }else{
    state.accessDenied=false;
  }
  if(!state.accessDenied && !['not-found','permission-denied'].includes(state.route.page)){
    sessionStorage.setItem(lastAuthorizedRouteKey,state.route.path||state.route.page);
  }
  state.pageTitle=pageLabel(state.route.page);
  document.title=`${state.pageTitle} | ${state.settings?.page_title||'3B TECH HUB'}`;
  renderShell();await renderPage();
}
async function deleteContent(id){
  if(!id||!canDo('content.delete'))return notify(t('notAllowed'));
  const {error}=await deleteRow(supabase,'content',id);
  if(error)return notify(safeErrorMessage(error));
  notify(t('delete'));await renderPage();
}
async function deleteModule(id){
  if(!id||!canDo('module.delete'))return notify(t('notAllowed'));
  const {error}=await supabase.from('module').delete().eq('id',id);
  if(error)return notify(safeErrorMessage(error));notify(t('delete'));await renderPage();
}
async function assignRole(userId,roleId){
  if(!userId||!roleId||!canDo('user.update'))return notify(t('notAllowed'));
  const {data:targetRole,error:targetRoleError}=await supabase.from('role').select('name,is_permanent').eq('id',roleId).maybeSingle();
  if(targetRoleError)return notify(safeErrorMessage(targetRoleError));
  if(!targetRole||!['Admin','Member','Visitor'].includes(targetRole.name)||(targetRole.name==='Admin'&&state.role!=='Owner'))return notify(t('notAllowed'));
  const {data:existing,error:lookupError}=await supabase.from('user_role').select('role_id,role:role_id(name)').eq('user_id',userId);
  if(lookupError)return notify(safeErrorMessage(lookupError));
  if((existing||[]).some(item=>item.role?.name==='Owner'))return notify(t('notAllowed'));
  const {data:ownerRole}=await supabase.from('role').select('id').eq('name','Owner').maybeSingle();
  const {error:deleteError}=await supabase.from('user_role').delete().eq('user_id',userId).neq('role_id',ownerRole?.id||'00000000-0000-0000-0000-000000000000');
  if(deleteError)return notify(safeErrorMessage(deleteError));
  const {error}=await supabase.from('user_role').insert({user_id:userId,role_id:roleId,assigned_by:state.user.id});
  if(error)return notify(safeErrorMessage(error));
  if(userId===state.user?.id)await loadIdentity();
  notify(t('update'));await renderPage();
}
async function deleteRecord(table,id,permission){
  if(table==='role'||!id||!canDo(permission))return notify(t('notAllowed'));
  const {error}=await deleteRow(supabase,table,id);
  if(error)return notify(safeErrorMessage(error));notify(t('delete'));await renderPage();
}
async function unassignPermission(roleId,permissionId){
  if(!roleId||!permissionId||!canDo('permission.update'))return notify(t('notAllowed'));
  const {error}=await supabase.from('role_permission').delete().eq('role_id',roleId).eq('permission_id',permissionId);
  if(error)return notify(safeErrorMessage(error));await loadIdentity();notify(t('unassign'));await renderPage();
}
async function removeLogo(){
  if(!canDo('website_info.update'))return notify(t('notAllowed'));
  const path=state.settings?.logo_path;
  const {error}=await updateRow(supabase,'website_info',state.settings.id,{logo_path:null});
  if(error)return notify(safeErrorMessage(error));
  if(path){const {error:storageError}=await supabase.storage.from('branding').remove([path]);if(storageError)return notify(safeErrorMessage(storageError));}
  await loadSettings();notify(t('removeLogo'));await renderPage();
}
async function deleteRegion(code){
  if(!code||!canDo('region.delete'))return notify(t('notAllowed'));
  const {data:children,error:childError}=await supabase.from('region').select('code').eq('parent_code',code);
  if(childError)return notify(safeErrorMessage(childError));
  if((children||[]).length)return notify(t('regionHasChildren'));
  const {data:website}=await supabase.from('website_info').select('id,default_region').maybeSingle();
  if(website?.default_region===code){const {error}=await updateRow(supabase,'website_info',website.id,{default_region:'GLOBAL'});if(error)return notify(safeErrorMessage(error));}
  const {data:affected,error:contentError}=await supabase.from('content').select('id,allowed_regions').contains('allowed_regions',[code]);
  if(contentError)return notify(safeErrorMessage(contentError));
  for(const item of affected||[]){const allowed=(item.allowed_regions||[]).filter(x=>x!==code);if(!allowed.includes('GLOBAL'))allowed.unshift('GLOBAL');const {error}=await updateRow(supabase,'content',item.id,{allowed_regions:allowed});if(error)return notify(safeErrorMessage(error));}
  const {error}=await supabase.from('region').delete().eq('code',code);
  if(error)return notify(safeErrorMessage(error));
  if(state.region===code){
    state.region='GLOBAL';setClientRegion('GLOBAL');localStorage.setItem('3b-region','GLOBAL');
    const globalLanguageCode=(state.regionRows||regions).find(r=>r.code==='GLOBAL')?.default_language_code||'en';
    state.language=availableLanguages().find(x=>x.code===globalLanguageCode)?.code||'en';
    localStorage.setItem('3b-language',state.language);
    await loadIdentity();await loadThemeValues();
    state.lifecycleCleanup?.();state.lifecycleCleanup=startLifecycle(supabase,{render,loadIdentity,rotateHeader,notify,getUserId:()=>state.user?.id,onNotification:async note=>{await loadNotificationActivities();if(state.notificationActivities.some(item=>item.id===note.id))notify(note.title||t('notifications'));}});
  }
  await loadRegions();notify(t('delete'));await renderPage();
}
async function deleteIcon(id){
  if(!id||!canDo('icon.delete'))return notify(t('notAllowed'));
  const {data:icon}=await supabase.from('icon').select('file_path').eq('id',id).maybeSingle();
  const {error}=await supabase.from('icon').delete().eq('id',id);
  if(error)return notify(safeErrorMessage(error));
  if(icon?.file_path){const {error:storageError}=await supabase.storage.from('icons').remove([icon.file_path]);if(storageError)return notify(safeErrorMessage(storageError));}
  await loadIconUrls();notify(t('delete'));await renderPage();
}
async function deleteMedia(kind,id){
  if(!id||!canDo(kind+'.delete'))return notify(t('notAllowed'));
  const {data:media}=await supabase.from(kind).select('file_path').eq('id',id).maybeSingle();
  if(!media)return;
  const {error}=await supabase.from(kind).delete().eq('id',id);
  if(error)return notify(safeErrorMessage(error));
  if(media.file_path){const {error:storageError}=await supabase.storage.from(kind==='photo'?'photos':'videos').remove([media.file_path]);if(storageError)return notify(safeErrorMessage(storageError));}
  notify(t('delete'));await renderPage();
}
async function handleForm(form){
  if(state.busy)return;
  state.busy=true;const fd=new FormData(form);const type=form.dataset.form;
  const val=k=>String(fd.get(k)||'').trim();
  try{
    if(type==='create-role'||type==='update-role')throw new Error(t('notAllowed'));
    if(type==='sign-in'){
      const {error}=await signIn(supabase,{email:val('email'),password:val('password')});
      if(error)throw error;await loadIdentity();await loadSettings();const intendedRoute=consumePendingRoute()||'profile';notify(t('signIn'));navigate(intendedRoute);return;
    }
    if(type==='reset-password'){
      const {error}=await supabase.auth.resetPasswordForEmail(val('email'),{redirectTo:new URL(currentBase()+'reset-password',location.origin).href});
      if(error)throw error;notify('If the email is registered, a password reset link has been sent.');return;
    }
    if(type==='reset-password-update'){
      const {error}=await supabase.auth.updateUser({password:val('password')});
      if(error)throw error;notify('Password updated.');await supabase.auth.signOut();await loadIdentity();navigate('sign-in');return;
    }
    if(type==='sign-up'){
      const {data,error}=await signUp(supabase,{email:val('email'),password:val('password'),options:{data:{name:val('name')}}});
      if(error)throw error;notify(data.session?'Account created.':'Check your email to confirm your account.');return;
    }
    if(type==='create-module'){
      if(!canDo('module.create'))throw new Error(t('notAllowed'));
      const {error}=await insertRow(supabase,'module',{name:val('name'),title:val('title'),slug:slugify(val('slug')),description:val('description')},'id');
      if(error)throw error;notify(t('create'));await renderPage();return;
    }
    if(type==='create-module-content'){
      if(!canDo('content.create'))throw new Error(t('notAllowed'));
      const moduleId=val('module_id');
      const visibility=normalizeVisibility(['GLOBAL'],['Visitor']);
      const payload={name:val('name'),title:val('title'),slug:slugifyValue(val('slug')),description:val('description')||null,location:val('location')||null,map_url:val('map_url')||null,phone_number:val('phone_number')||null,whatsapp_link:val('whatsapp_link')||null,...visibility,created_by:state.user.id};
      const {data:created,error}=await supabase.from('content').insert(payload).select('id').single();
      if(error)throw error;
      const relation=moduleContentRelation(moduleId,created.id,state.user.id);
      const {error:relationError}=await supabase.from('relation').insert(relation);
      if(relationError){await supabase.from('content').delete().eq('id',created.id);throw relationError;}
      notify(t('create'));await renderPage();return;
    }
    if(type==='create-content'){
      if(!canDo('content.create'))throw new Error(t('notAllowed'));
      const selectedRegions=fd.getAll('regions').filter(Boolean);
      const visibility=normalizeVisibility(selectedRegions,fd.getAll('roles'));
      const fieldProfile=val('field_profile');
      const specificFields=fieldProfile==='workshop'?{location:val('location')||null,map_url:val('map_url')||null}:fieldProfile==='technician'?{phone_number:val('phone_number')||null,whatsapp_link:val('whatsapp_link')||null}:{};
      const payload={name:val('name'),title:val('title'),slug:slugifyValue(val('slug')),description:val('description')||null,...specificFields,...visibility,created_by:state.user.id};
      const {error}=await insertRow(supabase,'content',payload,'id');
      if(error)throw error;
      notify(t('create'));await renderPage();return;
    }
    if(type==='create-relation'){
      if(!canDo('relation.create'))throw new Error(t('notAllowed'));
      const sourceType=val('source_type');
      const relation=sourceType==='module'?moduleContentRelation(val('source_module_id'),val('target_content_id'),state.user.id):contentRelation(val('source_content_id'),val('target_content_id'),state.user.id);
      if(sourceType==='module'&&!relation.source_module_id)throw new Error(t('sourceModuleRequired'));
      if(sourceType==='content'&&!relation.source_content_id)throw new Error(t('sourceContentRequired'));
      const {error}=await supabase.from('relation').insert(relation);if(error)throw error;notify(t('create'));await renderPage();return;
    }
    if(type==='gallery-media-relation'){
      if(!canDo('relation.create'))throw new Error(t('notAllowed'));
      const kind=val('media_kind');
      if(!['photo','video'].includes(kind))throw new Error(t('notAllowed'));
      const {data:resource,error:resourceError}=await supabase.from(kind).select('id').eq('id',val('media_id')).maybeSingle();
      if(resourceError)throw resourceError;if(!resource)throw new Error(t('noData'));
      const payload={gallery_content_id:val('gallery_content_id'),photo_id:kind==='photo'?resource.id:null,video_id:kind==='video'?resource.id:null,created_by:state.user.id};
      const {error}=await supabase.from('gallery_media').insert(payload);
      if(error)throw error;notify(t('create'));await renderPage();return;
    }
    if(type==='create-notification'){
      if(!canDo('notification.create'))throw new Error(t('notAllowed'));
      const targetRoles=fd.getAll('target_roles').filter(Boolean),targetRegions=fd.getAll('target_regions').filter(Boolean);
      if(!targetRoles.length||!targetRegions.length)throw new Error(t('notAllowed'));
      const {error}=await supabase.from('notification').insert({title:val('title'),message:val('message'),target_roles:targetRoles,target_regions:targetRegions,status:'draft',created_by:state.user.id});
      if(error)throw error;notify(t('create'));await renderPage();return;
    }
    if(type==='update-notification'){
      if(!canDo('notification.update'))throw new Error(t('notAllowed'));
      const targetRoles=fd.getAll('target_roles').filter(Boolean),targetRegions=fd.getAll('target_regions').filter(Boolean);
      if(!targetRoles.length||!targetRegions.length)throw new Error(t('notAllowed'));
      const {error}=await supabase.from('notification').update({title:val('title'),message:val('message'),target_roles:targetRoles,target_regions:targetRegions,updated_at:new Date().toISOString()}).eq('id',val('id')).eq('status','draft');
      if(error)throw error;notify(t('update'));await renderPage();return;
    }
    if(type==='create-photo'||type==='create-video'){
      const kind=type==='create-photo'?'photo':'video';
      if(!canDo(kind+'.create'))throw new Error(t('notAllowed'));
      const file=fd.get('file'),externalUrl=val('external_url');
      if((!file||!file.size)&&!externalUrl)throw new Error(t('mediaSourceRequired'));
      const max=kind==='photo'?5242880:10485760;
      const allowed=kind==='photo'?['image/jpeg','image/png','image/webp','image/gif']:['video/mp4','video/webm'];
      if(file&&file.size&&(!allowed.includes(file.type)||file.size>max))throw new Error(t('mediaFormatError'));
      const validation=validateMedia(kind,file,externalUrl);
      if(!validation.ok)throw new Error(validation.reason==='url'?t('mediaFormatError'):t('mediaSourceRequired'));
      const title=val('title'),slug=slugifyValue(val('slug'));
      let filePath=null;
      try{
        if(file&&file.size){
          filePath=kind+'/'+crypto.randomUUID()+'-'+file.name.replace(/[^a-zA-Z0-9._-]/g,'-');
          const {error:uploadError}=await supabase.storage.from(kind==='photo'?'photos':'videos').upload(filePath,file,{contentType:file.type});
          if(uploadError)throw uploadError;
        }
        const payload={name:title,title,slug,description:val('description')||null,file_path:filePath,external_url:externalUrl||null,size_bytes:file?.size||null,mime_type:file?.type||null};
        const {error}=await insertRow(supabase,kind,payload,'id');
        if(error)throw error;
      }catch(error){
        if(filePath)await supabase.storage.from(kind==='photo'?'photos':'videos').remove([filePath]);
        throw error;
      }
      notify(t('create'));await renderPage();return;
    }
    if(type==='upload-icon'){
      if(!canDo('icon.create'))throw new Error(t('notAllowed'));
      const file=fd.get('file');if(!file||file.type!=='image/svg+xml')throw new Error(t('mediaFormatError'));
      const path=`icons/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'-')}`;
      const {error:uploadError}=await supabase.storage.from('icons').upload(path,file,{contentType:'image/svg+xml'});
      if(uploadError)throw uploadError;
      const {error}=await supabase.from('icon').insert({name:val('name'),title:val('title'),slug:slugify(val('slug')),file_path:path});
      if(error){await supabase.storage.from('icons').remove([path]);throw error;}
      await loadIconUrls();notify(t('upload'));await renderPage();return;
    }
    if(type==='update-relation'){
      if(!canDo('relation.update'))throw new Error(t('notAllowed'));
      const sourceType=val('source_type');
      const values=sourceType==='module'?{source_module_id:val('source_module_id')||null,source_content_id:null,target_content_id:val('target_content_id')}:{source_module_id:null,source_content_id:val('source_content_id')||null,target_content_id:val('target_content_id')};
      if(sourceType==='module'&&!values.source_module_id)throw new Error(t('sourceModuleRequired'));
      if(sourceType==='content'&&!values.source_content_id)throw new Error(t('sourceContentRequired'));
      const {error}=await updateRow(supabase,'relation',val('id'),values);
      if(error)throw error;notify(t('update'));await renderPage();return;
    }
    if(type==='update-role'){
      if(!canDo('role.update'))throw new Error(t('notAllowed'));
      const {error}=await updateRow(supabase,'role',val('id'),{name:val('name')});
      if(error)throw error;notify(t('update'));await renderPage();return;
    }
    if(type==='update-permission'){
      if(!canDo('permission.update'))throw new Error(t('notAllowed'));
      const resource=slugify(val('resource')).replace(/-/g,'_'),action=val('action');
      const {error}=await updateRow(supabase,'permission',val('id'),{resource,action,permission_key:resource+'.'+action.toLowerCase()});
      if(error)throw error;notify(t('update'));await renderPage();return;
    }
    if(type==='update-region'){
      if(!canDo('region.update'))throw new Error(t('notAllowed'));
      const {error}=await supabase.from('region').update({name:val('name'),parent_code:val('parent_code')||null,default_language_code:val('default_language_code')||null}).eq('code',val('code'));
      if(error)throw error;await loadRegions();notify(t('update'));await renderPage();return;
    }
    if(type==='update-icon'){
      if(!canDo('icon.update'))throw new Error(t('notAllowed'));
      const {error}=await updateRow(supabase,'icon',val('id'),{name:val('name'),title:val('title'),slug:slugify(val('slug'))});
      if(error)throw error;notify(t('update'));await renderPage();return;
    }
    if(type==='invite-user'){
      if(!canDo('user.create'))throw new Error(t('notAllowed'));
      const {data,error}=await supabase.functions.invoke('invite-user',{body:{email:val('email'),name:val('name')}});
      if(error)throw error;
      notify(t('inviteSent'));await renderPage();return;
    }
    if(type==='update-profile'){
      const {error}=await updateRow(supabase,'profile',state.user.id,{name:val('name')});
      if(error)throw error;
      await supabase.auth.updateUser({data:{name:val('name')}});
      await loadIdentity();notify(t('save'));await renderPage();return;
    }
    if(type==='update-module'){
      if(!canDo('module.update'))throw new Error(t('notAllowed'));
      const {error}=await updateRow(supabase,'module',val('id'),{name:val('name'),title:val('title'),slug:slugify(val('slug')),description:val('description')||null});
      if(error)throw error;notify(t('update'));await renderPage();return;
    }
    if(type==='update-content'){
      if(!canDo('content.update'))throw new Error(t('notAllowed'));
      const visibility=normalizeVisibility(fd.getAll('regions'),fd.getAll('roles'));
      const specificFields={};
      if(fd.has('location'))specificFields.location=val('location')||null;
      if(fd.has('map_url'))specificFields.map_url=val('map_url')||null;
      if(fd.has('phone_number'))specificFields.phone_number=val('phone_number')||null;
      if(fd.has('whatsapp_link'))specificFields.whatsapp_link=val('whatsapp_link')||null;
      const {error}=await updateRow(supabase,'content',val('id'),{name:val('name'),title:val('title'),slug:slugify(val('slug')),description:val('description')||null,...specificFields,...visibility});
      if(error)throw error;notify(t('update'));await renderPage();return;
    }
    if(type==='update-photo'||type==='update-video'){
      const kind=type==='update-photo'?'photo':'video';
      if(!canDo(kind+'.update'))throw new Error(t('notAllowed'));
      const {data:media,error:lookupError}=await supabase.from(kind).select('file_path').eq('id',val('id')).maybeSingle();
      if(lookupError)throw lookupError;if(!media)throw new Error(t('noData'));
      const externalUrl=val('external_url')||null;
      if(!media.file_path&&!externalUrl)throw new Error(t('mediaSourceRequired'));
      if(externalUrl&&!validateMedia(kind,null,externalUrl).ok)throw new Error(t('mediaFormatError'));
      const values={name:val('title'),title:val('title'),slug:slugifyValue(val('slug')),description:val('description')||null,external_url:externalUrl};
      const {error}=await supabase.from(kind).update(values).eq('id',val('id'));
      if(error)throw error;notify(t('update'));await renderPage();return;
    }
    if(type==='create-role'){
      if(!canDo('role.create'))throw new Error(t('notAllowed'));
      const {error}=await supabase.from('role').insert({name:val('name'),is_permanent:false});
      if(error)throw error;notify(t('create'));await renderPage();return;
    }
    if(type==='create-permission'){
      if(!canDo('permission.create'))throw new Error(t('notAllowed'));
      const resource=slugify(val('resource')).replace(/-/g,'_'),action=val('action');
      const {error}=await supabase.from('permission').insert({resource,action,permission_key:resource+'.'+action.toLowerCase()});
      if(error)throw error;notify(t('create'));await renderPage();return;
    }
    if(type==='assign-user-role'){
      if(!canDo('user.update'))throw new Error(t('notAllowed'));
      const userId=val('user_id'),roleId=val('role_id');
      const {error:insertError}=await supabase.from('user_role').insert({user_id:userId,role_id:roleId,assigned_by:state.user.id});
      if(insertError&&insertError.code!=='23505')throw insertError;
      const {data:oldRoles}=await supabase.from('user_role').select('role_id,role:role_id(name)').eq('user_id',userId);
      const obsolete=(oldRoles||[]).filter(x=>!['Owner','Visitor'].includes(x.role?.name)&&x.role_id!==roleId).map(x=>x.role_id);
      if(obsolete.length){const {error}=await supabase.from('user_role').delete().eq('user_id',userId).in('role_id',obsolete);if(error)throw error;}
      notify(t('save'));await renderPage();return;
    }
    if(type==='assign-permission'){
      if(!canDo('permission.update'))throw new Error(t('notAllowed'));
      const {error}=await supabase.from('role_permission').insert({role_id:val('role_id'),permission_id:val('permission_id')});
      if(error&&error.code!=='23505')throw error;notify(t('save'));await renderPage();return;
    }
    if(type==='assign-icon'){
      if(!canDo('icon.update'))throw new Error(t('notAllowed'));
      const table=val('entity_type')==='module'?'module':'content';
      const {error}=await supabase.from(table).update({icon_id:val('icon_id')||null}).eq('id',val('entity_id'));
      if(error)throw error;await loadIconUrls();notify(t('save'));await renderPage();return;
    }
    if(type==='save-style'){
      if(!canDo('style.update'))throw new Error(t('notAllowed'));
      let styleValues;try{styleValues=JSON.parse(val('style_values'));}catch{throw new Error(t('requestFailed'));}
      const {error}=await supabase.from('style').update({style_values:styleValues}).eq('id',val('id'));
      if(error)throw error;notify(t('save'));await renderPage();return;
    }
    if(type==='create-region'){
      if(!canDo('region.create'))throw new Error(t('notAllowed'));
      const code=val('code').toUpperCase().replace(/[^A-Z0-9_-]/g,'');
      const {error}=await supabase.from('region').insert({code,name:val('name'),parent_code:val('parent_code')||null,default_language_code:val('default_language_code')||null,is_permanent:false});
      if(error)throw error;await loadRegions();notify(t('create'));await renderPage();return;
    }
    if(type==='save-settings'){
      if(!canDo('website_info.update'))throw new Error(t('notAllowed'));
      const file=fd.get('logo_file');
      let logoPath=state.settings.logo_path||null;
      let uploadedPath=null;
      if(file && file.size){
        const allowed=['image/svg+xml','image/png','image/jpeg','image/webp'];
        if(!allowed.includes(file.type))throw new Error(t('logoFormatError'));
        uploadedPath=`logo/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'-')}`;
        const {error:uploadError}=await supabase.storage.from('branding').upload(uploadedPath,file,{contentType:file.type});
        if(uploadError)throw uploadError;
        logoPath=uploadedPath;
      }
      const navigation=fd.getAll('navigation_order').filter(Boolean);
      const {error}=await supabase.from('website_info').update({title:val('title'),name:val('title'),page_title:val('page_title'),website_intro:val('website_intro'),logo_path:logoPath,navigation_order:navigation,default_language:val('default_language'),default_region:val('default_region'),default_theme:val('default_theme')}).eq('id',state.settings.id);
      if(error){if(uploadedPath)await supabase.storage.from('branding').remove([uploadedPath]);throw error;}
      if(uploadedPath && state.settings.logo_path)await supabase.storage.from('branding').remove([state.settings.logo_path]);
      await loadSettings();notify(t('save'));await renderPage();return;
    }
  }catch(error){notify(safeErrorMessage(error));}
  finally{state.busy=false;}
}
async function rotateHeader(){
  const logo=document.querySelector('.logo-mark');
  if(!logo)return;
  logo.classList.add('swap');
  setTimeout(()=>{
    state.logoStep=state.logoStep==='3'?'B':'3';
    logo.textContent=state.logoStep;
    logo.classList.remove('swap');
  },180);
}
async function withStartupTimeout(task, label, timeoutMs=7000){
  let timer;
  try{
    return await Promise.race([
      task(),
      new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(label+' timed out')),timeoutMs);})
    ]);
  }finally{clearTimeout(timer);}
}
export async function mountRoot(){
  state.region='GLOBAL';
  state.settings={title:'3B TECH HUB',name:'3B TECH HUB',page_title:'3B TECH HUB',website_intro:''};
  state.regionRows=regions;
  state.languageRows=languages;
  state.themeRows=themes.map(code=>({code,name:code}));
  state.modules=[];
  applyPreferences();

  // Mount the permanent Root immediately. Network requests must never leave
  // the visitor staring at the static boot screen while the app initializes.
  state.route=currentRoute();
  renderShell();

  // Public routes can render immediately; protected routes wait for identity
  // resolution so no protected content is briefly exposed to a Visitor.
  const isAuthenticationLayout=state.route.page==='account'&&['sign-in','sign-up'].includes(state.route.layout);
  const initialRouteIsUnknown=!pageNames.includes(state.route.page)&&!['not-found','permission-denied'].includes(state.route.page);
  if(['home','not-found','permission-denied'].includes(state.route.page)||isAuthenticationLayout||initialRouteIsUnknown){
    // Unknown direct URLs must render the Not Found fallback immediately,
    // without waiting for unrelated startup requests to finish.
    await render();
  }

  const [regionsResult,languagesResult,themesResult,settingsResult,identityResult]=await Promise.allSettled([
    withStartupTimeout(loadRegions,'Regions'),
    withStartupTimeout(loadLanguages,'Languages'),
    withStartupTimeout(loadThemes,'Themes'),
    withStartupTimeout(loadSettings,'Website settings'),
    withStartupTimeout(loadIdentity,'Identity')
  ]);

  if(settingsResult.status==='rejected'){
    console.warn('Website settings unavailable during startup',settingsResult.reason);
    state.settings={title:'3B TECH HUB',name:'3B TECH HUB',page_title:'3B TECH HUB',website_intro:''};
    state.logoUrl=null;
  }
  if(identityResult.status==='rejected'){
    console.warn('Identity unavailable during startup; using Visitor access',identityResult.reason);
    state.session=null;state.user=null;state.profile=null;state.role='Visitor';state.permissions=new Set();
  }
  if(state.user){
    const savedRegion=localStorage.getItem('3b-region');
    state.region=savedRegion||state.settings?.default_region||'GLOBAL';
    setClientRegion(state.region,{persist:true});
  }else{
    state.region='GLOBAL';
    setClientRegion('GLOBAL');
  }
  if(!localStorage.getItem('3b-language')){
    state.language=(state.regionRows||regions).find(x=>x.code===state.region)?.default_language_code||defaultLanguageByRegion[state.region]||state.settings?.default_language||'en';
  }
  applyPreferences();
  await render();

  // Theme values, module links and icon URLs enhance the already-visible Root.
  const enhancements=await Promise.allSettled([
    withStartupTimeout(loadThemeValues,'Theme values'),
    withStartupTimeout(getModules,'Modules').catch(()=>{state.modules=[];}),
    withStartupTimeout(loadIconUrls,'Icon URLs').catch(()=>{state.iconUrls=new Map();})
  ]);
  if(enhancements.some(x=>x.status==='rejected'))console.warn('Some optional website data could not be loaded',enhancements);
  await render();

  try{
    state.lifecycleCleanup=startLifecycle(supabase,{render,loadIdentity,rotateHeader,notify,getUserId:()=>state.user?.id,onNotification:async note=>{await loadNotificationActivities();if(state.notificationActivities.some(item=>item.id===note.id))notify(note.title||t('notifications'));}});
  }catch(error){console.warn('Website lifecycle could not start',error);}
}