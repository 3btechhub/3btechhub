import { useRoute, navigate } from "../lib/useRoute.js";

const sampleItems = [
  { id: "item-01", title: "Sample item 01", description: "A sample record for the List View." },
  { id: "item-02", title: "Sample item 02", description: "A second sample record for navigation testing." },
  { id: "item-03", title: "Sample item 03", description: "A third sample record for navigation testing." },
];

export default function Home() {
  const route = useRoute();
  const detailMatch = route.match(/^\/home\/detail\/([^/]+)$/);
  const view = detailMatch ? "detail" : route === "/home/list" ? "list" : "overview";
  const selectedItem = detailMatch
    ? sampleItems.find((item) => item.id === decodeURIComponent(detailMatch[1]))
    : null;

  if (view === "list") {
    return (
      <section className="view-content" data-page-controller="Home" data-view="List View">
        <h1>List View</h1>
        <p className="muted">Select an item to open its Detail View.</p>
        <div className="item-list">
          {sampleItems.map((item) => (
            <button className="list-item" key={item.id} onClick={() => navigate(`/home/detail/${item.id}`)}>
              <span>{item.title}</span>
              <span aria-hidden="true">→</span>
            </button>
          ))}
        </div>
        <button className="text-button" onClick={() => navigate("/home")}>Back to Overview</button>
      </section>
    );
  }

  if (view === "detail") {
    return (
      <section className="view-content" data-page-controller="Home" data-view="Detail View">
        <h1>Detail View</h1>
        {selectedItem ? (
          <article className="detail-card">
            <h2>{selectedItem.title}</h2>
            <p>{selectedItem.description}</p>
            <small>Item ID: {selectedItem.id}</small>
          </article>
        ) : (
          <p className="muted">The requested item was not found in the sample list.</p>
        )}
        <button className="primary-button" onClick={() => navigate("/home/list")}>Back to List View</button>
      </section>
    );
  }

  return (
    <section className="view-content" data-page-controller="Home" data-view="Overview">
      <h1>Overview</h1>
      <p className="muted">This is the default view of the Home page.</p>
      <div className="action-row">
        <button className="primary-button" onClick={() => navigate("/home/list")}>Open List View</button>
        <button className="secondary-button" onClick={() => navigate("/home/detail/item-01")}>Open a Detail View</button>
      </div>
    </section>
  );
}
