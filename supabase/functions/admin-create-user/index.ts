import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.120.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (request.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: cors });

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return new Response(JSON.stringify({ error: "Server configuration is incomplete" }), { status: 500, headers: cors });

  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers: cors });

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: userResult, error: authError } = await admin.auth.getUser(token);
  const actor = userResult?.user;
  if (authError || !actor) return new Response(JSON.stringify({ error: "Invalid session" }), { status: 401, headers: cors });

  const { data: userRoles, error: roleError } = await admin.from("user_roles").select("role_id, roles(name)").eq("user_id", actor.id);
  if (roleError) return new Response(JSON.stringify({ error: "Could not verify permissions" }), { status: 500, headers: cors });

  const roleRows = userRoles || [];
  const roleIds = roleRows.map((row: { role_id: string }) => row.role_id);
  const isOwner = roleRows.some((row: { roles?: { name?: string } }) => row.roles?.name === "Owner");
  let canCreateUsers = isOwner;
  if (!canCreateUsers && roleIds.length) {
    const { data: assigned, error: permissionError } = await admin.from("role_permissions").select("permissions(permission_key)").in("role_id", roleIds);
    if (permissionError) return new Response(JSON.stringify({ error: "Could not verify permissions" }), { status: 500, headers: cors });
    canCreateUsers = (assigned || []).some((row: { permissions?: { permission_key?: string } }) => row.permissions?.permission_key === "user.manage");
  }
  if (!canCreateUsers) return new Response(JSON.stringify({ error: "You do not have permission to create users" }), { status: 403, headers: cors });

  let body: { name?: string; email?: string; password?: string };
  try { body = await request.json(); } catch { return new Response(JSON.stringify({ error: "Invalid request body" }), { status: 400, headers: cors }); }
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
    return new Response(JSON.stringify({ error: "Enter a name, valid email and password of at least 8 characters" }), { status: 400, headers: cors });
  }
  if (email === "3btechhub@gmail.com" && actor.email !== "3btechhub@gmail.com") {
    return new Response(JSON.stringify({ error: "The permanent Owner account is protected" }), { status: 403, headers: cors });
  }

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name }
  });
  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 400, headers: cors });

  return new Response(JSON.stringify({ user: { id: data.user.id, email: data.user.email }, role: "Visitor" }), { status: 201, headers: cors });
});