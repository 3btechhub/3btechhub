export function createSessionInitializer({getAuthClient,getSession,setSession,setAuthMessage,getActivePageAndLayout,render}){
 return async function initializeAuth(){
  const client=getAuthClient();
  if(!client?.auth){setAuthMessage(window.supabaseClientError||"Supabase authentication is not available.");render();return;}
  // Subscribe first so auth changes are not missed while the initial session
  // request or user verification is slow.
  client.auth.onAuthStateChange((_event,session)=>{
   const accessKey=value=>value?.user?value.user.id+":"+(value.user.app_metadata?.role||"Member"):null;
   const previousAccess=accessKey(getSession()),nextAccess=accessKey(session);
   setSession(session);
   if(previousAccess===nextAccess)return;
   const active=getActivePageAndLayout();
   if(active.layout==="profile-layout"&&!getSession()){location.hash="#/account?layout=sign-in-layout";return;}
   render();
  });
  try{
   const{data,error}=await client.auth.getSession();if(error)throw error;
   setSession(data.session);
   // Keep the visible route responsive while the optional user verification
   // request is in progress. A slow Auth request must never blank the app.
   render();
   if(getSession()){
    const verified=await client.auth.getUser();
    if(!verified.error&&verified.data?.user){
     setSession({...getSession(),user:verified.data.user});
     render();
    }
   }
   if(getActivePageAndLayout().layout==="profile-layout"&&!getSession())location.hash="#/account?layout=sign-in-layout";
  }catch(error){
   setAuthMessage(error.message||"Unable to connect to Supabase Auth.");
   render();
  }
 };
}
