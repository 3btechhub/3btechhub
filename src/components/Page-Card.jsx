import "./Page-Card.css";
import { PAGES } from "../data/Pages.js";

/**
 * Displays page information and an optional icon supplied by the page registry.
 * This component does not create or select icons.
 */
export default function PageCard({ pages = PAGES, className = "" }) {
  return (
    <nav className={`page-card-grid ${className}`.trim()} aria-label="Pages">
      {pages.map((page) => (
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
          <span className="page-card__url">{page.url}</span>
        </a>
      ))}
    </nav>
  );
}
