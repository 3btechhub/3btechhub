export async function selectRows(client,table,columns='*',configure=query=>query){
  return configure(client.from(table).select(columns));
}
export async function insertRow(client,table,row,returning='*'){
  return client.from(table).insert(row).select(returning).single();
}
export async function updateRow(client,table,id,values){
  return client.from(table).update(values).eq('id',id);
}
export async function deleteRow(client,table,id){
  return client.from(table).delete().eq('id',id);
}
