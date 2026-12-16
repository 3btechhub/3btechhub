export async function restoreScrollAfterRoute(event,render){
  const savedY=Number(event?.state?.__3bScrollY??0);
  await render();
  requestAnimationFrame(()=>window.scrollTo(0,Number.isFinite(savedY)?savedY:0));
}

export function startLifecycle(client,{render,loadIdentity,rotateHeader,notify,getUserId,onNotification}){
  const scrollKey='__3bScrollY';
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  if(typeof history.state?.[scrollKey]!=='number'){
    history.replaceState({...(history.state||{}),[scrollKey]:window.scrollY||0},'',location.href);
  }
  const onRoute=event=>restoreScrollAfterRoute(event,render);
  const refreshAccess=async()=>{
    try{await loadIdentity();await render();}
    catch(error){console.error('Account access refresh failed',error);}
  };
  window.addEventListener('popstate',onRoute);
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
    data?.subscription?.unsubscribe?.();
    client.removeChannel(activityChannel);
    client.removeChannel(notificationChannel);
    client.removeChannel(accessChannel);
    window.clearInterval(interval);
  };
}
