import "./Page-Card.css";
import { PAGES } from "../data/Pages.js";

/**
 * Displays navigable pages and their optional supplied icons.
 * Root Page is structural and must never be represented by a PageCard.
 * This component does not create or select icons.
 */
export default function PageCard({ pages = PAGES, className = "" }) {
  const visiblePages = pages.filter(
    (page) => page.id !== "root" && page.type !== "root"
  );

  return (
    <nav className={`page-card-grid ${className}`.trim()} aria-label="Pages">
      {visiblePages.map((page) => (
        <a
          className="page-card"
          href={page.url}
          key={page.id}
          aria-label={`Go to ${page.name}`}
        >
          {page.icon ? (
            <span className="page-card__icon">{page.icon}</span>
          ) : null}
          <span className="page-card__name">{page.name}</span>
        </a>
      ))}
    </nav>
  );
}
