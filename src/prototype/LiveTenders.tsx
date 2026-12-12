// Show public notices, original attachments and demo evaluation links.
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { fetchTenderDocument } from "../services/liveTenders";
import { usePrototype } from "./StateContext";
const Evaluation = lazy(() => import("./Evaluation").then((m) => ({ default: m.Evaluation })));
import { Back, Icon, Modal, PageTitle, ScrollTable, Status, NavigationLink as Link } from "./UI";
import "../styles/pages/tenders/live-tenders.css";
import { TenderCards, TenderViewToggle } from "./TenderCards";

// Link directly to the public NPCL tender website.
function SourceLink() {
  return <a href="https://www.noidapower.com/tenders" target="_blank" rel="noopener noreferrer">NPCL source website</a>;
}

// Search public notices without changing their source statuses.
export function LiveTenderRegister({ onSample, onCreate }: { onSample: () => void; onCreate: () => void }) {
  const { liveTenders: live, canEdit, tenderView } = usePrototype();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("all");
  const years = [...new Set(live.items.map((t) => t.tender_date.slice(0, 4)).filter(Boolean))].sort().reverse();
  const filtered = live.items.filter((t) => (year === "all" || t.tender_date.startsWith(year)) && `${t.nitno} ${t.tender_desc}`.toLowerCase().includes(query.trim().toLowerCase()));
  const emptyState = <div className="empty"><h3>{live.error ? "Live tenders unavailable" : "No matching tenders"}</h3><p>{live.error ? "Retry or open the NPCL source website." : "Try another search or year."}</p>{(query || year !== "all") && <button className="button" onClick={() => { setQuery(""); setYear("all"); }}>Clear filters</button>}</div>;
  return <section className="panel tender-panel" id="tender-register" aria-labelledby="live-register-heading">
    <div className="section-heading">
      <div><h2 id="live-register-heading">Live NPCL tenders</h2><p className="register-summary" role="status">{filtered.length} of {live.items.length} tenders · {live.updatedAt ? `Fetched ${live.updatedAt} IST` : "Public NPCL register"}</p></div>
      <div className="register-controls">
        <TenderViewToggle />
        <Link className="button icon-only" to="/review-evaluation" aria-label="Review evaluation" title="Review evaluation"><Icon name="task" /></Link>
        <button className="button icon-only" onClick={onSample} aria-label="Sample workspace" title="Sample workspace"><Icon name="analytics" /></button>
        <button className="button icon-only" data-loading={live.loading} disabled={live.loading} onClick={() => void live.refresh()} aria-label={live.loading ? "Loading tenders" : "Refresh tenders"} title={live.loading ? "Loading…" : "Refresh"}><Icon name="refresh" /></button>
        <label className="search"><Icon name="search" /><input type="search" aria-label="Search live tenders" placeholder="Search title or NIT reference" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <label className="live-year"><select aria-label="Tender year" value={year} onChange={(e) => setYear(e.target.value)}><option value="all">All years</option>{years.map((y) => <option key={y}>{y}</option>)}</select></label>
        {canEdit && <button className="button primary" onClick={onCreate}><Icon name="edit" />Create tender</button>}
      </div>
    </div>
    {live.error && <div className="notice" role="alert">{live.error} {live.items.length > 0 && "Showing the last fetched records."} <button className="button icon-only" disabled={live.loading} onClick={() => void live.refresh()} aria-label="Retry" title="Retry"><Icon name="refresh" /></button></div>}
    {live.loading && !live.items.length ? <div className="empty" role="status">Loading tenders from NPCL…</div> : tenderView === "cards" ? <TenderCards empty={emptyState} items={filtered.map((t) => ({
      id: String(t.srno), title: t.tender_desc, reference: t.nitno, status: t.tender_status || "Unavailable",
      details: [{ label: "Tender date", value: t.tender_date || "Unavailable" }, { label: "Valid to (source)", value: t.valid_to || "Unavailable" }, { label: "Documents", value: t.files.length }],
      href: `/live-tenders/${t.srno}/documents`, action: "View documents",
    }))} /> : <ScrollTable label="Live NPCL tender register">
      <table><thead><tr><th>Tender / NIT reference</th><th>Description</th><th>Tender date</th><th>Valid to (source)</th><th>Source status</th><th>Documents</th></tr></thead>
        <tbody>{filtered.map((t) => <tr key={t.srno} className="clickable-row" onClick={(e) => { if (!(e.target as HTMLElement).closest("a, button") && !window.getSelection()?.toString()) navigate(`/live-tenders/${t.srno}/documents`); }}>
          <td><strong>{t.nitno}</strong></td><td className="live-description">{t.tender_desc}</td><td>{t.tender_date || "Unavailable"}</td><td>{t.valid_to || "Unavailable"}</td>
          <td><Status>{t.tender_status || "Unavailable"}</Status></td>
          <td><Link className="row-link" to={`/live-tenders/${t.srno}/documents`} aria-label={`View ${t.files.length} documents for ${t.nitno}`} title="View documents"><Icon name="folder" />{t.files.length}<Icon name="right" /></Link></td>
        </tr>)}</tbody>
      </table>
      {!filtered.length && emptyState}
    </ScrollTable>}
  </section>;
}

