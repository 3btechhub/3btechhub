import {renderUserAvatar} from "./user-avatar.js";
import {renderNameDisplay} from "./name-display.js";
import {renderRoleDisplay} from "./role-display.js";
import {renderEmailDisplay} from "./email-display.js";
import {renderSignOutButton} from "./buttons/sign-out-button.js";
export function renderUserProfile({currentSession,registry,formComponents,escapeHtml}) {
 const user=currentSession?.user,meta=user?.user_metadata||{},app=user?.app_metadata||{};
 const values={"name-display":meta.full_name||meta.name||user?.email||"—","role-display":app.role||"Member","email-display":user?.email||"—"};
 const src=meta.avatar_url||meta.picture||app.avatar_url||"",safe=/^https?:\/\//i.test(src)?src:"";
 const initials=(values["name-display"]||"U").split(/\s+/).filter(Boolean).slice(0,2).map(x=>x.charAt(0).toUpperCase()).join("")||"U";
 const avatar=registry.has("user-avatar")?renderUserAvatar(safe,initials,escapeHtml):"";
 const renderers={"name-display":renderNameDisplay,"role-display":renderRoleDisplay,"email-display":renderEmailDisplay};
 const rows=(formComponents["user-profile-display"]||[]).filter(id=>renderers[id]).map(id=>renderers[id](values[id],escapeHtml)).join("");
 const signout=registry.has("sign-out-button")?renderSignOutButton():"";
 return `<section class="component-panel profile-card" aria-label="User Profile">${avatar}${rows}${signout}<p class="form-message" id="profile-message" role="status" aria-live="polite"></p></section>`;
}
