import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { usePrototype } from "./StateContext";
import type { Tender } from "./data";
import { Back, Icon, PageTitle, Status, NavigationLink as Link } from "./UI";
import "./review-evaluation.css";

type ReviewFile = { id: string; name: string; size: number; modified: number };
type ReviewBidder = { id: string; name: string; files: ReviewFile[] };
export type ReviewSession = { tenderFiles: ReviewFile[]; bidders: ReviewBidder[]; submitted: boolean };
const newBidder = (): ReviewBidder => ({ id: crypto.randomUUID(), name: "", files: [] });
const newSession = (): ReviewSession => ({ tenderFiles: [], bidders: [], submitted: false });
const accepted = ".pdf,.doc,.docx,.xls,.xlsx,.zip,.png,.jpg,.jpeg";

function FileSelection({ label, files, onChange, disabled }: {
  label: string; files: ReviewFile[]; onChange: (files: ReviewFile[]) => void; disabled: boolean;
}) {
  const [message, setMessage] = useState("");
  const select = (event: ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(event.target.files ?? []);
    const valid = incoming.filter((file) => /\.(pdf|docx?|xlsx?|zip|png|jpe?g)$/i.test(file.name));
    const merged = [...files];
    for (const file of valid) {
      if (!merged.some((f) => f.name === file.name && f.size === file.size && f.modified === file.lastModified)) {
        merged.push({ id: crypto.randomUUID(), name: file.name, size: file.size, modified: file.lastModified });
      }
    }
    onChange(merged);
    setMessage(`${merged.length - files.length} file(s) added.${valid.length < incoming.length ? " Unsupported files skipped. Use PDF, Word, Excel, ZIP or images." : ""}`);
    event.target.value = "";
  };
  return <div className="review-file-selection">
    <label className="review-picker">
      <span className="inline-icon"><Icon name="upload" />{label}</span>
      <span className="small muted">Choose one or more files. In the folder, press Ctrl+A to select all.</span>
      <input type="file" multiple accept={accepted} aria-label={label} onChange={select} disabled={disabled} />
    </label>
    <p className="small muted">PDF, Word, Excel, ZIP or images · {files.length} selected</p>
    {message && <p className="small" role="status">{message}</p>}
    {files.length > 0 && <ul className="review-file-list" aria-label={`${label}: selected files`}>
      {files.map((file) => <li key={file.id}>
        <Icon name="file" />
        <span><strong>{file.name}</strong><span className="cell-detail">{(file.size / 1024).toFixed(1)} KB · Selected locally</span></span>
        <button type="button" className="button icon-only" disabled={disabled} aria-label={`Remove ${file.name}`} title="Remove file" onClick={() => onChange(files.filter((f) => f.id !== file.id))}><Icon name="remove" /></button>
      </li>)}
    </ul>}
  </div>;
}

