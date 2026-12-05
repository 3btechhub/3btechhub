import { useAuth } from "./authentication.js";

// Fine-grained Role-to-Permission assignments are not part of the canonical
// data model. Dashboard management is restricted to Owner and Admin.
export function usePermissions() {
  const { user, role, loading } = useAuth();
  const allowed = role === "Owner" || role === "Admin";
  const can = (name) => allowed || (name === "account.profile" && Boolean(user) && role !== "Visitor");
  return { can, permissions: new Set(), loading, error: "" };
}
