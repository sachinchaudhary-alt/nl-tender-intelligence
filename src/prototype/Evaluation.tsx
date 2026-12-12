// Show workbook bidder findings and session-only evaluator decisions.
import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { ReviewResults } from "./ReviewEvaluation";
import { usePrototype } from "./StateContext";
import {
  categories,
  // Keep a requirement result together with its evidence source.
  type Finding,
  // List the explicit requirement review results.
  type Result,
} from "./data";
import { Back, Icon, PageTitle, Status, NavigationLink as Link } from "./UI";
import type { LiveTender } from "../services/liveTenders";
import "../styles/pages/evaluation/index.css";
import "../styles/pages/evaluation/decision-editor.css";
import { useTheme } from "./ThemeContext";
import { workbookBidders } from './workbook';
import { BidderTable, ComplianceOverview, type BidderTableState } from './BidderReview';
import { bidderFindings, attentionCounts } from './bidderReviewData';
import '../styles/pages/evaluation/bidder-review.css';
// Limit evaluation navigation to its supported views.
type View =
  | "Compliance matrix"
  | "Supplier 360";
// Preserve tender and bidder context while reviewing workbook findings.
export function Evaluation({ tenderId, live }: { tenderId?: string; live?: LiveTender } = {}) {
  const params = useParams();
  const id = tenderId ?? params.id ?? "";
  const s = usePrototype();
  const [searchParams, setSearchParams] = useSearchParams();
  const presentationId = searchParams.get("bidder") ?? searchParams.get("presentation");
  const bidders = workbookBidders;
  const tender = s.items.find((t) => t.id === id);
  const bidderId = bidders.find((b) => b.id === presentationId)?.id ?? bidders[0].id;
  const requestedView = searchParams.get("view");
  const view: View = requestedView === "matrix" ? "Compliance matrix" : bidders.some((b) => b.id === presentationId) ? "Supplier 360" : "Compliance matrix";
  // Update the view while keeping valid bidder context.
  const setView = (next: View) => setSearchParams((current) => {
    const params = new URLSearchParams(current);
    params.set("view", next === "Compliance matrix" ? "matrix" : "supplier");
    if (next === "Supplier 360") params.set("bidder", bidderId);
    if (next === "Compliance matrix") {
      params.delete("category");
      params.delete("requirement");
      params.delete("resultFilter");
    }
    return params;
  });
  const tablePosition = useRef({ top: 0, left: 0 });
  const [hasOpenedBidder, setHasOpenedBidder] = useState(false);
  const detailHeading = useRef<HTMLHeadingElement>(null);
  const previousView = useRef(view);
  // Focus supplier details when opening Supplier 360.
  useEffect(() => {
    if (view === "Supplier 360" && previousView.current !== view) detailHeading.current?.focus();
    previousView.current = view;
  }, [view]);
  const tableState: BidderTableState = {
    search: searchParams.get("q") ?? "",
    status: ["Qualified", "Review Needed", "Disqualified"].includes(searchParams.get("status") ?? "") ? searchParams.get("status")! : "All",
    gap: ["Not met", "Needs review", "Missing evidence", "Financial concern", "Technical concern"].includes(searchParams.get("gap") ?? "") ? searchParams.get("gap")! : "All",
    sort: ["score-desc", "score-asc", "attention"].includes(searchParams.get("sort") ?? "") ? searchParams.get("sort")! : "name",
    page: Math.max(1, Math.floor(Number(searchParams.get("page")) || 1)),
    size: [25, 50, 100].includes(Number(searchParams.get("size"))) ? Number(searchParams.get("size")) : 25,
  };
  // Keep table controls in the route query parameters.
  const updateTable = (patch: Partial<BidderTableState>) => setSearchParams((current) => {
    const params = new URLSearchParams(current);
    for (const [key, value] of Object.entries(patch)) params.set(key === "search" ? "q" : key, String(value));
    return params;
  }, { replace: true });
  const { theme } = useTheme();
  // Preserve bidder and appearance when opening the source tab.
  const sourceHref = (finding: Finding) => `/tenders/${encodeURIComponent(id)}/evidence/${encodeURIComponent(finding.id)}?bidder=${encodeURIComponent(bidderId)}&theme=${theme}`;
  const bidder = bidders.find((b) => b.id === bidderId)!;
  const detailed = true;
  const findings = bidderFindings.get(bidderId) ?? [];
  if (!tender)
    return (
      <>
        <Back />
        <PageTitle title="Tender not found" />
      </>
    );
  if (!live && s.reviewSessions[id]?.submitted && searchParams.get("sample") !== "1")
    return <ReviewResults tender={tender} session={s.reviewSessions[id]} />;
  if (id !== "lt-cables")
    return (
      <>
        <Back />
        <PageTitle
          title={`${tender.title} · ${tender.stage === "Decided" ? "Committee outcome" : "Evaluation"}`}
        >
          {tender.reference}
        </PageTitle>
        <section className="panel empty">
          <Icon name="file" size={36} />
          <h2>
            {tender.stage === "Decided"
              ? "Outcome source unavailable"
              : "No sample findings for this tender"}
          </h2>
          <p>
            {tender.stage === "Decided"
              ? "This presentation example is marked Decided, but no committee report or outcome was supplied. No award decision is inferred."
              : "Local file selection does not generate evaluation results. Use the LT cables tender to explore prepared evidence examples."}
          </p>
          <div className="actions">
            <Link className="button" to={`/tenders/${id}/documents`}>
              Review documents
            </Link>
            <Link className="button primary" to="/tenders/lt-cables/evaluation">
              Open LT cables example
            </Link>
          </div>
        </section>
      </>
    );
  // Open the selected supplier or a specific requirement.
  const chooseBidder = (bid: string, finding?: Finding) => {
    setHasOpenedBidder(true);
    setSearchParams((current) => {
      const params = new URLSearchParams(current);
      params.set("bidder", bid);
      params.set("view", "supplier");
      params.delete("category");
      params.delete("requirement");
      params.delete("resultFilter");
      if (finding) { params.set("category", finding.category); params.set("requirement", finding.id); }
      return params;
    });
  };
  return (
    <div className="evaluation-page evaluation-simple bidder-review-page">
      <div className={`page-band${live ? " tender-navigation-band" : ""}`}>
      <div className="evaluation-topbar">
        <div className="evaluation-topbar-left">
          {view !== "Compliance matrix"
            ? <button className="button" onClick={() => setView("Compliance matrix")}><Icon name="back" />Back to bidders</button>
            : <Link className="button" to={live ? `/live-tenders/${live.srno}/documents` : "/tenders"}><Icon name="back" />{live ? "Back to documents" : "Back to tenders"}</Link>}
        </div>
        <h1 className="evaluation-topbar-title">Evaluation{live ? <span className="small muted"> (demo)</span> : null}</h1>
        <div className="actions evaluation-topbar-actions">
          {!live && <Link className="button" to={`/tenders/${id}/documents`}><Icon name="file" />Documents & bids</Link>}
        </div>
      </div>
      <dl className="evaluation-details" aria-label="Tender details">
        <div className="evaluation-detail wide"><dt>Tender name</dt><dd>{live ? live.tender_desc : tender.title}</dd></div>
        <div className="evaluation-detail"><dt>{live ? "NIT number" : "Tender number"}</dt><dd>{live ? live.nitno : tender.reference}</dd></div>
        {live ? (
          <>
            <div className="evaluation-detail"><dt>Source status</dt><dd>{live.tender_status || "Unavailable"}</dd></div>
            <div className="evaluation-detail"><dt>Tender date</dt><dd>{live.tender_date || "Unavailable"}</dd></div>
            <div className="evaluation-detail"><dt>Valid to</dt><dd>{live.valid_to || "Unavailable"}</dd></div>
          </>
        ) : (
          <>
            <div className="evaluation-detail"><dt>Stage</dt><dd>{tender.stage}</dd></div>
            <div className="evaluation-detail"><dt>Dates</dt><dd>{tender.date}</dd></div>
          </>
        )}
        <div className="evaluation-detail"><dt>Bidders</dt><dd>{bidders.length} sample bidders</dd></div>
        <div className="evaluation-detail"><dt>Price bids</dt><dd><Icon name="lock" size={16} /> Sealed</dd></div>
      </dl>
      </div>
      {view === "Compliance matrix" ? (
        <BidderTable state={tableState} update={updateTable} selectedId={bidderId} openBidder={chooseBidder} positionRef={tablePosition} restoreFocus={hasOpenedBidder} />
      ) : (
        <div className="evaluation-layout">
          <aside className="panel padded supplier-summary" tabIndex={0} aria-label="Selected supplier details; scroll for more">
            <div className="supplier-label"><Icon name="user" /><h2 className="selected-bidder-heading" tabIndex={-1} ref={detailHeading}>{bidder.name}</h2><span>Supplier 360</span></div>
            <div className="compliance-number">
              {bidder.score.toFixed(1)}
              <span>%</span>
            </div>
            <p className="small">Workbook technical score</p>
            <div className="compliance-track" aria-hidden="true"><span style={{ width: `${bidder.score}%` }} /></div>
            <Status>{bidder.pqrStatus}</Status>
            <dl className="supplier-facts">
              <div><dt>Provisional assessment</dt><dd>{bidder.eligibility}</dd></div>
              <div><dt>Mandatory met</dt><dd>{bidder.mandatory}</dd></div>
              <div><dt>Need attention</dt><dd>{detailed ? `${attentionCounts(findings).review + attentionCounts(findings).notMet} mandatory requirements` : "Detailed evidence unavailable"}</dd></div>
            </dl>
            <details className="supplier-more"><summary>More supplier details</summary>
            <p className="small muted">47 requirement records · Original PDFs unavailable · Ranking!A{bidder.sourceRow}:G{bidder.sourceRow}</p>
            <dl>
              <dt>PQR eligibility</dt>
              <dd>{bidder.pqrStatus}</dd>
              <dt>Where compliance could improve</dt>
              <dd>
                Confirm missing or partial evidence. No score recalculation is
                performed in this prototype.
              </dd>
              <dt>Score source</dt>
              <dd>
                Technical score imported from the workbook Ranking sheet.
                The app does not recompute scores or determine final eligibility.
              </dd>
            </dl>

            <div className="supplier-history">
              <h3>Past performance</h3>
              <p>{bidder.history}</p>
            </div>
            {detailed && <div className="supplier-exclusions">
              <h3>Excluded from sample score</h3>
              {findings.filter((f) => f.excluded).map((f) => (
                <a key={f.id} className="summary-source" href={sourceHref(f)} target="_blank" rel="noopener noreferrer" aria-label={`${f.id}: view fixture reference (opens in new tab)`}>
                  <strong>{f.id} · {f.result}</strong>
                  <span>{f.excluded}</span>
                  <span className="summary-source-link">View fixture reference (new tab) <Icon name="right" /></span>
                </a>
              ))}
            </div>}
            </details>
            <div className="sealed-note"><Icon name="lock" /><div><strong>Commercial bid sealed</strong><p>Price-bid opening is pending.</p></div></div>
          </aside>
          <section className="evaluation-content">
            <ComplianceOverview findings={findings} openRequirement={(finding) => {
              setSearchParams((current) => {
                const params = new URLSearchParams(current);
                params.set("category", finding.category);
                params.set("requirement", finding.id);
                params.delete("resultFilter");
                return params;
              }, { replace: true });
            }} />
            <CategoryReview findings={findings} key={bidderId} detailed={detailed} bidder={bidder.name} tenderId={id} sourceHref={sourceHref} />
          </section>
        </div>
      )}

    </div>
  );
}
// Count available evidence for one category.
function categoryCoverage(name: string, detailed: boolean, findings: Finding[]) {
  const entries = detailed && name !== "Commercial Bid" ? findings.filter((f) => f.category === name && !f.excluded) : [];
  const verified = entries.filter((f) => f.result === "Met").length;
  const percent = entries.length ? Math.round(verified / entries.length * 100) : null;
  const state = percent === null ? "unavailable" : entries.some((f) => f.result === "Not found") ? "missing" : verified === entries.length ? "verified" : "review";
  const label = state === "unavailable" ? "Evidence unavailable" : state === "missing" ? "Missing evidence" : state === "verified" ? "All verified" : "Review / partly met";
  return { entries, verified, percent, state, label };
}
// Filter and expand requirements for the selected category.
function CategoryReview({ findings, detailed, bidder, tenderId, sourceHref }: {
  findings: Finding[];
  detailed: boolean;
  bidder: string;
  tenderId: string;
  sourceHref: (finding: Finding) => string;
}) {
  const [params, setParams] = useSearchParams();
  const selected = categories.find((name) => name === params.get("category")) ?? categories[0];
  const recordsRegion = useRef<HTMLDivElement>(null);
  // Keep the selected requirement visible after navigation.
  useEffect(() => {
    const target = recordsRegion.current?.querySelector<HTMLDetailsElement>(`details[data-requirement="${CSS.escape(params.get("requirement") ?? "")}"]`);
    if (target) {
      target.open = true;
      target.querySelector<HTMLElement>("summary")?.focus({ preventScroll: true });
      target.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }, [params]);
  const filter = params.get("resultFilter") ?? "All requirements";
  // Update the result filter for the selected category.
  const setFilter = (value: string) => setParams((current) => {
    const next = new URLSearchParams(current); next.set("resultFilter", value); next.delete("requirement"); return next;
  }, { replace: true });
  const records = detailed ? findings.filter((f) => f.category === selected) : [];
  const coverage = categoryCoverage(selected, detailed, findings);
  // Match a finding against the chosen result filter.
  const matches = (f: Finding, value: string) => value === "All requirements" ||
    (value === "Needs review" ? ["Review", "Partly met", "Not found", "Not met"].includes(f.result) && !f.excluded :
      value === "Missing evidence" ? f.result === "Not found" : f.result === "Met" && !f.excluded);
  const visible = records.filter((f) => matches(f, filter));
  return <section className="panel supplier-workbench" aria-label="Supplier 360 evidence review">
    <div className="review-guidance"><strong>Supplier 360</strong><span>Select a category → Review evidence → Record your decision</span></div>
    <div className="category-workspace">
      <section className="category-navigation" aria-label="Document categories">
        <h2>Categories <span>({categories.length})</span></h2>
        <div className="category-choices" tabIndex={0} aria-label="Categories; scroll for more">
          {categories.map((name) => {
            const locked = name === "Commercial Bid";
            const { entries, verified, percent, state, label } = categoryCoverage(name, detailed, findings);
            return <button key={name} className={`category-choice coverage-${state}${selected === name ? " selected" : ""}`} aria-pressed={selected === name}
              onClick={() => { setParams((current) => {
                const next = new URLSearchParams(current); next.set("category", name); next.delete("requirement"); next.delete("resultFilter"); return next;
              }, { replace: true }); }}>
              <span className="category-choice-name">{name}</span>
              {percent !== null && <span className={`category-progress category-track ${state}`} role="meter" aria-label={`${name}: verified sample requirements`} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                <span className="category-fill" style={{ width: `${percent}%` }} />
              </span>}
              <small>{locked ? <><Icon name="lock" />Sealed</> : entries.length ? `${verified}/${entries.length} verified · ${label}` : label}</small>
              <span className="category-choice-percent">{locked ? "Locked" : percent === null ? "Unavailable" : `${percent}%`}</span>
              <Icon name="right" />
            </button>;
          })}
        </div>
      </section>
      <section className={`category-review coverage-${coverage.state}`} aria-label={`${selected} evidence`}>
        <div className="category-review-toolbar">
          <div className="category-review-heading"><h2>{selected}</h2><p>{bidder} · {records.length} sample requirements</p></div>
          {selected !== "Commercial Bid" && <div className="requirement-filters" role="group" aria-label="Filter requirements">
            {["All requirements", "Needs review", "Missing evidence", "Verified"].map((value) => <button className="button" key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{value} <span>({records.filter((f) => matches(f, value)).length})</span></button>)}
          </div>}
        </div>
        {selected === "Commercial Bid" ? <div className="category-evidence-empty"><Icon name="lock" /><h3>Commercial bid sealed</h3><p>Price-bid opening is pending. Price contents are not available.</p></div> : <>
          <div className="requirement-records" ref={recordsRegion} tabIndex={0} aria-label="Requirements; scroll to review evidence">
            {visible.length ? visible.map((finding) => <FindingCard key={`${bidder}:${finding.id}`} finding={finding} bidder={bidder} tenderId={tenderId} sourceHref={sourceHref(finding)} />) :
              <div className="category-evidence-empty"><h3>{records.length ? "No matching requirements" : "Detailed evidence unavailable"}</h3><p>{records.length ? "Choose another filter to see this category's evidence." : `No detailed sample records are available for ${bidder} in this category. No evaluation is inferred.`}</p></div>}
          </div>
        </>}
      </section>
    </div>
    <p className="workbench-note">Workbook sample · Categories are UI groupings. Counts are based on workbook final statuses; original PDFs are unavailable. Verified counts are separate from compliance % and PQR eligibility. Final decisions remain with the Evaluation Committee.</p>
  </section>;
}
// Show a finding, its source and a manual decision form.
function FindingCard({
  finding: f,
  tenderId,
  bidder,
  sourceHref,
}: {
  finding: Finding;
  tenderId: string;
  bidder: string;
  sourceHref: string;
}) {
  const s = usePrototype();
  const key = `${tenderId}:${bidder}:${f.id}`;
  const decision = s.decisions.find((d) => d.key === key);
  const [result, setResult] = useState<Result>(
    (decision?.result as Result) ?? f.result,
  );
  const [reason, setReason] = useState(decision?.reason ?? "");
  const [error, setError] = useState("");
  // Require a reason before saving a session-only decision.
  const save = () => {
    if (!reason.trim()) {
      setError(
        "Enter a reason or clarification before recording your decision.",
      );
      return;
    }
    s.setDecisions((p) => [
      ...p.filter((d) => d.key !== key),
      {
        key,
        tenderId,
        bidder,
        requirement: f.id,
        result,
        reason: reason.trim(),
        actor: s.role,
        at: new Date().toLocaleString("en-IN"),
      },
    ]);
    setError("");
  };
  const locked = f.category === "Commercial Bid";
  return (
    <details className="requirement-item" data-requirement={f.id}>
      <summary className="requirement-summary">
        <span className="requirement-title"><strong>{f.requirement}</strong><span>{f.id} · {f.clause}</span></span>
        <Status>{f.sourceStatus ?? f.result}</Status>
        <span className="requirement-reference">{f.document === "Unavailable" ? "Evidence unavailable" : `${f.document} · p. ${f.page}`}</span>
        <span className="requirement-open">{decision ? "Recorded" : "Review"} <Icon name="right" /></span>
      </summary>
      <article className="panel finding-card">
      <div className="finding-main">
        <div className="finding-description">
        <div className="finding-meta">
          <Status>{f.sourceStatus ?? f.result}</Status>
          <span>
            {f.id} · {f.clause} · {f.category}
          </span>
        </div>
        <h3>{f.requirement}</h3>{f.workbookRef && <p className="small muted">Source: bid_evaluation (3).xlsx · {f.workbookRef} · {f.mandatory ? "Mandatory" : "Optional"}</p>}
        <p>
          <strong>Workbook finding:</strong> {f.finding}
        </p>
        {f.excluded && <p className="notice small">Not counted: {f.excluded}</p>}
        </div>
        <div className="finding-evidence">
        <dl className="finding-facts"><div><dt>Outcome</dt><dd>
          {f.result === "Not met" ? "Fail" : f.result === "Met"
            ? "Pass"
            : f.result === "Not applicable"
              ? "Not applicable"
              : "Review"}
        </dd></div><div><dt>Certainty</dt><dd>{f.certainty}</dd></div></dl>
        <div className="finding-source"><Icon name="file" /><div><strong>Evidence reference</strong><p>
          {f.document === "Unavailable"
            ? "Evidence source unavailable"
            : `Workbook reference: ${f.document}, page ${f.page}`}{" "}
          · Tender reference: {f.clause} (original unavailable).
        </p></div><a className="button" href={sourceHref} target="_blank" rel="noopener noreferrer" aria-label="Source preview (opens in new tab)">
          <Icon name={locked ? "lock" : "file"} />
          {locked ? "Source unavailable" : "Source preview (new tab)"}
        </a></div>
        </div>
      </div>
      <details className="review-form" open={decision ? true : undefined}>
        <summary><Icon name="edit" /><strong>Evaluator decision</strong><span>{decision ? "Recorded" : "Review & record"}</span></summary>
        <div className="review-fields">
        {locked ? (
          <p>
            Commercial review remains locked until the price-bid stage. No price
            contents are exposed.
          </p>
        ) : s.canEdit ? (
          <form className="decision-editor" onSubmit={(event) => { event.preventDefault(); save(); }}>
            <fieldset className="decision-options">
              <legend className="sr-only">Evaluation result for {f.id}</legend>
              {(["Met", "Partly met", "Not met", "Not found", "Review", "Not applicable"] as Result[]).map((value) => (
                <label className="decision-option" key={value} data-result={value}>
                  <input type="radio" name={`result-${key}`} value={value} checked={result === value}
                    onChange={() => { setResult(value); setError(""); }} />
                  <span><i aria-hidden="true" />{value}</span>
                </label>
              ))}
            </fieldset>
            <a className="button decision-evidence" href={sourceHref} target="_blank" rel="noopener noreferrer" aria-label="Evidence (opens in new tab)">
              <Icon name="search" />Evidence
            </a>
            <label className="decision-reason">
              <span>Review note / exception reason</span>
              <input type="text" value={reason} onChange={(event) => { setReason(event.target.value); setError(""); }}
                placeholder="State the gap, evidence or exception to be reviewed by the committee"
                aria-invalid={!!error} aria-describedby={error ? `decision-error-${f.id}` : undefined} />
            </label>
            <button className="button primary decision-save" type="submit"
              disabled={!reason.trim() || (decision?.result === result && decision.reason === reason.trim())}>Save</button>
            {error && <p className="error decision-feedback" id={`decision-error-${f.id}`} role="alert">{error}</p>}
          </form>
        ) : (
          <p>Committee viewer · read-only demonstration.</p>
        )}
        {decision && (
          <div className="saved-decision" role="status">
            <strong>Recorded: {decision.result}</strong>
            <p>{decision.reason}</p>
            <span className="small">
              Demo {decision.actor} · {decision.at}
            </span>
          </div>
        )}
        </div>
      </details>
    </article>
    </details>
  );
}
