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
  },
];

export function getPageByUrl(url) {
  return (
    PAGES.find(
      (page) => url === page.url || url.startsWith(`${page.url}/`)
    ) ?? PAGES[0]
  );
}
