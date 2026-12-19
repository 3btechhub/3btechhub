const PAGE_ROUTES = {
  Root: "index.html",
  Account: "pages/account/index.html",
  Administration: "pages/administration/index.html",
  Content: "pages/content/index.html",
  Preference: "pages/preference/index.html",
  Setting: "pages/setting/index.html",
  Structure: "pages/structure/index.html",
  Profile: "layouts/account/profile/index.html",
  "Reset Password": "layouts/account/reset-password/index.html",
  "Sign In": "layouts/account/sign-in/index.html",
  "Sign Up": "layouts/account/sign-up/index.html",
  Video: "layouts/content/video/index.html",
  User: "layouts/administration/user/index.html",
  Navigation: "layouts/setting/navigation/index.html",
  Page: "layouts/structure/page/index.html",
  Color: "layouts/preference/color/index.html",
  Brand: "layouts/setting/brand/index.html",
  Permission: "layouts/administration/permission/index.html",
  Notification: "layouts/setting/notification/index.html",
  Region: "layouts/preference/region/index.html",
  Feature: "layouts/setting/feature/index.html",
  Image: "layouts/content/image/index.html",
  Activity: "layouts/setting/activity/index.html",
  Role: "layouts/administration/role/index.html",
  Icon: "layouts/content/icon/index.html",
  File: "layouts/content/file/index.html",
  Direction: "layouts/preference/direction/index.html",
  Layout: "layouts/structure/layout/index.html",
  Theme: "layouts/preference/theme/index.html",
  Relation: "layouts/content/relation/index.html",
  Language: "layouts/preference/language/index.html"
};

const PAGE_CHILDREN = {
  Root: ["Account", "Administration", "Content", "Preference", "Setting", "Structure"],
  Administration: ["User", "Role", "Permission"],
  Content: ["Image", "Icon", "Video", "Relation", "File"],
  Preference: ["Region", "Language", "Theme", "Color", "Direction"],
  Setting: ["Navigation", "Notification", "Activity", "Feature", "Brand"],
  Structure: ["Page", "Layout"]
};

class PageCardGrid extends HTMLElement {
  connectedCallback() {
    const pageName = this.dataset.pageName || "Root";
    const children = PAGE_CHILDREN[pageName] || [];
    const script = [...document.scripts].find(item =>
      new URL(item.src, location.href).pathname.endsWith("/components/page-card-grid.js")
    );
    const base = script
      ? new URL(script.src, location.href).pathname.slice(0, -"components/page-card-grid.js".length)
      : "/";
    this.classList.add("component-card-grid");
    this.replaceChildren();

    for (const name of children) {
      const route = PAGE_ROUTES[name];
      const target = route ? base + route : null;
      if (!target) continue;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "component-card";
      card.dataset.pageTarget = name;
      card.textContent = name;
      card.addEventListener("click", () => window.location.assign(target));
      this.append(card);
    }
  }
}

if (!customElements.get("page-card-grid")) {
  customElements.define("page-card-grid", PageCardGrid);
}
