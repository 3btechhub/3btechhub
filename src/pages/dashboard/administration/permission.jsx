import { PageSkeleton } from "../../../components/page-skeleton/index.jsx";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Card } from "../../../elements/card/index.jsx";
import { Input } from "../../../elements/input/index.jsx";
import { Selector } from "../../../elements/selector/index.jsx";
import { Button } from "../../../elements/button/index.jsx";
import { useAuth } from "../../../services/authentication.js";
import { supabase } from "../../../database/client.js";

const actions = ["View", "Create", "Update", "Delete", "Assign", "AssignMember", "Upload", "Deactivate", "ManageSecurity"];
const actionLabels = { Assign: "Assign Permission / Role", AssignMember: "Assign Member", ManageSecurity: "Manage Security" };

export function PermissionPage() {
  const { role } = useAuth();
  const owner = role === "Owner";
  const [rows, setRows] = useState([]);
  const [roles, setRoles] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [name, setName] = useState("");
  const [action, setAction] = useState("View");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const [permissionResult, roleResult, assignmentResult] = await Promise.all([
      supabase.from("permissions").select("*").order("name").order("action"),
      supabase.from("roles").select("id,name,is_system").order("name"),
      supabase.from("role_permissions").select("role_id,permission_id")
    ]);
    const failure = permissionResult.error || roleResult.error || assignmentResult.error;
    if (failure) setError(failure.message);
    setRows(permissionResult.data || []);
    setRoles(roleResult.data || []);
    setAssignments(assignmentResult.data || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const grouped = useMemo(() => rows.reduce((result, permission) => {
    (result[permission.name] ||= []).push(permission);
    return result;
  }, {}), [rows]);

  function choose(permission) {
    setSelected(permission);
    setName(permission.name);
    setAction(permission.action);
    setError("");
    setNotice("");
  }

  function reset() {
    setSelected(null);
    setName("");
    setAction("View");
    setError("");
    setNotice("");
  }

  const isAssigned = (roleId, permissionId) =>
    assignments.some(item => item.role_id === roleId && item.permission_id === permissionId);

  async function toggleAssignment(roleRow, permission, checked) {
    if (!owner || roleRow.name === "Owner" || busy) return;
    setBusy(true);
    setError("");
    const result = checked
      ? await supabase.from("role_permissions").insert({ role_id: roleRow.id, permission_id: permission.id })
      : await supabase.from("role_permissions").delete().eq("role_id", roleRow.id).eq("permission_id", permission.id);
    if (result.error) setError(result.error.message);
    else {
      setAssignments(current => checked
        ? [...current, { role_id: roleRow.id, permission_id: permission.id }]
        : current.filter(item => !(item.role_id === roleRow.id && item.permission_id === permission.id)));
      setNotice("Permission matrix updated.");
    }
    setBusy(false);
  }

  async function save(event) {
    event.preventDefault();
    if (!owner) return;
    if (!name.trim()) { setError("Name is required."); return; }
    setBusy(true);
    setError("");
    const result = selected
      ? await supabase.from("permissions").update({ name: name.trim(), action }).eq("id", selected.id)
      : await supabase.from("permissions").insert({ name: name.trim(), action });
    if (result.error) setError(result.error.message);
    else {
      setNotice("Permission saved.");
      reset();
      await load();
    }
    setBusy(false);
  }

  async function remove() {
    if (!selected || !owner || busy || !window.confirm("Delete this Permission? Existing Role assignments must permit deletion.")) return;
    setBusy(true);
    setError("");
    const { error: deleteError } = await supabase.from("permissions").delete().eq("id", selected.id);
    if (deleteError) setError(deleteError.message);
    else {
      setNotice("Permission deleted.");
      reset();
      await load();
    }
    setBusy(false);
  }

  if (loading) return <PageSkeleton variant="form" />;

  return (
    <main className="page-shell">
      <Card size="large" title="Permission Editor">
        <form className="field-stack" onSubmit={save}>
          <Input label="Name" value={name} onChange={event => setName(event.target.value)} disabled={!owner} required />
          <Selector label="Action" options={actions.map(value => ({ value, label: actionLabels[value] || value }))} value={action} onChange={event => setAction(event.target.value)} disabled={!owner} />
          {!owner && <p className="muted">Admin can view Permissions and the matrix. Only Owner can manage Permission definitions and assignments.</p>}
          {error && <p className="error-message" role="alert">{error}</p>}
          {notice && <p className="success-message" role="status">{notice}</p>}
          <div className="action-row">
            <Button type="submit" disabled={!owner || busy}>{selected ? "Save" : "Create"}</Button>
            <Button type="button" variant="quiet" onClick={reset}>Cancel</Button>
            <Button type="button" variant="quiet" disabled={!selected || !owner || busy} onClick={remove}>Delete</Button>
          </div>
        </form>
      </Card>

      <Card size="large" title="Role × Resource × Action Matrix">
        <p className="muted">The same central policy controls Navigation, Pages, Sections, Content and Actions. Owner grants are permanent and read-only in this matrix.</p>
        {Object.keys(grouped).length ? (
          <div className="permission-matrix-scroll">
            <table className="permission-matrix">
              <thead><tr><th scope="col">Resource</th><th scope="col">Action</th>{roles.map(roleRow => <th scope="col" key={roleRow.id}>{roleRow.name}</th>)}</tr></thead>
              {Object.entries(grouped).map(([resource, permissions]) => (
                <tbody key={resource}>
                  <tr className="permission-resource-row"><th scope="rowgroup" colSpan={roles.length + 2}>{resource}</th></tr>
                  {permissions.map(permission => (
                    <tr key={permission.id}>
                      <th scope="row">{resource}</th>
                      <td>{actionLabels[permission.action] || permission.action}</td>
                      {roles.map(roleRow => <td key={roleRow.id}>
                        <input type="checkbox" aria-label={roleRow.name + " " + resource + " " + permission.action}
                          checked={isAssigned(roleRow.id, permission.id)}
                          disabled={!owner || roleRow.name === "Owner" || busy}
                          onChange={event => toggleAssignment(roleRow, permission, event.target.checked)} />
                      </td>)}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        ) : <p>No Permission definitions available.</p>}
      </Card>

      <Card title="Existed List" iconName="permission-list-viewer">
        {rows.length ? <div className="record-list">{rows.map(permission => (
          <button className={"record-row" + (selected?.id === permission.id ? " selected" : "")} type="button" key={permission.id} onClick={() => choose(permission)}>
            <strong>{permission.name}</strong><span>{actionLabels[permission.action] || permission.action}</span>
          </button>
        ))}</div> : <p>No Permissions available.</p>}
      </Card>
    </main>
  );
}
