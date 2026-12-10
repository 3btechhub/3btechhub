export async function recentActivities(client,limit=30){
  return client.from('activity').select('id,action,entity,entity_id,summary,created_at').order('created_at',{ascending:false}).limit(limit);
}
