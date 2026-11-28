import React from "react";
import { usePermissions } from "../../services/permissions.js";
import { PageSkeleton } from "../page-skeleton/index.jsx";
export function PermissionGuard({ permission, action = "View", children }) {
  const { can, loading, error } = usePermissions();
  if (loading) return <PageSkeleton variant="dashboard" />;
  if (error) return <main className="page-shell"><section className="card"><h1>Access could not be verified</h1><p className="error-message">{error}</p></section></main>;
  if (!can(permission, action)) return <main className="page-shell"><section className="card"><h1>Access denied</h1><p>You do not have permission to view this page.</p></section></main>;
  return children;
}
