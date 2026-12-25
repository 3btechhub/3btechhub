export const PAGES = [
  {
    id: "dashboard",
    name: "Dashboard",
    url: "#/dashboard",
    icon: null,
    title: "Dashboard",
  },
  {
    id: "signin",
    name: "Sign In",
    url: "#/signin",
    icon: null,
    title: "Sign In",
    accountView: "signin",
  },
  {
    id: "signup",
    name: "Sign Up",
    url: "#/signup",
    icon: null,
    title: "Sign Up",
    accountView: "signup",
  },
  {
    id: "profile",
    name: "Profile",
    url: "#/profile",
    icon: null,
    title: "Profile",
    accountView: "profile",
  },
];

export function getPageByUrl(url) {
  return PAGES.find((page) => page.url === url) ?? PAGES[0];
}
