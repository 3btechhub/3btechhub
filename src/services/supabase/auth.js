export async function getSession(client){return client.auth.getSession();}
export async function signIn(client,credentials){return client.auth.signInWithPassword(credentials);}
export async function signUp(client,credentials){return client.auth.signUp(credentials);}
export async function signOut(client){return client.auth.signOut();}