// View or download original public attachments.
export function LiveTenderDocuments() {
  const { id } = useParams();
  const { liveTenders: live } = usePrototype();
  const tender = live.items.find((t) => String(t.srno) === id);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<{ url: string; name: string } | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const previewUrl = useRef("");
  // Cancel attachment requests and release preview URLs on exit.
  useEffect(() => () => { requestRef.current?.abort(); requestRef.current = null; URL.revokeObjectURL(previewUrl.current); }, [id]);
  // Release the temporary file URL when closing its preview.
  const closePreview = () => { URL.revokeObjectURL(previewUrl.current); previewUrl.current = ""; setPreview(null); };
  // Fetch one original attachment for viewing or download.
  const open = async (filename: string, action: "view" | "download") => {
    if (!tender?.files.includes(filename)) return;
    requestRef.current?.abort();
    const request = new AbortController();
    requestRef.current = request;
    const timeout = window.setTimeout(() => request.abort(), 60000);
    setBusy(filename); setError("");
    try {
      const blob = await fetchTenderDocument(filename, request.signal);
      if (request.signal.aborted) return;
      const url = URL.createObjectURL(blob);
      if (action === "view") {
        URL.revokeObjectURL(previewUrl.current); previewUrl.current = url; setPreview({ url, name: filename });
      } else {
        const anchor = document.createElement("a");
        anchor.href = url; anchor.download = filename;
        document.body.appendChild(anchor); anchor.click(); anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (cause) {
      if (requestRef.current === request) setError(request.signal.aborted ? "The document request timed out. Please retry." : cause instanceof Error ? cause.message : "Could not load the document. Check your connection and retry.");
    } finally { window.clearTimeout(timeout); if (requestRef.current === request) setBusy(""); }
  };
  if (!tender) return <><Back /><PageTitle title={live.loading ? "Loading tender…" : "Tender unavailable"} /><p role="status">{live.error || (live.loading ? "Fetching the public NPCL register." : "This tender is not in the current NPCL response.")}</p><button className="button icon-only" disabled={live.loading} onClick={() => void live.refresh()} aria-label="Retry" title="Retry"><Icon name="refresh" /></button><SourceLink /></>;
  return <div className="live-documents">
    <div className="page-band tender-navigation-band"><div className="live-topbar"><Back>Live tenders</Back><div className="live-tender-heading"><h1>{tender.nitno}</h1><details className="compact-page-help"><summary>Tender description</summary><p>{tender.tender_desc}</p></details></div><Link className="button primary live-topbar-action" to={`/live-tenders/${tender.srno}/demo-evaluation`}><Icon name="analytics" />Open demo evaluation</Link></div></div>
    <section className="panel tender-panel">
      <div className="section-heading"><div><h2>Tender documents</h2><p className="register-summary">{tender.files.length} attachments · Tender date: {tender.tender_date || "Unavailable"} · Valid to: {tender.valid_to || "Unavailable"}</p></div><div className="actions"><Status>{tender.tender_status || "Unavailable"}</Status><Link className="button" to={`/review-evaluation?tender=${encodeURIComponent(`live:${tender.srno}`)}`} data-help="Start a document-selection review for this live tender. Select public criteria references and add bidder files; no automated analysis is performed.">Review bidder submissions<Icon name="right" /></Link></div></div>
      {error && <p className="notice" role="alert">{error}</p>}
      {busy && <p role="status" className="live-source-note">Loading {busy}…</p>}
      <ScrollTable label={`Documents for ${tender.nitno}`}>
        <table><thead><tr><th>Document</th><th>File type</th><th>Actions</th></tr></thead><tbody>{tender.files.map((filename) => {
          const isPdf = /\.pdf$/i.test(filename);
          return <tr key={filename}><td><span className="inline-icon"><Icon name="file" />{filename}</span></td><td>{filename.split(".").pop()?.toUpperCase() || "File"}</td><td><div className="actions">{isPdf && <button className="button icon-only" disabled={Boolean(busy)} onClick={() => void open(filename, "view")} aria-label={`View ${filename}`} title="View PDF"><Icon name="view" /></button>}<button className="button icon-only" disabled={Boolean(busy)} onClick={() => void open(filename, "download")} aria-label={`Download ${filename}`} title="Download"><Icon name="download" /></button></div></td></tr>;
        })}</tbody></table>
        {!tender.files.length && <div className="empty"><h3>No attachments supplied</h3><p>The source API lists no documents for this tender.</p></div>}
      </ScrollTable>
    </section>
    {preview && <Modal title={preview.name} close={closePreview}><a className="button icon-only" href={preview.url} download={preview.name} aria-label="Download PDF" title="Download PDF"><Icon name="download" /></a><p className="small muted">If your browser cannot display the PDF, download it to read.</p><iframe className="live-pdf" title={preview.name} src={preview.url} /></Modal>}
  </div>;
}

// Pair live notice context with the fixed workbook example.
export function LiveDemoEvaluation() {
  const { id } = useParams();
  const { liveTenders: live } = usePrototype();
  const tender = live.items.find((t) => String(t.srno) === id);
  if (!tender) return <><Back to="/tenders">Live tenders</Back><PageTitle title={live.loading ? "Loading tender…" : "Tender unavailable"} /><p role="status">{live.error || (live.loading ? "Fetching the public NPCL register." : "This tender is not in the current NPCL response.")}</p></>;
  return <Suspense fallback={<p role="status">Loading evaluation…</p>}><Evaluation tenderId="lt-cables" live={tender} /></Suspense>;
}
