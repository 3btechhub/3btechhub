export function startLifecycle(client,{render,loadIdentity,rotateHeader}){
  const onRoute=()=>render();
  window.addEventListener('popstate',onRoute);
  const {data}=client.auth.onAuthStateChange(async()=>{
    await loadIdentity();
    await render();
  });
  const interval=window.setInterval(rotateHeader,5000);
  return ()=>{
    window.removeEventListener('popstate',onRoute);
    data?.subscription?.unsubscribe?.();
    window.clearInterval(interval);
  };
}
