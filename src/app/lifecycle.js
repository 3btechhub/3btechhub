export function startLifecycle(client,{render,loadIdentity,rotateHeader,notify,getUserId}){
  const onRoute=()=>render();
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
  const interval=window.setInterval(rotateHeader,5000);
  return ()=>{
    window.removeEventListener('popstate',onRoute);
    data?.subscription?.unsubscribe?.();
    client.removeChannel(activityChannel);
    window.clearInterval(interval);
  };
}