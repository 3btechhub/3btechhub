import { renderRelation } from "../relations/composition.js";

export function renderUserProfile({currentSession,registry,formComponents,escapeHtml,renderModule}) {
 const user=currentSession?.user,meta=user?.user_metadata||{},app=user?.app_metadata||{};
 const values={"name-display":meta.full_name||meta.name||user?.email||"—","role-display":app.role||"Member","email-display":user?.email||"—"};
 const src=meta.avatar_url||meta.picture||app.avatar_url||"",safe=/^https?:\/\//i.test(src)?src:"";
 const initials=(values["name-display"]||"U").split(/\s+/).filter(Boolean).slice(0,2).map(x=>x.charAt(0).toUpperCase()).join("")||"U";
 const avatar=registry.has("user-avatar")?renderRelation("user-profile-display","user-avatar",renderModule,{src:safe,initials,escapeHtml}):"";
 const rows=(formComponents["user-profile-display"]||[]).filter(id=>["name-display","role-display","email-display"].includes(id)).map(id=>renderRelation("user-profile-display",id,renderModule,{value:values[id],escapeHtml})).join("");
 const signout=registry.has("sign-out-button")?renderRelation("user-profile-display","sign-out-button",renderModule,{}):"";
 return `<section class="component-panel profile-card" aria-label="User Profile">${avatar}${rows}${signout}<p class="form-message" id="profile-message" role="status" aria-live="polite"></p></section>`;
}