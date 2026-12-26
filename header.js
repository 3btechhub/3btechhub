/* Header slots, brand identity, rotation, and notification panel. */
export function createHeaderModule({ $, esc, get, api, getUser, renderDocumentTitle, resolve }) {
let headerRotation=0,headerTitleMode="document",headerNotificationOpen=false,headerTimer=null,headerTitleTimer=null;
function headerBrandRecords(){return get("manager:brand-settings",[])}
function headerMedia(){return get("slot-media",[])}
function headerSlotDefaults(){return [
{id:"brand-mark",builtin:"brand-mark",label:"Brand Logo",type:"icon",value:"",mediaId:"",action:{type:"navigate",path:"/home"}},
{id:"brand-title",builtin:"brand-title",label:"Brand Title",type:"text",value:"3B TECH HUB",mediaId:"",action:{type:"none"}},
{id:"notification",builtin:"notification",label:"Notification",type:"icon",value:"",mediaId:"",action:{type:"open-panel",panel:"notification"}}
]}
function headerSlots(){const cfg=get("slot-config",{}),items=Array.isArray(cfg.header)?cfg.header:headerSlotDefaults();const normalized=items.filter(Boolean).map(x=>Object.assign({type:"icon",label:"Slot Item",action:{type:"none"}},x));if(!normalized.some(x=>x.builtin==="brand-title"))normalized.push(headerSlotDefaults()[1]);return normalized}
function headerMediaUrl(item){const m=headerMedia().find(x=>x.id===item.mediaId);return m&&(m.dataUrl||m.url)||""}
function headerSvg(name){const paths={notification:"M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4",home:"m3 10 9-7 9 7v10h-7v-7h-4v7H3z",account:"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0",root:"M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4",service:"M14 6a5 5 0 0 0-6.5 6.5L3 17l4 4 4.5-4.5A5 5 0 0 0 18 10l-3 3-4-4z",product:"m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5",navigation:"M4 6h16M4 12h16M4 18h16",close:"m6 6 12 12M18 6 6 18"};return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(paths[name]||"M5 3h14v18H5zM8 8h8M8 12h8")+'"/></svg>'}
function headerBrandLogo(){const b=headerBrandRecords(),logo=b.find(x=>x.type==="Logo"||x.id==="brand-logo"),images=get("manager:images",[]);return logo?.file||images.find(x=>x.id===(logo?.mediaId||logo?.media?.[0]))?.file||""}
function headerAvatar(){const currentUser=getUser(),m=currentUser?.user_metadata||{};return m.avatar_url||m.picture||m.profile_picture||m.photo_url||currentUser?.identities?.[0]?.identity_data?.avatar_url||""}
function headerTitleValue(item){const b=headerBrandRecords().find(x=>x.type==="Brand Title"||x.id==="brand-title");return b?.value||item.value||item.label||"3B TECH HUB"}
function headerSlotHTML(item){const media=headerMediaUrl(item);let content="";
if(item.type==="text"){if(item.builtin==="brand-title"&&headerTitleMode==="document")content=renderDocumentTitle(resolve());else content='<span class="slot-custom-text">'+esc(item.builtin==="brand-title"?headerTitleValue(item):item.value||item.label)+'</span>'}
else if(media)content='<img class="'+(item.type==="icon"?"slot-custom-icon":"slot-custom-image")+'" src="'+esc(media)+'" alt="'+esc(item.label)+'">';
else if(item.builtin==="brand-mark"){const avatarMode=headerRotation%2===1,avatar=headerAvatar(),logo=headerBrandLogo();content=avatarMode?(avatar?'<img class="header-user-avatar" src="'+esc(avatar)+'" alt="">':'<svg class="header-user-avatar-fallback" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="18" fill="currentColor" opacity=".12"/><circle cx="18" cy="13" r="6" fill="currentColor"/><path d="M6.5 31c.8-6.1 5.2-9.5 11.5-9.5s10.7 3.4 11.5 9.5" fill="currentColor"/></svg>'):logo?'<img class="header-brand-mark-image" src="'+esc(logo)+'" alt="">':'<span class="header-brand-mark">3B</span>'}
else if(item.builtin)content=headerSvg(item.builtin);
else content='<span class="slot-missing-media">＋</span>';
const action=item.builtin==="brand-mark"?{type:"navigate",path:headerRotation%2===1?"/account":"/home"}:item.action||{type:"none"};
const label=item.builtin==="brand-mark"?(headerRotation%2===1?"Account":"Home"):item.label||"Header item";
const cls=item.type==="text"?"header-title-slot":"header-icon-button";
if(action.type==="none")return '<span class="slot-item-static '+cls+'" aria-label="'+esc(label)+'">'+content+'</span>';
return '<button type="button" class="'+cls+'" aria-label="'+esc(label)+'" data-header-action="'+esc(item.id)+'">'+content+'</button>'}
function headerNotificationHTML(){if(!headerNotificationOpen)return "";return '<section class="header-notification-panel" role="dialog" aria-label="Notification panel"><h2>Notifications</h2><div id="header-notifications"><p class="header-no-notifications">Loading notifications...</p></div></section>'}
function renderHeader(){const el=$(".area-header");if(!el)return;const items=headerSlots();el.innerHTML='<div class="header-slot-grid">'+items.map(item=>'<div class="slot-cell '+(item.type==="text"?"slot-cell--title is-title":"slot-cell--icon")+' header-slot-cell">'+headerSlotHTML(item)+'</div>').join("")+'</div>'+headerNotificationHTML();if(headerNotificationOpen)loadHeaderNotifications()}
async function loadHeaderNotifications(){const box=$("#header-notifications");if(!box)return;if(!getUser()){box.innerHTML='<p class="header-no-notifications">Sign in to view notifications.</p>';return}try{const items=await api("/rest/v1/notification_deliveries?select=id,read_at,delivered_at,notification:notifications(title,message)&user_id=eq."+encodeURIComponent(getUser().id)+"&order=delivered_at.desc&limit=50");if(!$("#header-notifications"))return;box.innerHTML=items.length?items.map(x=>'<article class="header-notification-item '+(x.read_at?"is-read":"")+'" data-header-read="'+esc(x.id)+'"><strong>'+esc(x.notification?.title||"Notification")+'</strong><p>'+esc(x.notification?.message||"")+'</p><small>'+(x.read_at?"Read":"Unread")+'</small></article>').join(""):'<p class="header-no-notifications">No notification</p>'}catch(e){if(box)box.innerHTML='<p class="header-no-notifications">Notifications are unavailable.</p>'}}
function setHeaderNotification(open){headerNotificationOpen=Boolean(open);renderHeader()}
function startHeaderRotation(){if(headerTimer)clearInterval(headerTimer);if(headerTitleTimer)clearInterval(headerTitleTimer);headerTimer=setInterval(()=>{headerRotation++;renderHeader()},5000);headerTitleTimer=setInterval(()=>{headerTitleMode=headerTitleMode==="document"?"brand":"document";renderHeader()},5000)}
function updateHeaderTitle(){headerTitleMode="document";renderHeader()}
return { renderHeader, setHeaderNotification, startHeaderRotation, updateHeaderTitle, getHeaderSlots: headerSlots, loadHeaderNotifications, isNotificationOpen: () => headerNotificationOpen };
}
