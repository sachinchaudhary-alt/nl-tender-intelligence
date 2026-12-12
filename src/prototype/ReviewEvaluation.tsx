// Keep tender and bidder file selections separate for each review.
import { useLayoutEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { usePrototype } from "./StateContext";
import type { Tender } from "./data";
import { Back, Icon, Status, NavigationLink as Link } from "./UI";
import "../styles/pages/review-evaluation.css";

// Keep local file identity and metadata without file contents.
type ReviewFile = { id: string; name: string; size: number; modified: number };
// Keep a company name with its selected submissions.
type ReviewBidder = { id: string; name: string; files: ReviewFile[] };
// Keep review selections and submission state for one tender.
export type ReviewSession = { tenderFiles: ReviewFile[]; bidders: ReviewBidder[]; submitted: boolean; sourceFiles?: string[] };
// Describe the tender context available to review selection.
type ReviewTender = Pick<Tender, "id" | "title" | "reference"> & { source?: string; documentsHref?: string; publicFiles?: string[] };
// Create an empty bidder group with a unique session ID.
const newBidder = (): ReviewBidder => ({ id: crypto.randomUUID(), name: "", files: [] });
// Create empty selections for a tender review.
const newSession = (): ReviewSession => ({ tenderFiles: [], bidders: [], submitted: false });
// Limit the file chooser to the supported demo file types.
const accepted = ".pdf,.doc,.docx,.xls,.xlsx,.zip,.png,.jpg,.jpeg";
// Ignore case and extra spaces when matching names.
const normalise = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();
// Require each search word to match the visible text.
const matchesSearch = (text: string, query: string) => normalise(query).split(" ").every((word) => normalise(text).includes(word));
// Require a company name and at least one selected file.
const readyBidder = (b: ReviewBidder) => !!b.name.trim() && b.files.length > 0;

// Store selected file metadata without uploading or reading contents.
function FileSelection({ label, files, onChange, disabled }: {
  label: string; files: ReviewFile[]; onChange: (files: ReviewFile[]) => void; disabled: boolean;
}) {
  const [message, setMessage] = useState("");
  // Merge supported files and skip duplicate metadata.
  const select = (event: ChangeEvent<HTMLInputElement>) => {
// Read file metadata only; the file contents stay untouched.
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
      <span className="small muted">Select multiple files together, or add more later. Ctrl+A selects all files in the folder.</span>
      <input type="file" multiple accept={accepted} aria-label={label} onChange={select} disabled={disabled} />
    </label>
    <p className="small muted">PDF, Word, Excel, ZIP or images · {files.length} selected locally</p>
    {message && <p className="small" role="status">{message}</p>}
    {files.length > 0 && <ul className="review-file-list" aria-label={`${label}: selected files`}>
      {files.map((file) => <li key={file.id}><Icon name="file" />
        <span><strong>{file.name}</strong><span className="cell-detail">{(file.size / 1024).toFixed(1)} KB · Not analysed</span></span>
        <button type="button" className="button icon-only" disabled={disabled} aria-label={`Remove ${file.name}`} title="Remove file" onClick={() => { onChange(files.filter((f) => f.id !== file.id)); setMessage("File removed from this selection."); }}><Icon name="remove" /></button>
      </li>)}
    </ul>}
  </div>;
}

// Validate tender references and named bidder submissions.
export function ReviewEvaluation() {
  const s = usePrototype();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const reviewView = params.get("view");
// Keep live notice choices and sample tender choices labeled separately.
  const choices: ReviewTender[] = [
    ...s.liveTenders.items.map((t) => ({ id: `live:${t.srno}`, title: t.tender_desc, reference: t.nitno, source: "Live NPCL notice", publicFiles: t.files, documentsHref: `/live-tenders/${t.srno}/documents` })),
    ...s.items.map((t) => ({ ...t, source: "Sample tender", documentsHref: `/tenders/${t.id}/documents` })),
  ];
  const tenderId = params.get("tender") ?? s.reviewTenderId;
  const selectedTender = choices.find((t) => t.id === tenderId);
  const [error, setError] = useState("");
  const [tenderSearch, setTenderSearch] = useState("");
  const [chooseTender, setChooseTender] = useState(false);
  const [bidderSearch, setBidderSearch] = useState("");
  const [bidderFilter, setBidderFilter] = useState("All");
  const [activeId, setActiveId] = useState("");
  const companyInput = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const tenderHeadingRef = useRef<HTMLDivElement>(null);
  const changeTenderRef = useRef<HTMLButtonElement>(null);
  const tenderSearchRef = useRef<HTMLInputElement>(null);
  const pickerOpen = !selectedTender || chooseTender;
  // Fit the expanded picker to the working area, including desktop layout zoom.
  useLayoutEffect(() => {
    const form = formRef.current;
    const heading = tenderHeadingRef.current;
    if (!form || !heading) return;
    const resize = () => {
      form.style.setProperty("--review-finder-height", `${Math.max(180, form.clientHeight - heading.offsetHeight - 36)}px`);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(form);
    observer.observe(heading);
    resize();
    return () => observer.disconnect();
  }, [reviewView]);
  const matchingTenders = choices.filter((t) => matchesSearch(`${t.title} ${t.reference} ${t.source}`, tenderSearch));
  const current = s.reviewSessions[tenderId] ?? newSession();
  const active = current.bidders.find((b) => b.id === activeId) ?? current.bidders[0];
  const incomplete = current.bidders.filter((b) => !readyBidder(b));
  const visibleBidders = current.bidders.filter((b) => matchesSearch(b.name || "Unnamed bidder", bidderSearch) && (bidderFilter === "All" || !readyBidder(b)));
  const sourceFiles = current.sourceFiles ?? [];
  const documentCount = current.tenderFiles.length + sourceFiles.length;
  // Update only the selected tender and clear its submitted state.
  const update = (change: Partial<ReviewSession>) => {
    setError("");
    s.setReviewTenderId(tenderId);
    s.setReviewSessions((prev) => ({ ...prev, [tenderId]: { ...(prev[tenderId] ?? newSession()), ...change, submitted: false } }));
  };
  // Add a bidder group and focus its company-name field.
  const addBidder = () => {
    const bidder = newBidder();
    update({ bidders: [...current.bidders, bidder] });
    setActiveId(bidder.id); setBidderSearch(""); setBidderFilter("All");
    requestAnimationFrame(() => companyInput.current?.focus());
  };
  // Require tender references and distinct named submissions.
  const evaluate = (event: FormEvent) => {
    event.preventDefault();
    if (!s.canEdit || !selectedTender) return;
    if (!documentCount) return setError("Select the tender's criteria documents first: NIT / PQR, specifications or other applicable terms.");
    const invalid = current.bidders.find((b) => !readyBidder(b));
    if (!current.bidders.length || invalid) {
      if (invalid) setActiveId(invalid.id);
      setBidderSearch(""); setBidderFilter("All");
      return setError("Add at least one bidder. Each bidder needs a company name and at least one submission document.");
    }
// Reject duplicate company names before opening the review.
    const names = current.bidders.map((b) => normalise(b.name));
    const duplicate = names.findIndex((name, index) => names.indexOf(name) !== index);
    if (duplicate !== -1) { setActiveId(current.bidders[duplicate].id); setBidderSearch(""); setBidderFilter("All"); return setError("Two bidders have the same company name. Give each company a distinct name before continuing."); }
    s.setReviewSessions((prev) => ({ ...prev, [tenderId]: { ...current, bidders: current.bidders.map((b) => ({ ...b, name: b.name.trim() })), submitted: true } }));
    navigate(`/review-evaluation?tender=${encodeURIComponent(tenderId)}&view=review`);
  };
  if (params.get("view") === "review" && selectedTender && current.submitted) return <ReviewResults tender={selectedTender} session={current} />;
  return <div className="review-setup review-intake" data-picker-open={pickerOpen}>
    <h1 className="sr-only">Review evaluation</h1>
    <form ref={formRef} onSubmit={evaluate} noValidate onKeyDown={(event) => { if (event.key === "Enter" && event.target instanceof HTMLInputElement && event.target.type === "search") event.preventDefault(); }}>
      <section className="panel padded review-tender-context" aria-labelledby="review-select-heading">
        <div ref={tenderHeadingRef} className="section-heading review-tender-heading"><Back /><h2 id="review-select-heading">Tender to review</h2>{pickerOpen && <span className="small muted" role="status">{matchingTenders.length} results{s.liveTenders.loading ? " / Loading live notices..." : ""}</span>}{pickerOpen && <label className="search review-header-search"><Icon name="search" /><input ref={tenderSearchRef} id="review-tender-search" aria-label="Search tender name or NIT / reference" type="search" autoComplete="off" value={tenderSearch} onChange={(e) => setTenderSearch(e.target.value)} placeholder="Search tender / NIT" aria-controls="review-tender-matches" /></label>}{selectedTender && <div className="review-selected-context"><strong>{selectedTender.title}</strong><span>{selectedTender.reference} · {selectedTender.source}</span></div>}{selectedTender && <button ref={changeTenderRef} className="button" type="button" aria-expanded={pickerOpen} aria-controls="review-tender-finder" onClick={() => { setChooseTender(!chooseTender); if (!chooseTender) requestAnimationFrame(() => tenderSearchRef.current?.focus({ preventScroll: true })); }} data-help="Show tender search to select a different tender. Each tender keeps its own document and bidder selections in this session.">{chooseTender ? "Keep selected tender" : "Change tender"}</button>}</div>
        <div className="review-tender-disclosure" data-open={pickerOpen} inert={!pickerOpen} aria-hidden={!pickerOpen}><div className="review-tender-disclosure-inner"><div className="review-tender-finder" id="review-tender-finder">
          <ul className="review-tender-matches" id="review-tender-matches" aria-label="Matching tenders">{matchingTenders.map((t) => <li key={t.id}><button type="button" className="review-tender-result" aria-pressed={tenderId === t.id} data-help="Select this tender. Existing files and bidder groups for other tenders remain separately in this session." onClick={() => {
            s.setReviewTenderId(t.id); setParams({ tender: t.id }, { replace: true }); setChooseTender(false); setTenderSearch(""); setActiveId(""); setBidderSearch(""); setBidderFilter("All"); setError(""); requestAnimationFrame(() => changeTenderRef.current?.focus({ preventScroll: true }));
          }}><span><strong>{t.title}</strong><span>{t.reference} · {t.source}</span></span><Icon name={tenderId === t.id ? "check" : "right"} /></button></li>)}</ul>
          {!matchingTenders.length && <p>No matching tender. Try fewer words or a different reference. {selectedTender ? "Your selected tender and files are unchanged." : ""}</p>}
          {s.liveTenders.error && <p className="small muted">Live notices unavailable. Sample tenders are still listed. <button className="text-button" type="button" disabled={s.liveTenders.loading} onClick={() => void s.liveTenders.refresh()}>Refresh live tenders</button></p>}
        </div></div></div>
      </section>
      {selectedTender ? <>
        <div className="review-columns">
          <section className="panel padded" tabIndex={0} aria-labelledby="review-tender-heading">
            <div className="section-heading"><h2 id="review-tender-heading"><Icon name="folder" />Tender criteria documents</h2><Link className="button" to={selectedTender.documentsHref!}>View tender documents</Link></div>
            <p className="muted">The reference for checking PQR, turnover, technical specifications and applicable terms.</p>
            {!!selectedTender.publicFiles?.length && <div className="review-source-files"><h3>Available public attachments</h3><p className="small muted">Select the references for this review. Original files can be viewed on the documents page; their contents are not extracted.</p>{selectedTender.publicFiles.map((file) => <label className="check-label" key={file}><input type="checkbox" checked={sourceFiles.includes(file)} disabled={!s.canEdit} onChange={(e) => update({ sourceFiles: e.target.checked ? [...sourceFiles, file] : sourceFiles.filter((f) => f !== file) })} /><span>{file}</span></label>)}</div>}
            <FileSelection key={tenderId} label="Choose tender criteria files" files={current.tenderFiles} onChange={(tenderFiles) => update({ tenderFiles })} disabled={!s.canEdit} />
            <p className="small muted">Include NIT / PQR, specifications, GCC / SCC and BoQ as applicable. Selecting a file does not extract its requirements.</p>
          </section>
          <section className="panel padded review-bidders-panel" aria-labelledby="review-bidder-heading">
            <div className="section-heading"><h2 id="review-bidder-heading"><Icon name="user" />2. Bidder submissions <span className="small muted">({current.bidders.length})</span></h2><button type="button" className="button" disabled={!s.canEdit} onClick={addBidder}><Icon name="add" />Add bidder</button></div>
            <div className="review-bidder-controls"><label>Search bidder<input type="search" value={bidderSearch} onChange={(e) => setBidderSearch(e.target.value)} placeholder="Company name" /></label><label>Submission checklist<select value={bidderFilter} onChange={(e) => setBidderFilter(e.target.value)}><option value="All">All bidders</option><option value="Incomplete">Name / files missing ({incomplete.length})</option></select></label></div>
            <div className="review-bidder-list" tabIndex={0} role="region" aria-label="Bidder submission list; scroll for more"><table><thead><tr><th>Company</th><th>Files</th><th>Selection checklist</th></tr></thead><tbody>{visibleBidders.map((b) => <tr key={b.id} data-selected={active?.id === b.id}><th scope="row"><button className="text-button" type="button" aria-pressed={active?.id === b.id} data-help="Open this bidder's document selection. This changes only the active editor; other bidders keep their files." onClick={() => setActiveId(b.id)}>{b.name.trim() || "Unnamed bidder"}</button></th><td>{b.files.length}</td><td>{!b.name.trim() ? "Name needed" : !b.files.length ? "Files needed" : "Files selected"}</td></tr>)}</tbody></table>
              {!visibleBidders.length && <p className="review-list-empty">{current.bidders.length ? "No matching bidders. Clear the search or change the checklist filter." : "Add a bidder, enter its company name and select its submission files."}</p>}
            </div>
            <p className="small muted" role="status">{visibleBidders.length} of {current.bidders.length} bidders shown · {incomplete.length} incomplete selections</p>
            {active && <section className="review-active-bidder" key={active.id} aria-label="Selected bidder documents"><div className="section-heading"><h3>{active.name.trim() || "New bidder"}</h3><button type="button" className="button icon-only" disabled={!s.canEdit} aria-label={`Remove bidder ${active.name || "unnamed"}`} title="Remove bidder" onClick={() => { update({ bidders: current.bidders.filter((b) => b.id !== active.id) }); setActiveId(""); }}><Icon name="remove" /></button></div>
              <label>Company name<input ref={companyInput} value={active.name} disabled={!s.canEdit} placeholder="Enter bidder company name" onChange={(e) => update({ bidders: current.bidders.map((b) => b.id === active.id ? { ...b, name: e.target.value } : b) })} /></label>
              <FileSelection label={`Choose submission files for ${active.name.trim() || "this bidder"}`} files={active.files} onChange={(files) => update({ bidders: current.bidders.map((b) => b.id === active.id ? { ...b, files } : b) })} disabled={!s.canEdit} />
              <p className="small muted">Add technical, financial and eligibility documents together. A selected file is not a verified or complete submission. Price bids remain sealed.</p>
            </section>}
          </section>
        </div>
        <div className="panel padded review-submit"><div><strong>{documentCount} tender references · {current.bidders.length} bidders · {current.bidders.reduce((n, b) => n + b.files.length, 0)} submission files</strong><p className="small muted">Local selection demo · Files are not uploaded, read or analysed. Review starts as Not evaluated.</p></div><button type="submit" className="button primary" disabled={!s.canEdit} data-help="Check the tender references, bidder names and selected files, then open a session review marked Not evaluated. No analysis or scores are generated.">Open review workspace<Icon name="right" /></button>{error && <p className="review-error" role="alert">{error}</p>}</div>
      </> : null}
    </form>
  </div>;
}

// Show selected submissions as not evaluated.
export function ReviewResults({ tender, session }: { tender: ReviewTender; session: ReviewSession }) {
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(session.bidders[0]?.id ?? "");
  const active = session.bidders.find((b) => b.id === activeId);
  const visible = session.bidders.filter((b) => matchesSearch(b.name, query));
  return <div className="review-setup review-results">
    <div className="compact-page-heading"><Back /><div className="compact-heading-context"><h1>Evaluation review</h1><span>{tender.title} / {tender.reference}</span></div><Link className="button" to={`/review-evaluation?tender=${encodeURIComponent(tender.id)}`}>Edit document selection</Link></div>
    <p className="notice">Selection demo · {session.bidders.length} bidders awaiting evaluation. Files have not been read; no compliance result, technical score or eligibility is inferred. Price bids stay sealed.</p>
    <div className="review-columns">
      <section className="panel padded"><div className="section-heading"><h2>Bidder review queue</h2><span className="small muted">{visible.length} of {session.bidders.length}</span><label className="search"><Icon name="search" /><input aria-label="Search bidder" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search bidder" /></label></div><div className="review-result-queue" tabIndex={0} role="region" aria-label="Bidder review queue"><table><thead><tr><th>Bidder</th><th>Files</th><th>Review status</th></tr></thead><tbody>{visible.map((b) => <tr key={b.id} data-selected={activeId === b.id}><th scope="row"><button type="button" className="text-button" aria-pressed={activeId === b.id} data-help="Show this bidder's selected documents and pending evaluation areas. No findings have been generated." onClick={() => setActiveId(b.id)}>{b.name}</button></th><td>{b.files.length}</td><td><Status>Not evaluated</Status></td></tr>)}</tbody></table>{!visible.length && <p className="review-list-empty">No matching bidders. Try another name.</p>}</div></section>
      <section className="panel padded" tabIndex={0} aria-label="Selected bidder review"><h2>{active?.name || "Select a bidder"}</h2><p className="muted">Check each requirement against the tender and record evidence before reaching a decision.</p><table className="review-pending-areas"><thead><tr><th>Review area</th><th>Current position</th></tr></thead><tbody>{["PQR / eligibility", "Financial / turnover", "Technical specifications", "Other applicable terms"].map((area) => <tr key={area}><th scope="row">{area}</th><td>Not evaluated · findings unavailable</td></tr>)}</tbody></table>
        <details open><summary>Selected bidder documents ({active?.files.length ?? 0})</summary><ul className="compact-list">{active?.files.map((f) => <li key={f.id}>{f.name}</li>)}</ul></details>
        <details><summary>Tender criteria references ({session.tenderFiles.length + (session.sourceFiles?.length ?? 0)})</summary><ul className="compact-list">{session.tenderFiles.map((f) => <li key={f.id}>{f.name}</li>)}{session.sourceFiles?.map((f) => <li key={f}>{f} · Public NPCL attachment</li>)}</ul></details>
        <p className="small muted">Missing evidence, unmet criteria and exception reasons require document review. None are assumed from file names. Final eligibility and exceptions remain with the Evaluation Committee.</p>
      </section>
    </div>
    <section className="panel padded review-submit"><div><strong>See the criteria → finding → evidence → evaluator decision flow</strong><p className="small muted">Separate LT-cables workbook example · 6 sample bidders, 47 requirements each. Unrelated to these selections.</p></div><Link className="button" to="/tenders/lt-cables/evaluation?sample=1">Open workbook example<Icon name="right" /></Link></section>
  </div>;
}
