export function slugify(value){
  return String(value||'').toLowerCase().trim().normalize('NFKD')
    .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}
export function validateMedia(kind,file,externalUrl){
  if((!file||!file.size)&&!externalUrl) return {ok:false,reason:'source'};
  if(!file||!file.size) return {ok:/^https:\/\//i.test(externalUrl),reason:'url'};
  const photo=kind==='photo';
  const allowed=photo?['image/jpeg','image/png','image/webp','image/gif']:['video/mp4','video/webm'];
  const max=photo?5242880:10485760;
  return {ok:allowed.includes(file.type)&&file.size<=max,reason:'file'};
}
export function safeHttpsUrl(value){
  try{const u=new URL(value);return u.protocol==='https:'?u.href:null;}catch{return null;}
}
