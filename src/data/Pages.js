export const PAGES = [
  {
    id: "home",
    name: "Home",
    url: "#/home",
    icon: null,
    title: "Home",
  },
  {
    id: "account",
    name: "Account",
    url: "#/account",
    icon: null,
    title: "Account",
    accountView: "signin",
  },
];

export function getPageByUrl(url) {
  return PAGES.find((page) => page.url === url) ?? PAGES[0];
}
