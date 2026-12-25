import "./Page-Card.css";
import { PAGES } from "../data/Pages.js";

const CARD_SHAPES = [
  "pill",
  "hexagon",
  "diagonal",
  "asymmetric",
  "organic",
  "notched",
  "ticket",
];

/**
 * Displays navigable pages and their optional supplied icons.
 * Root Page is structural and must never be represented by a PageCard.
 * Each visible page receives a distinct shape in a repeating seven-style cycle.
 */
export default function PageCard({ pages = PAGES, className = "" }) {
  const visiblePages = pages.filter(
    (page) => page.id !== "root" && page.type !== "root"
  );

  return (
    <nav className={`page-card-grid ${className}`.trim()} aria-label="Pages">
      {visiblePages.map((page, index) => {
        const shape = CARD_SHAPES[index % CARD_SHAPES.length];

        return (
          <a
            className={`page-card page-card--${shape}`}
            href={page.url}
            key={page.id}
            aria-label={`Go to ${page.name}`}
            data-card-shape={shape}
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
