// Show the same tender records as cards or a table.
import type { ReactNode } from "react";
import { usePrototype } from "./StateContext";
import { Icon, Status, NavigationLink as Link } from "./UI";
import "../styles/pages/tenders/tender-cards.css";

// Switch the register between table and card layouts.
export function TenderViewToggle() {
  const { tenderView, setTenderView } = usePrototype();
  const label = tenderView === "table" ? "Show tenders as cards" : "Show tenders as table";
  return <button className="button icon-only tender-view-toggle" aria-label={label} title={label}
    aria-pressed={tenderView === "cards"} aria-controls="tender-register"
    onClick={() => setTenderView(tenderView === "table" ? "cards" : "table")}>
    <Icon name={tenderView === "table" ? "grid" : "list"} />
  </button>;
}

// Describe the shared card fields for live and sample tenders.
type TenderCard = {
  id: string;
  title: string;
  reference: string;
  status: string;
  details: { label: string; value: string | number }[];
  href: string;
  action: string;
};

// Render the filtered tenders as compact cards.
export function TenderCards({ items, empty }: { items: TenderCard[]; empty: ReactNode }) {
  return <div id="tender-records" className="tender-cards-scroll" role="region" aria-label="Tender cards" tabIndex={0}>
    {items.length ? <ul className="tender-cards">{items.map((t) => <li className="tender-card" key={t.id}>
      <div className="tender-card-top"><span className="tender-card-reference"><Icon name="file" />{t.reference}</span><Status>{t.status}</Status></div>
      <h3><Link to={t.href}>{t.title}</Link></h3>
      <dl>{t.details.map((detail) => <div key={detail.label}><dt>{detail.label}</dt><dd>{detail.value}</dd></div>)}</dl>
      <Link className="button tender-card-action" to={t.href}>{t.action}<Icon name="right" /></Link>
    </li>)}</ul> : empty}
  </div>;
}
