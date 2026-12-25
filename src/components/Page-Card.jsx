import "./Page-Card.css";
import { PAGES } from "../data/Pages.js";

/**
 * Visual treatment is assigned by each Page's purpose, not its list position.
 * Keep IDs stable so a page keeps its identity if its display name changes.
 */
const PAGE_CARD_STYLES = {
  home: "home",
  account: "account",
  settings: "settings",
  content: "content",
  media: "media",
  preferences: "preferences",
  customization: "customization",
  administration: "administration",
};

const DEFAULT_CARD_STYLE = "general";

/**
 * Displays navigable regular Pages with purpose-based visual styles.
 * Root Page is structural and must never be represented by a PageCard.
 */
export default function PageCard({ pages = PAGES, className = "" }) {
  const visiblePages = pages.filter(
    (page) => page.id !== "root" && page.type !== "root"
  );

  return (
    <nav className={`page-card-grid ${className}`.trim()} aria-label="Pages">
      {visiblePages.map((page) => {
        const style = PAGE_CARD_STYLES[page.id] ?? DEFAULT_CARD_STYLE;

        return (
          <a
            className={`page-card page-card--${style}`}
            href={page.url}
            key={page.id}
            aria-label={`Go to ${page.name}`}
            data-card-style={style}
          >
            {page.icon ? (
              <span className="page-card__icon">{page.icon}</span>
            ) : null}
            <span className="page-card__name">{page.name}</span>
          </a>
        );
      })}
    </nav>
  );
}