export function ReviewEvaluation() {
  const s = usePrototype();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [tenderId, setTenderId] = useState(() => s.items.some((t) => t.id === params.get("tender")) ? params.get("tender")! : s.items[0]?.id ?? "");
  const [error, setError] = useState("");
  const [tenderSearch, setTenderSearch] = useState("");
  const matchingTenders = s.items.filter((t) => `${t.title} ${t.reference}`.toLowerCase().includes(tenderSearch.trim().toLowerCase()));
  const selectedTender = s.items.find((t) => t.id === tenderId);
  const session = s.reviewSessions[tenderId] ?? null;
  const update = (change: Partial<ReviewSession>) => {
    setError("");
    s.setReviewSessions((prev) => ({
      ...prev, [tenderId]: { ...(prev[tenderId] ?? newSession()), ...change, submitted: false },
    }));
  };
  const current = session ?? { tenderFiles: [], bidders: [], submitted: false };
  const updateBidder = (bidderId: string, change: Partial<ReviewBidder>) => update({ bidders: current.bidders.map((b) => b.id === bidderId ? { ...b, ...change } : b) });
  const evaluate = (event: FormEvent) => {
    event.preventDefault();
    if (!s.canEdit) return;
    if (!current.tenderFiles.length) return setError("Select at least one tender document.");
    if (!current.bidders.length || current.bidders.some((b) => !b.name.trim() || !b.files.length)) return setError("Enter a name and select at least one document for every bidder.");
    const names = current.bidders.map((b) => b.name.trim().toLowerCase());
    if (new Set(names).size !== names.length) return setError("Use a different company name for each bidder.");
    s.setReviewSessions((prev) => ({ ...prev, [tenderId]: { ...current, bidders: current.bidders.map((b) => ({ ...b, name: b.name.trim() })), submitted: true } }));
    s.log(`Opened evaluation demo with ${current.tenderFiles.length} tender document(s) and ${current.bidders.length} bidder(s); no files analysed`);
    navigate(`/tenders/${tenderId}/evaluation`);
  };
  return <div className="review-setup">
    <div className="review-heading"><Back /><PageTitle title="Review evaluation">Select tender documents and organise each bidder’s submissions before opening evaluation.</PageTitle></div>
    <form onSubmit={evaluate}>
      <section className="panel padded review-tender-context">
        <div className="review-tender-controls">
          <label>Tender<select value={matchingTenders.some((t) => t.id === tenderId) ? tenderId : ""} onChange={(e) => { setTenderId(e.target.value); setTenderSearch(""); setError(""); }}>
            <option value="" disabled>{matchingTenders.length ? "Select a matching tender" : "No matching tenders"}</option>
            {matchingTenders.map((t) => <option key={t.id} value={t.id}>{t.title} — {t.reference}</option>)}
          </select></label>
          <label>Search tender<span className="review-search"><Icon name="search" /><input type="search" value={tenderSearch} onChange={(e) => setTenderSearch(e.target.value)} placeholder="Search by tender name or reference" /></span></label>
        </div>
        {tenderSearch.trim() && <p className="small muted" role="status">{matchingTenders.length} matching tenders. Selected: {selectedTender?.title} — {selectedTender?.reference}. Search does not change your document selection.</p>}
        <p className="small muted">Local selection demo. Only file names and sizes are held in memory. Files are not uploaded, read or evaluated.</p>
      </section>
      <div className="review-columns">
        <section className="panel padded" tabIndex={0} aria-labelledby="review-tender-heading">
          <h2 id="review-tender-heading"><Icon name="folder" />Tender documents</h2>
          <p className="muted">Select NIT / PQR, technical specifications, GCC / SCC and BoQ files.</p>
          <FileSelection label="Choose tender documents" files={current.tenderFiles} onChange={(tenderFiles) => update({ tenderFiles })} disabled={!s.canEdit} />
        </section>
        <section className="panel padded" tabIndex={0} aria-labelledby="review-bidder-heading">
          <div className="section-heading"><h2 id="review-bidder-heading"><Icon name="user" />Bidder documents</h2><button type="button" className="button icon-only" disabled={!s.canEdit} aria-label="Add bidder" title="Add bidder" onClick={() => update({ bidders: [...current.bidders, newBidder()] })}><Icon name="add" /></button></div>
          <p className="muted">Add each company separately and select all of its documents together.</p>
          {!current.bidders.length && <div className="review-empty"><p>No bidders added yet.</p><button type="button" className="button" disabled={!s.canEdit} onClick={() => update({ bidders: [newBidder()] })}>Add first bidder</button></div>}
          {current.bidders.map((bidder, index) => <section className="review-bidder" key={bidder.id} aria-label={`Bidder ${index + 1}`}>
            <div className="section-heading"><h3>Bidder {index + 1}</h3><button type="button" className="button icon-only" disabled={!s.canEdit} aria-label={`Remove bidder ${index + 1}`} title="Remove bidder" onClick={() => update({ bidders: current.bidders.filter((b) => b.id !== bidder.id) })}><Icon name="remove" /></button></div>
            <label>Company name<input required value={bidder.name} disabled={!s.canEdit} placeholder="Enter bidder company name" onChange={(e) => updateBidder(bidder.id, { name: e.target.value })} /></label>
            <FileSelection label={`Choose documents for bidder ${index + 1}`} files={bidder.files} onChange={(files) => updateBidder(bidder.id, { files })} disabled={!s.canEdit} />
          </section>)}
        </section>
      </div>
      <div className="panel padded review-submit">
        <div><strong>{current.tenderFiles.length} tender documents · {current.bidders.length} bidders · {current.bidders.reduce((total, b) => total + b.files.length, 0)} bidder documents</strong><p className="small muted">Evaluate opens the demo review. No AI analysis or scoring takes place. Price bids remain sealed.</p></div>
        <button type="submit" className="button primary" disabled={!s.canEdit || !tenderId}><Icon name="task" />Evaluate (demo)<Icon name="right" /></button>
        {error && <p className="review-error" role="alert">{error}</p>}
      </div>
    </form>
  </div>;
}

export function ReviewResults({ tender, session }: { tender: Tender; session: ReviewSession }) {
  return <div className="review-setup">
    <PageTitle title="Evaluation" actions={<Link className="button" to={`/review-evaluation?tender=${tender.id}`}><Icon name="back" />Edit document selection</Link>}>{tender.title} · {tender.reference}</PageTitle>
    <p className="notice">UI demo · Your selected files have not been read or evaluated. Compliance, PQR eligibility and evidence findings are unavailable for these submissions.</p>
    <div className="review-columns">
      <section className="panel padded"><h2>Tender documents</h2><p>{session.tenderFiles.length} selected locally</p><ul className="compact-list">{session.tenderFiles.map((f) => <li key={f.id}>{f.name}</li>)}</ul></section>
      <section className="panel padded"><h2>Bidder review</h2><p>{session.bidders.length} bidders · Price bids sealed</p>{session.bidders.map((b) => <section className="review-bidder" key={b.id}><div className="section-heading"><h3>{b.name}</h3><Status>Not evaluated</Status></div><ul className="compact-list">{b.files.map((f) => <li key={f.id}>{f.name}</li>)}</ul><p className="small muted">Source preview and evaluation evidence unavailable. No document content was loaded.</p></section>)}</section>
    </div>
    <section className="panel padded review-submit"><div><h2>Explore prepared sample findings</h2><p className="muted">The LT cables example uses separate fixtures, unrelated to your selected files or bidders.</p></div><Link className="button" to="/tenders/lt-cables/evaluation?sample=1">Open sample evaluation<Icon name="right" /></Link></section>
  </div>;
}
