import { useEffect, useMemo, useState } from "react";
import { supabase } from "../database/client.js";
import { useAuth } from "./authentication.js";
export function usePermissions() {
  const { user, profile, role, loading: authLoading } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    if (authLoading) { setLoading(true); return () => { active = false; }; }
    if (!user || !profile?.role_id || !supabase || role === "Owner") {
      setRows([]); setError(""); setLoading(false);
      return () => { active = false; };
    }
    setLoading(true);
    supabase.from("role_permissions").select("permission:permissions(name,action)").eq("role_id", profile.role_id)
      .then(({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) { setRows([]); setError(queryError.message); }
        else { setRows((data || []).map(item => item.permission).filter(Boolean)); setError(""); }
        setLoading(false);
      });
    return () => { active = false; };
  }, [user?.id, profile?.role_id, role, authLoading]);
  const permissions = useMemo(() => new Set(rows.map(row => row.name + ":" + row.action)), [rows]);
  const can = (name, action = "View") => role === "Owner" || permissions.has(name + ":" + action);
  return { can, permissions, loading: authLoading || loading, error };
}
