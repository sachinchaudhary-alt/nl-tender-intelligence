// Show a workbook source record in its own browser tab.
import { useEffect, useLayoutEffect } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { tenders } from "./data";
import { workbookBidders, workbookFindings } from './workbook';
import { Icon, Status } from "./UI";
import "../styles/pages/source-preview.css";

/** Standalone fixture preview: opening a tab never requires copying session data. */
export function EvidenceSource() {
  const { id, findingId } = useParams();
  const [params] = useSearchParams();
  const tender = tenders.find((item) => item.id === id);
  const bidder = workbookBidders.find((item) => item.id === params.get("bidder"));
  const source = id === "lt-cables" && bidder
    ? workbookFindings(bidder.name).find((item) => item.id === findingId && item.category !== "Commercial Bid")
    : undefined;
  // Apply the theme carried by the source-tab link.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = params.get("theme") === "classic" ? "classic" : "pastel";
  }, [params]);
  // Name the source tab from the available workbook reference.
  useEffect(() => {
    document.title = source ? `${source.document} · Evidence source · NPCL` : "Source unavailable · NPCL";
  }, [source]);

  return <main className="source-preview-page">
    <header className="source-preview-heading">
      <img src="/npcl-logo.png" alt="NPCL" width="100" />
      <div><h1>Evidence source preview</h1><span className="small muted">Supplied workbook sample / UI prototype</span></div>
    </header>
    {source && tender && bidder ? <section className="panel padded">
      <p className="context-line">{tender.title} · {tender.reference} · {bidder.name} · {source.category}</p>
      <h2><Icon name="file" /> {source.document === "Unavailable" ? "Evidence source unavailable" : source.document}</h2>
      <p className="source-reference-line"><span>{source.id} · {source.clause}{source.page !== "—" ? ` · Bid page ${source.page}` : ""}</span><span>bid_evaluation (3).xlsx · {source.workbookRef}</span></p>
      <Status>{source.sourceStatus ?? source.result}</Status>
      <h3>{source.requirement}</h3>
      <p className="notice">Original PDF unavailable. This record was imported from the supplied workbook; the original page has not been independently verified.</p>
      <h3>Workbook finding</h3><p>{source.finding}</p>
      {source.quote ? <div className="sample-paper">
        <p>Excerpt as supplied in workbook · {source.document}</p>
        <blockquote><mark>{source.quote}</mark></blockquote>
        <p>Workbook reference: {source.id} · {source.clause} · page {source.page}</p>
      </div> : <p>No submitted evidence or source page is available for this requirement.</p>}
      <h3>Requirement source</h3>
      <p>{source.clause}. Original tender source page unavailable.</p>
    </section> : <section className="panel padded"><h2>Source unavailable</h2><p>No evidence document is available for this reference. Commercial bids remain sealed.</p></section>}
    <p className="muted">Close this tab to return to your evaluation. Final decisions remain with the Evaluation Committee.</p>
  </main>;
}
