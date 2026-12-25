document.documentElement.classList.add("app-loading");

const readyCounts = { area: 0, component: 0 };
const requiredCounts = { area: 3, component: 11 };

document.addEventListener("app-part-ready", (event) => {
  const type = event.detail?.type;
  if (type in readyCounts) {
    readyCounts[type] += 1;
    if (
      readyCounts.area >= requiredCounts.area &&
      readyCounts.component >= requiredCounts.component
    ) {
      document.documentElement.classList.remove("app-loading");
      document.documentElement.classList.add("app-ready");
    }
  }
});

try {
  await Promise.all([
    import("./area/header/header.js"),
    import("./area/main/main.js"),
    import("./area/footer/footer.js")
  ]);
} catch (error) {
  console.error("Application startup failed:", error);
}
