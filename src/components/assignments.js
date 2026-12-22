import { getChildren } from "../relations/composition.js";

const layoutIds = [
 "dashboard-layout","overview-layout","sign-in-layout","sign-up-layout","profile-layout",
 "service-layout","product-layout","technician-layout","workshop-layout",
 "image-layout","video-layout","icon-layout","region-layout","language-layout",
 "theme-layout","color-mode-layout","user-layout","role-layout","permission-layout",
 "brand-layout","notification-layout","navigation-layout","activity-logs-layout",
 "customization-layout"
];

export const contentByLayout = Object.freeze(
 Object.fromEntries(layoutIds.map(layoutId => [layoutId,getChildren(layoutId)]))
);

export const formComponents = Object.freeze({
 "sign-in-form": getChildren("sign-in-form"),
 "sign-up-form": getChildren("sign-up-form"),
 "user-profile-display": getChildren("user-profile-display")
});
