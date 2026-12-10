export async function createPrivateUrl(client,bucket,path,expiresIn=3600){
  if(!path)return null;
  const {data,error}=await client.storage.from(bucket).createSignedUrl(path,expiresIn);
  if(error)throw error;
  return data?.signedUrl||null;
}
export async function uploadPrivateFile(client,bucket,path,file,contentType=file?.type){
  return client.storage.from(bucket).upload(path,file,{contentType,upsert:false});
}
export async function removePrivateFile(client,bucket,path){
  if(!path)return {data:[],error:null};
  return client.storage.from(bucket).remove([path]);
}
