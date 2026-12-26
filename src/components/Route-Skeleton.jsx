export default function RouteSkeleton() {
  return (
    <div className="route-skeleton" role="status" aria-label="Loading interface" aria-live="polite" aria-busy="true">
      <span className="route-skeleton__sr-only">Loading interface</span>
      <div className="route-skeleton__heading">
        <span className="route-skeleton__bar route-skeleton__bar--title" />
        <span className="route-skeleton__bar route-skeleton__bar--subtitle" />
      </div>
      <div className="route-skeleton__grid" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <div className="route-skeleton__card" key={index}>
            <span className="route-skeleton__block" />
            <span className="route-skeleton__bar route-skeleton__bar--wide" />
            <span className="route-skeleton__bar route-skeleton__bar--short" />
          </div>
        ))}
      </div>
    </div>
  );
}
