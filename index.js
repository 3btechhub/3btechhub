import("./area/main/main.js").catch((error) => {
  console.error("Main Area registration failed:", error);
});
import("./area/header/header.js").catch((error) => {
  console.error("Header Area registration failed:", error);
});
import("./area/footer/footer.js").catch((error) => {
  console.error("Footer Area registration failed:", error);
});
