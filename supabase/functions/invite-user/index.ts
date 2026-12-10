import { createClient } from "@supabase/supabase-js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://3btechhub.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
};

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json(405, { error: "Method not allowed." });

  const authorization = request.headers.get("Authorization");
  if (!authorization) return json(401, { error: "Authentication required." });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey) return json(500, { error: "Invitation service is not configured." });

  const userClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: authorization } }
  });
  const adminClient = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  const { data: authData, error: authError } = await userClient.auth.getUser();
  if (authError || !authData.user) return json(401, { error: "Authentication required." });

  const { data: assignments, error: assignmentError } = await adminClient
    .from("user_role")
    .select("role_id")
    .eq("user_id", authData.user.id);
  if (assignmentError) return json(500, { error: "Could not verify account permissions." });

  const roleIds = (assignments || []).map((row) => row.role_id);
  const { data: roles, error: roleError } = await adminClient
    .from("role")
    .select("name")
    .in("id", roleIds);
  if (roleError) return json(500, { error: "Could not verify account permissions." });
  if (!(roles || []).some((role) => role.name === "Owner")) return json(403, { error: "Only the Owner can invite users." });

  let payload: { email?: unknown; name?: unknown };
  try { payload = await request.json(); }
  catch { return json(400, { error: "Invalid request body." }); }

  const email = String(payload.email || "").trim().toLowerCase();
  const name = String(payload.name || "").trim().slice(0, 120);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400, { error: "Enter a valid email address." });

  const { data, error } = await adminClient.auth.admin.inviteUserByEmail(email, {
    data: name ? { name } : {}
  });
  if (error) return json(400, { error: error.message });
  return json(201, { invited: true, user_id: data.user?.id, email: data.user?.email });
});
