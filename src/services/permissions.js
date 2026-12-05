import { useAuth } from "./authentication.js";

// Fine-grained Role-to-Permission assignments are not part of the canonical
// data model. Dashboard management is restricted to the Owner and Admin roles.
export function usePermissions() {
  const { role, loading } = useAuth();
  const allowed = role === "Owner" || role === "Admin";
  const can = () => allowed;
  return { can, permissions: new Set(), loading, error: "" };
}
