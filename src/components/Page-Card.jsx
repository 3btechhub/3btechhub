import "./Page-Card.css";
import { PAGES } from "../data/Pages.js";

function PageIcon({ name }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  switch (name) {
    case "dashboard":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "signin":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
          <path d="M14 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5" />
          <path d="M10 16l4-4-4-4M14 12H3" />
        </svg>
      );
    case "signup":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
          <circle cx="9" cy="8" r="4" />
          <path d="M2.5 20a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6" />
        </svg>
      );
    case "profile":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
      );
    default:
      return null;
  }
}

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
          <span className="page-card__icon">
            <PageIcon name={page.icon} />
          </span>
          <span className="page-card__name">{page.name}</span>
          <span className="page-card__url">{page.url}</span>
        </a>
      ))}
    </nav>
  );
}
