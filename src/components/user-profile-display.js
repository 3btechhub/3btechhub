import { renderParent } from "../relations/composition.js";
export function renderUserProfile(props) {
 const user=props.currentSession?.user,meta=user?.user_metadata||{},app=user?.app_metadata||{};
 const values={"name-display":meta.full_name||meta.name||user?.email||"—","role-display":app.role||"Member","email-display":user?.email||"—"};
 const src=meta.avatar_url||meta.picture||app.avatar_url||"",safe=/^https?:\/\//i.test(src)?src:"";
 const initials=(values["name-display"]||"U").split(/\s+/).filter(Boolean).slice(0,2).map(x=>x.charAt(0).toUpperCase()).join("")||"U";
 return renderParent("user-profile-display",({children}) =>
  `<section class="component-panel profile-card" aria-label="User Profile">${children["user-avatar"]||""}${children["name-display"]||""}${children["role-display"]||""}${children["email-display"]||""}${children["sign-out-button"]||""}<p class="form-message" id="profile-message" role="status" aria-live="polite"></p></section>`,
  props.renderModule,props,{
   "user-avatar":()=>({src:safe,initials,escapeHtml:props.escapeHtml}),
   "name-display":()=>({value:values["name-display"],escapeHtml:props.escapeHtml}),
   "role-display":()=>({value:values["role-display"],escapeHtml:props.escapeHtml}),
   "email-display":()=>({value:values["email-display"],escapeHtml:props.escapeHtml}),
   "sign-out-button":()=>({})
  });
}