import { useEffect, useState } from "react";

/**
 * Displays the name of the currently active view.
 *
 * If viewName is supplied, it takes priority. Otherwise the component reads
 * the active view title from [data-view-title], then from the main heading.
 * It watches the page so the label updates when the active view changes.
 */
export default function DocumentTitle({ viewName }) {
  const [currentTitle, setCurrentTitle] = useState(viewName || "");

  useEffect(() => {
    if (viewName) {
      setCurrentTitle(viewName);
      return;
    }

    const getActiveViewTitle = () => {
      const titleElement =
        document.querySelector("[data-view-title]") ||
        document.querySelector("main h1");

      const title =
        titleElement?.getAttribute("data-view-title") ||
        titleElement?.textContent?.trim() ||
        document.title;

      setCurrentTitle(title);
    };

    getActiveViewTitle();

    const observer = new MutationObserver(getActiveViewTitle);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["data-view-title"],
    });

    return () => observer.disconnect();
  }, [viewName]);

  return (
    <span className="document-title" aria-live="polite">
      {currentTitle}
    </span>
  );
}
