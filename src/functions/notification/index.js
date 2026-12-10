export function notificationRecord(message,type='info'){
  return {id:crypto.randomUUID(),message:String(message),type,createdAt:new Date().toISOString()};
}
