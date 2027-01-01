import { createDisplayCard } from "../display-card/display-card.js";

// User Display Card: presents the signed-in user's available identity details.
export function createUserDisplayCard(user={}) {
  const metadata=user.user_metadata||{};
  const appMetadata=user.app_metadata||{};
  const name=metadata.name||metadata.full_name||metadata.fullName||"";
  const role=appMetadata.role||metadata.role||"";
  return createDisplayCard({
    className:"component--user-display-card",
    title:name||user.email||"User",
    fields:[
      {label:"Name",value:name},
      {label:"Role",value:role},
      {label:"Email",value:user.email||""}
    ]
  });
}
