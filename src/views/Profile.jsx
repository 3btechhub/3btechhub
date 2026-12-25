import { useEffect, useState } from "react";
import { useAuth } from "../auth/Auth.jsx";
import "./Profile.css";

export default function Profile() {
  const { user, role, loading, updateDisplayName, signOut } = useAuth();
  const currentName =
    user?.user_metadata?.display_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "";
  const avatarUrl =
    user?.user_metadata?.avatar_url ||
    user?.identities?.[0]?.identity_data?.avatar_url ||
    "";

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(currentName);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");

  useEffect(() => {
    setName(currentName);
  }, [currentName]);

  if (loading) {
    return <div className="profile-page"><p>Loading profile...</p></div>;
  }

  if (!user) {
    return <div className="profile-page"><p>Please sign in to view your profile.</p></div>;
  }

  const handleLeftAction = () => {
    setEditing(false);
    setName(currentName);
    setMessage("");
  };

  const handleRightAction = async () => {
    setBusy(true);
    setMessage("");

    if (editing) {
      const nextName = name.trim();
      if (!nextName) {
        setMessage("Name cannot be empty.");
        setMessageType("error");
        setBusy(false);
        return;
      }

      const { error } = await updateDisplayName(nextName);
      if (error) {
        setMessage(error.message || "Unable to update name.");
        setMessageType("error");
      } else {
        setEditing(false);
        setMessage("Name updated.");
        setMessageType("success");
      }
    } else {
      const { error } = await signOut();
      if (error) {
        setMessage(error.message || "Unable to sign out.");
        setMessageType("error");
      }
    }

    setBusy(false);
  };

  return (
    <section className="profile-page">
      <div className="profile-card">
        {avatarUrl ? (
          <img className="profile-avatar" src={avatarUrl} alt="User avatar" />
        ) : (
          <div className="profile-avatar profile-avatar-fallback" aria-label="User avatar">
            {(currentName || user.email || "U").charAt(0).toUpperCase()}
          </div>
        )}

        <div className="profile-details">
          <div className="profile-detail">
            <span className="profile-label">User Name</span>
            {editing ? (
              <input
                className="profile-name-input"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoFocus
                maxLength={80}
                aria-label="User name"
              />
            ) : (
              <span className="profile-value">{currentName}</span>
            )}
          </div>
          <div className="profile-detail">
            <span className="profile-label">User Role</span>
            <span className="profile-value">{role}</span>
          </div>
          <div className="profile-detail">
            <span className="profile-label">User Email</span>
            <span className="profile-value">{user.email || "—"}</span>
          </div>
        </div>

        {message && (
          <p className={`profile-message profile-message-${messageType}`} role="status">
            {message}
          </p>
        )}

        <div className="profile-actions">
          <button
            type="button"
            className="profile-edit-button"
            onClick={editing ? handleLeftAction : () => {
              setName(currentName);
              setMessage("");
              setEditing(true);
            }}
            disabled={busy}
          >
            {editing ? "Cancel" : "Edit"}
          </button>
          <button
            type="button"
            className={editing ? "profile-save-button" : "profile-signout-button"}
            onClick={handleRightAction}
            disabled={busy}
          >
            {busy ? "Please wait..." : editing ? "Save" : "Sign Out"}
          </button>
        </div>
      </div>
    </section>
  );
}
