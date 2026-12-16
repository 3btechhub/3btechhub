export async function restoreScrollAfterRoute(event,render){
  const savedY=Number(event?.state?.__3bScrollY??0);
  await render();
  requestAnimationFrame(()=>window.scrollTo(0,Number.isFinite(savedY)?savedY:0));
}

export function restoreAnchorTarget(hash){
  if(!hash||hash==='#')return false;
  let id;
  try{id=decodeURIComponent(String(hash).replace(/^#/,'').trim());}catch{return false;}
  if(!id)return false;
  requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView());
  return true;
}

export function initializeScrollRestoration(){
  const scrollKey='__3bScrollY';
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  if(typeof history.state?.[scrollKey]!=='number'){
    history.replaceState({...(history.state||{}),[scrollKey]:window.scrollY||0},'',location.href);
  }
  let saveScheduled=false;
  const saveScroll=()=>{
    if(saveScheduled)return;
    saveScheduled=true;
    requestAnimationFrame(()=>{
      saveScheduled=false;
      history.replaceState({...(history.state||{}),[scrollKey]:window.scrollY||0},'',location.href);
    });
  };
  window.addEventListener('scroll',saveScroll,{passive:true});
  const initialY=Number(history.state?.[scrollKey]??0);
  if(location.hash)restoreAnchorTarget(location.hash);
  else requestAnimationFrame(()=>window.scrollTo(0,Number.isFinite(initialY)?initialY:0));
  return ()=>window.removeEventListener('scroll',saveScroll);
}

export function startLifecycle(client,{render,loadIdentity,rotateHeader,notify,getUserId,onNotification}){
  const cleanupScroll=initializeScrollRestoration();
  let currentPath=location.pathname;
  const onRoute=async event=>{
    const nextPath=location.pathname;
    const samePath=nextPath===currentPath;
    currentPath=nextPath;
    if(samePath){
      if(location.hash)restoreAnchorTarget(location.hash);
      else{
        const savedY=Number(event?.state?.__3bScrollY??0);
        requestAnimationFrame(()=>window.scrollTo(0,Number.isFinite(savedY)?savedY:0));
      }
      return;
    }
    await restoreScrollAfterRoute(event,render);
  };
  const onHashChange=()=>restoreAnchorTarget(location.hash);
  const refreshAccess=async()=>{
    try{await loadIdentity();await render();}
    catch(error){console.error('Account access refresh failed',error);}
  };
  window.addEventListener('popstate',onRoute);
  window.addEventListener('hashchange',onHashChange);
  const {data}=client.auth.onAuthStateChange(async()=>{
    await loadIdentity();
    await render();
  });
  const activityChannel=client.channel('activity-notifications')
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'activity'},payload=>{
      const actorId=payload.new?.actor_id;
      const currentUserId=getUserId?.();
      if(currentUserId&&actorId!==currentUserId&&payload.new?.summary)notify?.(payload.new.summary);
    }).subscribe();
  const notificationChannel=client.channel('targeted-notifications')
    .on('postgres_changes',{event:'*',schema:'public',table:'notification'},payload=>{
      if(payload.new?.status==='sent')onNotification?.(payload.new);
    }).subscribe();
  const accessChannel=client.channel('account-navigation-access')
    .on('postgres_changes',{event:'*',schema:'public',table:'user_role'},payload=>{
      const affectedUser=payload.new?.user_id||payload.old?.user_id;
      if(affectedUser&&affectedUser===getUserId?.())refreshAccess();
    })
    .on('postgres_changes',{event:'*',schema:'public',table:'role_permission'},()=>refreshAccess())
    .subscribe();
  const interval=window.setInterval(rotateHeader,5000);
  return ()=>{
    window.removeEventListener('popstate',onRoute);
    window.removeEventListener('hashchange',onHashChange);
    cleanupScroll();
    data?.subscription?.unsubscribe?.();
    client.removeChannel(activityChannel);
    client.removeChannel(notificationChannel);
    client.removeChannel(accessChannel);
    window.clearInterval(interval);
  };
}
