import { createClient } from "npm:@supabase/supabase-js@2.89.0";
const cors = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"GET, POST, PATCH, PUT, DELETE, OPTIONS"};
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{...cors,"Content-Type":"application/json"}});
const resources={website_projects:["id","name","slug","description","status","config","created_by"],root_items:["id","item_key","name","icon","enabled","position","layout","target"]} as const;
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY"),serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),auth=req.headers.get("Authorization");
 if(!url||!key)return json({error:"Backend configuration missing"},500);
 if(!auth?.startsWith("Bearer "))return json({error:"Authentication required"},401);
 const supabase=createClient(url,key,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data:userData,error:userError}=await supabase.auth.getUser();
 if(userError||!userData.user)return json({error:"Invalid or expired session"},401);
 const role=String(userData.user.app_metadata?.role??"").toLowerCase();
 if(role!=="owner"&&role!=="admin")return json({error:"Owner/Admin permission required"},403);
 const u=new URL(req.url),resource=u.searchParams.get("resource");
 if(resource==="supabase_management"){
   const mgmtToken=Deno.env.get("PROJECT_MGMT_TOKEN");
   if(!mgmtToken)return json({error:"Supabase Management API is not connected. Add PROJECT_MGMT_TOKEN as a server-side Edge Function secret."},503);
   const path=u.searchParams.get("path")||"projects/sburxeuxkrilbfppxylm";
   const segments=path.split("/");
   const clean=segments.length>0&&segments.every(p=>p.length>0&&/^[A-Za-z0-9._-]+$/.test(p));
   const allowed=clean&&(
     path==="projects/sburxeuxkrilbfppxylm"||
     path==="projects/sburxeuxkrilbfppxylm/functions"||
     path==="projects/sburxeuxkrilbfppxylm/secrets"||
     path==="projects/sburxeuxkrilbfppxylm/config/auth"||
     path==="projects/sburxeuxkrilbfppxylm/config/storage"||
     path==="projects/sburxeuxkrilbfppxylm/config/realtime"||
     path==="projects/sburxeuxkrilbfppxylm/postgrest"||
     (segments.length===4&&segments[0]==="projects"&&segments[1]==="sburxeuxkrilbfppxylm"&&segments[2]==="functions")
   );
   if(!allowed)return json({error:"This Supabase Management API path is not enabled."},403);
   if(!["GET","POST","PATCH","DELETE"].includes(req.method))return json({error:"Method not allowed"},405);
   if(req.method!=="GET"&&role!=="owner")return json({error:"Only the permanent Owner can change Supabase project settings."},403);
   if(req.method==="DELETE"&&path==="projects/sburxeuxkrilbfppxylm/functions/root-control")return json({error:"The Root Control API is protected and cannot be deleted from this interface."},403);
   let body:unknown=undefined;
   if(req.method!=="GET"){try{body=await req.json()}catch{return json({error:"Valid JSON body required"},400)}}
   const target="https://api.supabase.com/v1/"+path;
   const response=await fetch(target,{method:req.method,headers:{Authorization:"Bearer "+mgmtToken,Accept:"application/json","Content-Type":"application/json"},...(body!==undefined?{body:JSON.stringify(body)}:{})});
   const raw=await response.text();let parsed:unknown;try{parsed=JSON.parse(raw)}catch{parsed={message:raw.slice(0,1000)}}
   if(!response.ok)return json({error:(parsed as any)?.message||"Supabase Management API request failed",status:response.status},response.status);
   if(path.endsWith("/secrets")&&req.method==="GET"&&Array.isArray(parsed))parsed=parsed.map((x:any)=>({name:x.name,updated_at:x.updated_at}));
   if(req.method!=="GET")await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"supabase_management_"+req.method.toLowerCase(),resource:"supabase_management",resource_id:path,details:{secret_names:Array.isArray(body)?body.map((x:any)=>x.name).filter(Boolean):undefined}});
   return json({data:parsed},response.status);
 }
 if(resource==="github_api"){
   const token=Deno.env.get("GITHUB_TOKEN");
   if(!token)return json({error:"GitHub connection is not configured. Add GITHUB_TOKEN as a server-side Edge Function secret."},503);
   const method=req.method,endpoint=u.searchParams.get("endpoint")||"";
   const parts=endpoint.split("/");
   const clean=parts.length>0&&parts.every(p=>p.length>0&&/^[A-Za-z0-9._-]+$/.test(p));
   const allowed=clean&&(endpoint==="branches"||endpoint==="commits"||endpoint==="deployments"||endpoint==="pulls"||endpoint==="issues"||endpoint==="releases"||endpoint==="git/refs"||endpoint==="actions/runs"||endpoint==="actions/workflows"||(parts[0]==="contents"&&parts.length>=2)||(parts[0]==="actions"&&parts[1]==="workflows"&&parts.length===4&&parts[3]==="dispatches"));
   if(!allowed)return json({error:"This GitHub endpoint is not enabled in Root Manager."},403);
   if(!["GET","POST","PUT","PATCH","DELETE"].includes(method))return json({error:"Method not allowed"},405);
   if(method!=="GET"&&role!=="owner")return json({error:"Only the permanent Owner can write to GitHub."},403);
   let body:unknown=undefined;
   if(method!=="GET"){try{body=await req.json()}catch{return json({error:"Valid JSON body required"},400)}}
   const ref=u.searchParams.get("ref");
   const target="https://api.github.com/repos/3btechhub/3btechhub/"+endpoint+(ref?"?ref="+encodeURIComponent(ref):"");
   const response=await fetch(target,{method,headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28",...(body?{"Content-Type":"application/json"}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
   const raw=await response.text();let parsed:unknown;try{parsed=JSON.parse(raw)}catch{parsed={message:raw.slice(0,1000)}}
   if(!response.ok)return json({error:(parsed as any)?.message||"GitHub API request failed",status:response.status,details:parsed},response.status);
   if(method!=="GET")await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"github_"+method.toLowerCase(),resource:"github_api",resource_id:endpoint,details:{}});
   return json({data:parsed},response.status);
 }
 if(resource==="project_inspector"){
   if(!serviceKey)return json({error:"Secure server key is unavailable."},503);
   const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
   if(req.method!=="GET")return json({error:"Method not allowed"},405);
   const kind=u.searchParams.get("kind");
   if(kind==="extensions"){const {data,error}=await admin.rpc("root_visual_list_extensions");if(error)return json({error:error.message},400);return json({data})}
   if(kind==="migrations"){const {data,error}=await admin.rpc("root_visual_list_migrations");if(error)return json({error:error.message},400);return json({data})}
   return json({error:"Choose extensions or migrations."},400);
 }
 if(resource==="database_rows"){
   const tableName=u.searchParams.get("table_name");
   if(!tableName||!/^[a-z][a-z0-9_]{0,62}$/.test(tableName)||tableName==="root_audit_log")return json({error:"Valid public table is required."},400);
   if(!serviceKey)return json({error:"Secure table validation is unavailable."},503);
   const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
   const {data:tableList,error:listError}=await admin.rpc("root_visual_list_tables");
   if(listError)return json({error:listError.message},400);
   const known=Array.isArray(tableList)&&tableList.some((t:any)=>t.name===tableName);
   if(!known)return json({error:"Table not found in public schema."},404);
   if(req.method==="GET"){const {data,error}=await supabase.from(tableName).select("*").limit(100);if(error)return json({error:error.message},400);return json({data})}
   if(req.method==="POST"){
     let b:Record<string,unknown>;try{b=await req.json()}catch{return json({error:"Valid JSON body required"},400)}
     if(!b||typeof b!=="object"||Array.isArray(b))return json({error:"Record object required"},400);
     const {data,error}=await supabase.from(tableName).insert(b).select().single();if(error)return json({error:error.message},400);
     await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"create",resource:"database_rows",resource_id:tableName,details:{row_id:data.id}});
     return json({data},201);
   }
   const id=u.searchParams.get("id");if(!id)return json({error:"Row id is required"},400);
   if(req.method==="PATCH"){
     let b:Record<string,unknown>;try{b=await req.json()}catch{return json({error:"Valid JSON body required"},400)}
     if(!b||typeof b!=="object"||Array.isArray(b))return json({error:"Record object required"},400);
     delete b.id;
     const {data,error}=await supabase.from(tableName).update(b).eq("id",id).select().single();if(error)return json({error:error.message},400);
     await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"update",resource:"database_rows",resource_id:tableName,details:{row_id:id,fields:Object.keys(b)}});
     return json({data});
   }
   if(req.method==="DELETE"){
     const {data,error}=await supabase.from(tableName).delete().eq("id",id).select().single();if(error)return json({error:error.message},400);
     await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"delete",resource:"database_rows",resource_id:tableName,details:{row_id:id}});
     return json({data});
   }
   return json({error:"Method not allowed"},405);
 }
 if(resource==="audit_log"){
   const {data,error}=await supabase.from("root_audit_log").select("*").order("created_at",{ascending:false}).limit(200);
   if(error)return json({error:error.message},400); return json({data});
 }
 if(["auth_users","storage_buckets","storage_objects"].includes(resource)){
   if(!serviceKey)return json({error:"Secure server key is unavailable."},503);
   const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
   if(resource==="auth_users"){
     if(req.method==="GET"){const page=Math.max(1,Number(u.searchParams.get("page")||1));const {data,error}=await admin.auth.admin.listUsers({page,perPage:100});if(error)return json({error:error.message},400);return json({data:data.users.map(x=>({id:x.id,email:x.email,created_at:x.created_at,last_sign_in_at:x.last_sign_in_at,role:x.app_metadata?.role||"member",confirmed:!!x.email_confirmed_at}))})}
     if(req.method==="PATCH"){if(role!=="owner")return json({error:"Only the permanent Owner can change account roles."},403);let b:Record<string,unknown>;try{b=await req.json()}catch{return json({error:"Valid JSON body required"},400)};if(typeof b.user_id!=="string"||typeof b.role!=="string")return json({error:"User and role are required."},400);const next=String(b.role).toLowerCase();if(!["admin","member","visitor"].includes(next))return json({error:"Only Admin, Member or Visitor can be assigned. Owner is permanent and cannot be created or reassigned."},400);const {data:target,error:targetError}=await admin.auth.admin.getUserById(b.user_id);if(targetError||!target.user)return json({error:"User not found."},404);if(String(target.user.app_metadata?.role||"").toLowerCase()==="owner")return json({error:"The permanent Owner role cannot be changed."},403);if(next==="admin"&&String(target.user.app_metadata?.role||"member").toLowerCase()!=="member")return json({error:"Only a Member can be promoted to Admin."},400);const {data,error}=await admin.auth.admin.updateUserById(b.user_id,{app_metadata:{...target.user.app_metadata,role:next}});if(error)return json({error:error.message},400);await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"change_role",resource:"auth_users",resource_id:b.user_id,details:{role:next}});return json({data:{id:data.user.id,role:data.user.app_metadata?.role}})}
     return json({error:"Method not allowed"},405);
   }
   if(resource==="storage_buckets"){
     if(req.method==="GET"){const {data,error}=await admin.storage.listBuckets();if(error)return json({error:error.message},400);return json({data})}
     if(req.method==="POST"){let b:Record<string,unknown>;try{b=await req.json()}catch{return json({error:"Valid JSON body required"},400)};if(typeof b.name!=="string"||!b.name.trim())return json({error:"Bucket name required"},400);const {data,error}=await admin.storage.createBucket(b.name.trim(),{public:b.public===true,fileSizeLimit:typeof b.file_size_limit==="number"?b.file_size_limit:5242880});if(error)return json({error:error.message},400);await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"create_bucket",resource:"storage_buckets",resource_id:b.name,details:{public:b.public===true}});return json({data},201)}
     if(req.method==="DELETE"){const name=u.searchParams.get("bucket");if(!name)return json({error:"Bucket name required"},400);const {error}=await admin.storage.deleteBucket(name);if(error)return json({error:error.message},400);await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"delete_bucket",resource:"storage_buckets",resource_id:name,details:{}});return json({data:true})}
   }
   if(resource==="storage_objects"){
     const bucket=u.searchParams.get("bucket");if(!bucket)return json({error:"Bucket required"},400);
     if(req.method==="GET"){const {data,error}=await admin.storage.from(bucket).list(u.searchParams.get("path")||"",{limit:100,sortBy:{column:"name",order:"asc"}});if(error)return json({error:error.message},400);return json({data})}
     if(req.method==="POST"){let b:Record<string,unknown>;try{b=await req.json()}catch{return json({error:"Valid JSON body required"},400)};if(typeof b.path!=="string"||typeof b.content_base64!=="string")return json({error:"Object path and base64 file content required"},400);const bytes=Uint8Array.from(atob(b.content_base64),c=>c.charCodeAt(0));const {data,error}=await admin.storage.from(bucket).upload(b.path,bytes,{contentType:typeof b.content_type==="string"?b.content_type:"application/octet-stream",upsert:false});if(error)return json({error:error.message},400);await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"upload_object",resource:"storage_objects",resource_id:bucket+"/"+b.path,details:{size:bytes.length}});return json({data},201)}
     if(req.method==="DELETE"){const path=u.searchParams.get("path");if(!path)return json({error:"Object path required"},400);const {error}=await admin.storage.from(bucket).remove([path]);if(error)return json({error:error.message},400);await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"delete_object",resource:"storage_objects",resource_id:bucket+"/"+path,details:{}});return json({data:true})}
   }
 }
 if(resource==="database_policies"){
   if(!serviceKey)return json({error:"Secure policy designer backend is not configured."},503);
   const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
   const tableName=u.searchParams.get("table_name");
   if(req.method==="GET"){
     if(!tableName)return json({error:"Table name is required"},400);
     const {data,error}=await admin.rpc("root_visual_list_policies",{p_table_name:tableName});
     if(error)return json({error:error.message},400);
     return json({data});
   }
   if(req.method==="POST"){
     let body:Record<string,unknown>;try{body=await req.json()}catch{return json({error:"Valid JSON body required"},400)}
     if(typeof body.table_name!=="string"||typeof body.policy_name!=="string"||typeof body.command!=="string"||typeof body.role!=="string"||typeof body.template!=="string")return json({error:"Complete policy details are required."},400);
     const {data,error}=await admin.rpc("root_visual_create_policy",{p_table_name:body.table_name,p_policy_name:body.policy_name,p_command:body.command,p_role:body.role,p_template:body.template,p_owner_column:typeof body.owner_column==="string"?body.owner_column:"user_id"});
     if(error)return json({error:error.message},400);
     await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"create_policy",resource:"database_policies",resource_id:body.table_name,details:{policy:body.policy_name,command:body.command,role:body.role,template:body.template}});
     return json({data},201);
   }
   if(req.method==="DELETE"){
     const tableName=u.searchParams.get("table_name"),policyName=u.searchParams.get("policy_name");
     if(!tableName||!policyName)return json({error:"Table and policy names are required"},400);
     const {error}=await admin.rpc("root_visual_drop_policy",{p_table_name:tableName,p_policy_name:policyName});
     if(error)return json({error:error.message},400);
     await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"drop_policy",resource:"database_policies",resource_id:tableName,details:{policy:policyName}});
     return json({data:true});
   }
   return json({error:"Method not allowed"},405);
 }
 if(resource==="database_tables"){
   if(!serviceKey)return json({error:"Visual database designer is not configured: secure server key is unavailable."},503);
   const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
   if(req.method==="GET"){
     const {data,error}=await admin.rpc("root_visual_list_tables");
     if(error)return json({error:error.message},400);
     return json({data});
   }
   if(req.method==="POST"){
     let body:Record<string,unknown>;try{body=await req.json()}catch{return json({error:"Valid JSON body required"},400)}
     if(body.action!=="create_table"||typeof body.table_name!=="string"||!Array.isArray(body.columns))return json({error:"Select Create Table and provide table name and columns."},400);
     const {data,error}=await admin.rpc("root_visual_create_table",{p_table_name:body.table_name,p_columns:body.columns});
     if(error)return json({error:error.message},400);
     await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"create_table",resource:"database_tables",resource_id:body.table_name,details:{column_count:body.columns.length}});
     return json({data},201);
   }
   if(req.method==="PATCH"){
     let body:Record<string,unknown>;try{body=await req.json()}catch{return json({error:"Valid JSON body required"},400)}
     if(body.action!=="add_column"||typeof body.table_name!=="string"||typeof body.column_name!=="string"||typeof body.column_type!=="string")return json({error:"Select Add Column and provide all column details."},400);
     const {data,error}=await admin.rpc("root_visual_add_column",{p_table_name:body.table_name,p_column_name:body.column_name,p_type:body.column_type,p_nullable:body.nullable!==false});
     if(error)return json({error:error.message},400);
     await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"add_column",resource:"database_tables",resource_id:body.table_name,details:{column:body.column_name,type:body.column_type}});
     return json({data});
   }
   if(req.method==="DELETE"){
     const tableName=u.searchParams.get("table_name"),columnName=u.searchParams.get("column_name");
     if(!tableName)return json({error:"Table name is required"},400);
     if(columnName){const {error}=await admin.rpc("root_visual_drop_column",{p_table_name:tableName,p_column_name:columnName});if(error)return json({error:error.message},400);await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"drop_column",resource:"database_tables",resource_id:tableName,details:{column:columnName}});return json({data:true});}
     const {data,error}=await admin.rpc("root_visual_drop_table",{p_table_name:tableName});
     if(error)return json({error:error.message},400);
     await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"drop_table",resource:"database_tables",resource_id:tableName,details:{}});
     return json({data});
   }
   return json({error:"Method not allowed"},405);
 }


 if(resource==="notion_api"){
   const token=Deno.env.get("NOTION_API_KEY");
   if(!token)return json({error:"Notion is not connected. Add NOTION_API_KEY as a server-side Edge Function secret in Supabase Manager."},503);
   const path=u.searchParams.get("path")||"";
   const parts=path.split("/");
   const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
   const isRead=(path==="search"&&req.method==="POST")||
     (parts.length===2&&parts[0]==="pages"&&uuid.test(parts[1])&&req.method==="GET")||
     (parts.length===3&&parts[0]==="blocks"&&uuid.test(parts[1])&&parts[2]==="children"&&req.method==="GET")||
     (parts.length===2&&parts[0]==="databases"&&uuid.test(parts[1])&&req.method==="GET")||
     (parts.length===2&&parts[0]==="data_sources"&&uuid.test(parts[1])&&req.method==="GET")||
     (parts.length===3&&parts[0]==="data_sources"&&uuid.test(parts[1])&&parts[2]==="query"&&req.method==="POST");
   const isWrite=(path==="pages"&&req.method==="POST")||
     (parts.length===2&&parts[0]==="pages"&&uuid.test(parts[1])&&req.method==="PATCH")||
     (parts.length===3&&parts[0]==="blocks"&&uuid.test(parts[1])&&parts[2]==="children"&&req.method==="POST")||
     (parts.length===2&&parts[0]==="blocks"&&uuid.test(parts[1])&&["PATCH","DELETE"].includes(req.method))||
     (path==="databases"&&req.method==="POST")||
     (parts.length===2&&parts[0]==="databases"&&uuid.test(parts[1])&&req.method==="PATCH")||
     (parts.length===2&&parts[0]==="data_sources"&&uuid.test(parts[1])&&req.method==="PATCH");
   if(!isRead&&!isWrite)return json({error:"Notion endpoint or method is not enabled. Supported: search/query/read, create/update/archive pages, create/update databases and data sources, and create/update/delete blocks."},403);
   if(isWrite&&role!=="owner")return json({error:"Only the permanent Owner can create, update, archive or delete Notion content."},403);
   let body:unknown=undefined;
   if(req.method!=="GET"&&req.method!=="DELETE"){try{body=await req.json()}catch{return json({error:"Valid JSON body required"},400)}}
   const response=await fetch("https://api.notion.com/v1/"+path,{method:req.method,headers:{Authorization:"Bearer "+token,"Notion-Version":"2026-03-11","Content-Type":"application/json",Accept:"application/json"},...(body!==undefined?{body:JSON.stringify(body)}:{})});
   const raw=await response.text();let parsed:unknown;try{parsed=JSON.parse(raw)}catch{parsed={message:raw.slice(0,1000)}}
   if(!response.ok)return json({error:(parsed as any)?.message||"Notion API request failed",status:response.status,details:parsed},response.status);
   if(isWrite)await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"notion_"+req.method.toLowerCase(),resource:"notion_api",resource_id:path,details:{archived:(body as any)?.archived===true}});
   return json({data:parsed},response.status);
 }
 if(resource==="notion_sync"){
   if(role!=="owner")return json({error:"Only the permanent Owner can synchronize Notion with Supabase."},403);
   if(!serviceKey)return json({error:"Secure synchronization backend is unavailable. Configure SUPABASE_SERVICE_ROLE_KEY."},503);
   const notionToken=Deno.env.get("NOTION_API_KEY");
   if(!notionToken)return json({error:"Notion is not connected. Configure NOTION_API_KEY in Supabase Edge Function secrets."},503);
   if(req.method!=="POST")return json({error:"Method not allowed"},405);
   const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
   const registrySource="439ad32e-3574-8196-8a69-000b2c2517b6";
   const placementSource="439ad32e-3574-816e-8caf-000bd6055b81";
   const notionHeaders={Authorization:"Bearer "+notionToken,"Notion-Version":"2026-03-11","Content-Type":"application/json",Accept:"application/json"};
   const readAll=async(sourceId:string)=>{
     const all:any[]=[];let cursor:string|undefined;
     for(let page=0;page<100;page++){
       const response=await fetch("https://api.notion.com/v1/data_sources/"+sourceId+"/query",{
         method:"POST",headers:notionHeaders,body:JSON.stringify({page_size:100,...(cursor?{start_cursor:cursor}:{})})
       });
       const raw=await response.text();let payload:any;try{payload=JSON.parse(raw)}catch{payload={message:raw.slice(0,500)}}
       if(!response.ok)throw new Error("Notion query failed ("+response.status+"): "+(payload.message||JSON.stringify(payload)));
       if(!Array.isArray(payload.results))throw new Error("Notion returned an invalid data source response.");
       all.push(...payload.results);
       if(!payload.has_more)return all;
       if(!payload.next_cursor)throw new Error("Notion pagination ended without a next_cursor; sync aborted.");
       cursor=payload.next_cursor;
     }
     throw new Error("Notion data source exceeded the 10,000-page safety limit; sync aborted.");
   };
   const textProp=(p:any)=>{const v=p?.rich_text??p?.title??[];return Array.isArray(v)?v.map((x:any)=>x.plain_text??x.text?.content??"").join(""):""};
   const relation=(p:any,label:string,required=false)=>{
     const v=p?.relation;
     if(!Array.isArray(v)||v.length>(required?1:1)||p?.has_more)throw new Error(label+" relation must contain "+(required?"exactly one":"at most one")+" linked page.");
     if(required&&v.length!==1)throw new Error(label+" relation must contain exactly one linked page.");
     return v[0]?.id??null;
   };
   try{
     const [regPages,placePages]=await Promise.all([readAll(registrySource),readAll(placementSource)]);
     const registry=regPages.filter((p:any)=>!p.archived&&!p.in_trash).map((p:any)=>{
       const x=p.properties||{};const name=textProp(x.Name);
       if(!name.trim())throw new Error("Registry contains a record without Name.");
       return {notion_page_id:p.id,name:name.trim(),label:textProp(x.Label)||null,item_type:textProp(x.Type)||null,
         category:textProp(x.Category)||null,division:textProp(x.Division)||null,slug:textProp(x.Slug)||null,
         identity:textProp(x["পরিচয়"])||null,notion_url:p.url||null,notion_created_at:p.created_time||null,
         notion_last_edited_at:p.last_edited_time||null};
     });
     const placements=placePages.filter((p:any)=>!p.archived&&!p.in_trash).map((p:any)=>{
       const x=p.properties||{};const name=textProp(x.Name);
       if(!name.trim())throw new Error("Placement contains a record without Name.");
       const position=x.Position?.select?.name||"Inside";
       const target_page_id=relation(x.Target,"Target");
       const identity=textProp(x["পরিচয়"])||null;
       if(!["Inside","Before","After","Overlay","Fixed"].includes(position))throw new Error("Unsupported Placement Position: "+position);
       if(position==="Inside"&&target_page_id)throw new Error("Inside must not have a Target: "+name);
       if(position==="Fixed"&&!target_page_id&&!identity?.trim())throw new Error("Fixed without a Target must describe its viewport edge/anchor in পরিচয়: "+name);
       return {notion_page_id:p.id,name:name.trim(),element_page_id:relation(x.Element,"Element",true),
         parent_page_id:relation(x.Parent,"Parent"),position,target_page_id,
         region:textProp(x.Region)||null,order_no:typeof x.Order?.number==="number"?x.Order.number:null,
         identity,notion_url:p.url||null,
         notion_created_at:p.created_time||null,notion_last_edited_at:p.last_edited_time||null};
     });
     const names=new Set(),slugs=new Set();
     for(const r of registry){
       const key=r.name.toLocaleLowerCase();
       if(names.has(key))throw new Error("Duplicate Registry Name (case-insensitive): "+r.name);
       names.add(key);
       if(r.slug){const s=r.slug.toLocaleLowerCase();if(slugs.has(s))throw new Error("Duplicate Registry Slug: "+r.slug);slugs.add(s)}
     }
     const registryIds=new Set(registry.map((r:any)=>r.notion_page_id));
     const placementById=new Map(placements.map((p:any)=>[p.notion_page_id,p]));
     if(placementById.size!==placements.length)throw new Error("Duplicate Placement page IDs were returned.");
     for(const p of placements){
       if(!registryIds.has(p.element_page_id))throw new Error("Placement "+p.name+" points to a missing Registry Element.");
       if(p.parent_page_id&&!placementById.has(p.parent_page_id))throw new Error("Placement "+p.name+" points to a missing Parent.");
       if(p.target_page_id&&!placementById.has(p.target_page_id))throw new Error("Placement "+p.name+" points to a missing Target.");
       if(["Before","After","Overlay"].includes(p.position)&&!p.target_page_id)throw new Error(p.position+" requires Target: "+p.name);
       if(p.target_page_id===p.notion_page_id)throw new Error("Placement cannot target itself: "+p.name);
       if(["Before","After"].includes(p.position)){
         const t:any=placementById.get(p.target_page_id);
         if(t.parent_page_id!==p.parent_page_id||t.region!==p.region)throw new Error("Before/After Target must be a sibling in the same Parent and Region: "+p.name);
       }
     }
     for(const p of placements){let current:any=p,seen=new Set<string>();while(current?.parent_page_id){if(seen.has(current.notion_page_id))throw new Error("Circular Parent chain at "+p.name);seen.add(current.notion_page_id);current=placementById.get(current.parent_page_id);if(!current)break;}if(current&&seen.has(current.notion_page_id))throw new Error("Circular Parent chain at "+p.name);}
     const {data,error}=await admin.rpc("apply_notion_sync",{p_registry:registry,p_placements:placements});
     if(error)throw new Error("Supabase atomic sync rejected: "+error.message);
     await admin.from("notion_sync_runs").insert([
       {source_name:"Registry",status:"success",records_read:registry.length,records_written:registry.length,details:{data_source_id:registrySource}},
       {source_name:"Placement",status:"success",records_read:placements.length,records_written:placements.length,details:{data_source_id:placementSource}}
     ]);
     await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action:"notion_sync",resource:"notion_registry_placement",resource_id:registrySource+","+placementSource,details:{registry:registry.length,placements:placements.length}});
     return json({data:{...data,registry_pages_read:regPages.length,placement_pages_read:placePages.length,validation:"passed",direction:"Notion → Supabase"}});
   }catch(e){
     const message=e instanceof Error?e.message:"Notion synchronization failed";
     await admin.from("notion_sync_runs").insert([
       {source_name:"Registry",status:"failed",details:{error:message}},
       {source_name:"Placement",status:"failed",details:{error:message}}
     ]);
     return json({error:message},400);
   }
 }
 if(resource==="manager_data"){
   if(!serviceKey)return json({error:"Secure management data backend is unavailable."},503);
   const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
   const kind=u.searchParams.get("kind")||"records";
   const section=u.searchParams.get("section_key")||"";
   if(!/^[a-z0-9-]{1,64}$/.test(section))return json({error:"Valid section key is required."},400);
   const id=u.searchParams.get("id");
   if(!["records","layouts","settings"].includes(kind))return json({error:"Unsupported manager data type."},400);
   if(req.method!=="GET"&&role!=="owner")return json({error:"Only the permanent Owner can change management configuration."},403);
   if(kind==="records"){
     let q=admin.from("manager_records").select("*").eq("section_key",section).order("position",{ascending:true}).order("created_at",{ascending:false}).limit(250);
     if(u.searchParams.get("record_type"))q=q.eq("record_type",u.searchParams.get("record_type"));
     if(req.method==="GET"){const {data,error}=await q;if(error)return json({error:error.message},400);return json({data});}
     if(req.method==="POST"){
       let b:Record<string,unknown>;try{b=await req.json()}catch{return json({error:"Valid JSON body required"},400)}
       if(typeof b.name!=="string"||!b.name.trim())return json({error:"Record name is required."},400);
       const payload:Record<string,unknown>={section_key:section,record_type:typeof b.record_type==="string"?b.record_type:"item",name:b.name.trim(),slug:typeof b.slug==="string"?b.slug.trim()||null:null,description:typeof b.description==="string"?b.description:null,status:["active","draft","archived"].includes(String(b.status))?b.status:"active",data:b.data&&typeof b.data==="object"&&!Array.isArray(b.data)?b.data:{},position:Number.isFinite(Number(b.position))?Number(b.position):0,created_by:userData.user.id};if(typeof b.id==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(b.id))payload.id=b.id;
       const {data,error}=await admin.from("manager_records").insert(payload).select().single();if(error)return json({error:error.message},400);
       await admin.from("root_audit_log").insert({actor_id:userData.user.id,action:"create",resource:"manager_records",resource_id:data.id,details:{section,record_type:payload.record_type}});
       return json({data},201);
     }
     if(!id)return json({error:"Record id is required."},400);
     if(req.method==="PATCH"){
       let b:Record<string,unknown>;try{b=await req.json()}catch{return json({error:"Valid JSON body required"},400)}
       const payload:Record<string,unknown>={updated_at:new Date().toISOString()};
       for(const k of ["record_type","name","slug","description","status","data","position"])if(k in b)payload[k]=b[k];
       if(typeof payload.name==="string"&&!String(payload.name).trim())return json({error:"Record name cannot be empty."},400);
       if("status" in payload&&!["active","draft","archived"].includes(String(payload.status)))return json({error:"Invalid record status."},400);
       const {data,error}=await admin.from("manager_records").update(payload).eq("id",id).eq("section_key",section).select().single();if(error)return json({error:error.message},400);
       await admin.from("root_audit_log").insert({actor_id:userData.user.id,action:"update",resource:"manager_records",resource_id:id,details:{section,fields:Object.keys(payload)}});
       return json({data});
     }
     if(req.method==="DELETE"){
       const {data,error}=await admin.from("manager_records").delete().eq("id",id).eq("section_key",section).select().single();if(error)return json({error:error.message},400);
       await admin.from("root_audit_log").insert({actor_id:userData.user.id,action:"delete",resource:"manager_records",resource_id:id,details:{section}});
       return json({data});
     }
   }
   if(kind==="layouts"){
     if(req.method==="GET"){const {data,error}=await admin.from("manager_layouts").select("*").eq("section_key",section).order("created_at",{ascending:true});if(error)return json({error:error.message},400);return json({data});}
     if(req.method==="POST"){
       let b:Record<string,unknown>;try{b=await req.json()}catch{return json({error:"Valid JSON body required"},400)}
       if(typeof b.name!=="string"||!b.name.trim())return json({error:"Layout name is required."},400);
       if(b.is_default===true){const {error}=await admin.from("manager_layouts").update({is_default:false}).eq("section_key",section);if(error)return json({error:error.message},400)}
       const {data,error}=await admin.from("manager_layouts").insert({section_key:section,name:b.name.trim(),definition:b.definition&&typeof b.definition==="object"?b.definition:{},is_default:b.is_default===true,created_by:userData.user.id}).select().single();if(error)return json({error:error.message},400);
       await admin.from("root_audit_log").insert({actor_id:userData.user.id,action:"create_layout",resource:"manager_layouts",resource_id:data.id,details:{section,name:data.name}});
       return json({data},201);
     }
     if(!id)return json({error:"Layout id is required."},400);
     if(req.method==="PATCH"){
       let b:Record<string,unknown>;try{b=await req.json()}catch{return json({error:"Valid JSON body required"},400)}
       if(b.is_default===true){const {error}=await admin.from("manager_layouts").update({is_default:false}).eq("section_key",section);if(error)return json({error:error.message},400)}
       const payload:Record<string,unknown>={updated_at:new Date().toISOString()};
       if(typeof b.name==="string")payload.name=b.name.trim();
       if(b.definition&&typeof b.definition==="object")payload.definition=b.definition;
       if(typeof b.is_default==="boolean")payload.is_default=b.is_default;
       const {data,error}=await admin.from("manager_layouts").update(payload).eq("id",id).eq("section_key",section).select().single();if(error)return json({error:error.message},400);
       await admin.from("root_audit_log").insert({actor_id:userData.user.id,action:"update_layout",resource:"manager_layouts",resource_id:id,details:{section}});
       return json({data});
     }
     if(req.method==="DELETE"){
       const {data,error}=await admin.from("manager_layouts").delete().eq("id",id).eq("section_key",section).select().single();if(error)return json({error:error.message},400);
       await admin.from("root_audit_log").insert({actor_id:userData.user.id,action:"delete_layout",resource:"manager_layouts",resource_id:id,details:{section}});
       return json({data});
     }
   }
   if(kind==="settings"){
     const keyName=u.searchParams.get("setting_key")||"";
     if(!/^[a-z0-9._-]{1,100}$/.test(keyName))return json({error:"Valid setting key is required."},400);
     if(req.method==="GET"){const {data,error}=await admin.from("manager_settings").select("*").eq("setting_key",keyName).maybeSingle();if(error)return json({error:error.message},400);return json({data});}
     if(req.method==="PUT"||req.method==="POST"){
       let b:Record<string,unknown>;try{b=await req.json()}catch{return json({error:"Valid JSON body required"},400)}
       const {data,error}=await admin.from("manager_settings").upsert({setting_key:keyName,value:b.value??{},updated_by:userData.user.id,updated_at:new Date().toISOString()}).select().single();if(error)return json({error:error.message},400);
       await admin.from("root_audit_log").insert({actor_id:userData.user.id,action:"save_setting",resource:"manager_settings",resource_id:keyName,details:{}});
       return json({data});
     }
   }
   return json({error:"Method not allowed"},405);
 }
 if(!resource||!(resource in resources))return json({error:"Unsupported resource"},400);
 const typedResource=resource as keyof typeof resources;
 const allowed=resources[typedResource] as readonly string[];
 const audit=async(action:string,id:string|null,details:Record<string,unknown>={})=>{
   const {error}=await supabase.from(typedResource).select("id").limit(1);
   if(error)throw error;
   const result=await supabase.from("root_audit_log").insert({actor_id:userData.user.id,action,resource:typedResource,resource_id:id,details});
   if(result.error)throw result.error;
 };
 if(req.method==="GET"){
   const {data,error}=await supabase.from(typedResource).select("*").limit(100);
   if(error)return json({error:error.message},400);
   return json({data});
 }
 let body:Record<string,unknown>={};
 if(req.method!=="DELETE"){try{body=await req.json()}catch{return json({error:"Valid JSON body required"},400)};if(!body||typeof body!=="object"||Array.isArray(body))return json({error:"Object body required"},400)}
 if(req.method==="POST"){
   const payload=Object.fromEntries(Object.entries(body).filter(([k])=>allowed.includes(k)&&k!=="id"));
   if(typedResource==="website_projects"&&!payload.created_by)payload.created_by=userData.user.id;
   const {data,error}=await supabase.from(typedResource).insert(payload).select().single();
   if(error)return json({error:error.message},400);
   try{await audit("create",String((data as {id:string}).id),{fields:Object.keys(payload)})}catch{return json({error:"Created, but audit logging failed"},500)}
   return json({data},201);
 }
 const id=u.searchParams.get("id");if(!id)return json({error:"Record id is required"},400);
 if(req.method==="PATCH"){
   const payload=Object.fromEntries(Object.entries(body).filter(([k])=>allowed.includes(k)&&k!=="id"));
   if(!Object.keys(payload).length)return json({error:"No editable fields supplied"},400);
   const {data,error}=await supabase.from(typedResource).update(payload).eq("id",id).select().single();
   if(error)return json({error:error.message},400);
   try{await audit("update",id,{fields:Object.keys(payload)})}catch{return json({error:"Updated, but audit logging failed"},500)}
   return json({data});
 }
 if(req.method==="DELETE"){
   const {data,error}=await supabase.from(typedResource).delete().eq("id",id).select().single();
   if(error)return json({error:error.message},400);
   try{await audit("delete",id)}catch{return json({error:"Deleted, but audit logging failed"},500)}
   return json({data});
 }
 return json({error:"Method not allowed"},405);
});