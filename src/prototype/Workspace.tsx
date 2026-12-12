// Provide the workspace shell, demo sign-in and tender home.
import { useLayoutEffect, useState } from "react";
import {
  Navigate,
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { usePrototype } from "./StateContext";
import { initialDraft, type Stage } from "./data";
import { complianceBidders, type PqrStatus } from "./complianceData";
import { ProfileMenu } from "./ProfileMenu";
import { AskAI } from "./AskAI";
import { TileComparison } from "./TileComparison";
import { LiveTenderRegister } from "./LiveTenders";
import { TenderCards, TenderViewToggle } from "./TenderCards";
import { Icon, ScrollTable, Status, NavigationLink as Link } from "./UI";
import { BrandingFooter } from "./BrandingFooter";
import "../styles/pages/tenders/workspace.css";

// Keep navigation, page content and the assistant together.
export function Shell() {
  const s = usePrototype();
  const { pathname } = useLocation();
  const compactPage = pathname === "/tenders" || pathname === "/review-evaluation" || pathname.endsWith("/evaluation");
  // Reset page scroll and focus after route changes.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [pathname]);
  if (!s.signedIn) return <Navigate to="/sign-in" replace />;
  return (
    <div className="app-shell" data-page={pathname.endsWith("/draft") ? "draft" : pathname.endsWith("/documents") ? "documents" : "workspace"}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="header-inner workspace-width">
          <Link className="brand" to="/tenders">
            <img
              className="npcl-logo"
              src="/npcl-logo.png"
              alt="NPCL — Noida Power Company Limited"
              width={2640}
              height={956}
            />
            <span>Tender Intelligence</span>
          </Link>
          <nav aria-label="Main navigation">
            <NavLink to="/tenders"><Icon name="folder" />Tenders</NavLink>
          </nav>
          <div className="account">
            <ProfileMenu role={s.role} />
            <button
              className="text-button"
              onClick={() => s.setSignedIn(false)}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main id="main" className={`main-container workspace-width${compactPage ? " compact-top" : ""}`} tabIndex={-1}>
        <Outlet />
      </main>
      <BrandingFooter />
      <AskAI />
    </div>
  );
}
// Show tender counts and the selected register view.
export function TenderHome() {
  const [register, setRegister] = useState(true);
  const s = usePrototype();
  const stage = s.tenderHomeStage;
  const setStage = s.setTenderHomeStage;
  // Show all tenders in the register.
  const openRegister = () => { setStage("All tenders"); setRegister(true); };
  const navigate = useNavigate();
  // Create an in-memory draft and open its editing route.
  const create = () => {
    const id = `demo-${Date.now()}`;
    s.setItems((items) => [...items, { id, title: "Untitled tender draft", reference: "New sample workspace", stage: "Draft", bids: 0, date: "Not published" }]);
    s.setDrafts((drafts) => ({ ...drafts, [id]: { ...initialDraft, title: "", quantity: "", references: [] } }));
    navigate(`/tenders/${id}/draft`);
  };
  const [filter, setFilter] = useState<PqrStatus | "Bidders Evaluated">("Bidders Evaluated");
  const [query, setQuery] = useState("");
  const filtered = complianceBidders.filter((b) => (filter === "Bidders Evaluated" || b.pqrStatus === filter) && b.name.toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="tender-home compliance-home">
    <h1 className="sr-only">Tenders — bidder compliance summary</h1>
    <section className="tender-kpis compliance-kpis" aria-label="Live tender count and sample workspace stages. Select a tile to open its register.">
      <button className={`tender-kpi ${register && stage === "All tenders" ? "selected" : ""}`} data-stage="All tenders" aria-pressed={register && stage === "All tenders"} aria-controls="tender-register" onClick={openRegister}>
        <span className="kpi-heading"><span className="kpi-signal"><Icon name="folder" size={23} /></span>All tenders</span>
        <strong>{s.liveTenders.updatedAt ? s.liveTenders.items.length : s.liveTenders.loading ? "…" : "—"}</strong>
        <span className="small">Live NPCL register</span>
      </button>
      {(["Draft", "Open for bids", "Evaluating", "Decided"] as const).map((label, index) => <button key={label} className={`tender-kpi ${register && stage === label ? "selected" : ""}`} data-stage={(["All tenders", "Decided", "Evaluating", "Draft"] as const)[index]} aria-pressed={register && stage === label} aria-controls="tender-register" onClick={() => { setStage(label); setRegister(true); }}>
        <span className="kpi-heading"><span className="kpi-signal"><Icon name={index === 0 ? "edit" : index === 1 ? "upload" : index === 2 ? "task" : "check"} size={23} /></span>{label}</span>
        <strong>{s.items.filter((t) => t.stage === label).length}</strong>
        <TileComparison current={s.items.filter((t) => t.stage === label).length} label={label} />
      </button>)}
    </section>
    {register ? <TenderRegister stage={stage} /> : <section className="panel tender-panel" id="bidder-register" aria-labelledby="bidder-register-heading">
      <div className="section-heading">
        <div className="compliance-heading-context"><h2 id="bidder-register-heading">Compliance matrix</h2><p className="register-summary" role="status">{filtered.length} of {complianceBidders.length} bidders · Supplied workbook sample</p><p className="register-summary">LT cables · tender_34a048723267 · Price bids sealed</p></div>
        <div className="register-controls">
          {s.canEdit && <button className="button primary" onClick={create}><Icon name="edit" />Create tender</button>}
          <Link className="button icon-only" to="/review-evaluation" aria-label="Review evaluation" title="Review evaluation"><Icon name="task" /></Link>
          <button className="button icon-only" onClick={openRegister} aria-label="Tender register" title="Tender register"><Icon name="list" /></button>
          <label className="search"><Icon name="search" /><input aria-label="Search bidders" placeholder="Search supplier / bidder" type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        </div>
      </div>
      {(filter !== "Bidders Evaluated" || query) && <div className="register-filter"><span>Showing {filter}{query ? ` matching “${query}”` : ""}</span><button className="text-button" onClick={() => { setFilter("Bidders Evaluated"); setQuery(""); }}>Clear filters</button></div>}
      <ScrollTable label="Bidder compliance matrix">
        <table><thead><tr><th>Supplier / Bidder</th><th>PQR review / Workbook assessment</th><th>Technical score (%)</th><th>Past Performance Flag</th><th>Supplier 360°</th></tr></thead>
          <tbody>{filtered.map((b) => <tr key={b.id}><td><strong>{b.name}</strong></td><td><Status>{b.pqrStatus}</Status><p className="small">Workbook: {b.eligibility}</p></td><td>{b.score}</td><td>{b.history}</td><td><Link className="row-link" aria-label={`View Supplier 360 for ${b.name}`} title="View Supplier 360" to={`/tenders/lt-cables/evaluation?presentation=${b.id}`}><Icon name="view" size={19} /></Link></td></tr>)}</tbody>
        </table>
        {!filtered.length && <div className="empty"><h3>No matching bidders</h3><p>Try another supplier name or clear the status filter.</p><button className="button" onClick={() => { setFilter("Bidders Evaluated"); setQuery(""); }}>Clear filters</button></div>}
      </ScrollTable>
    </section>}
  </div>;
}
// Filter sample tenders using the session stage and search.
function TenderRegister({ stage }: { stage: Stage | "All tenders" }) {
  const s = usePrototype();
  const [source, setSource] = useState<"live" | "sample">("live");
  const navigate = useNavigate();
  const query = s.tenderHomeQuery;
  const setQuery = s.setTenderHomeQuery;
  // Create an in-memory draft and open its editing route.
  const create = () => {
    const id = `demo-${Date.now()}`;
    s.setItems((p) => [
      ...p,
      {
        id,
        title: "Untitled tender draft",
        reference: "New sample workspace",
        stage: "Draft",
        bids: 0,
        date: "Not published",
      },
    ]);
    s.setDrafts((p) => ({
      ...p,
      [id]: { ...initialDraft, title: "", quantity: "", references: [] },
    }));
    navigate(`/tenders/${id}/draft`);
  };
  const filtered = s.items.filter(
    (t) =>
      (stage === "All tenders" || t.stage === stage) && `${t.title} ${t.reference}`.toLowerCase().includes(query.toLowerCase()),
  );
  const emptyState = (<div className="empty">
              <h3>No matching tenders</h3>
              <p>Try another title or reference.</p>
              <button
                className="button"
                onClick={() => {
                  setQuery("");
                }}
              >
                Clear filters
              </button>
            </div>);
  if (stage === "All tenders" && source === "live") return <LiveTenderRegister onSample={() => setSource("sample")} onCreate={create} />;
  return (
      <section className="panel tender-panel" id="tender-register" aria-labelledby="tender-register-heading">
        <div className="section-heading">
          <div><h2 id="tender-register-heading">Sample tender workspace</h2><p className="register-summary" aria-live="polite">{filtered.length} of {s.items.length} sample tenders · {stage}</p></div>
          <div className="register-controls">
            <TenderViewToggle />
            {stage === "All tenders" && <button className="button icon-only" onClick={() => setSource("live")} aria-label="Live NPCL tenders" title="Live NPCL tenders"><Icon name="open" /></button>}
            <Link className="button icon-only" to="/review-evaluation" aria-label="Review evaluation" title="Review evaluation"><Icon name="task" /></Link>
          <label className="search">
            <Icon name="search" />
            <input
              aria-label="Search tenders"
              placeholder="Search title or reference"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
            {s.canEdit && <button className="button primary" onClick={create}><Icon name="edit" />Create tender</button>}
          </div>
        </div>
        {query && <div className="register-filter"><span>Search: {query}</span><button className="text-button" onClick={() => setQuery("")}>Clear search</button></div>}
        {s.tenderView === "cards" ? <TenderCards empty={emptyState} items={filtered.map((t) => ({
          id: t.id, title: t.title, reference: t.reference, status: t.stage,
          details: [{ label: "Bidders", value: t.bids }, { label: "Due date / status", value: t.date }],
          href: `/tenders/${t.id}/${t.stage === "Draft" ? "draft" : t.stage === "Open for bids" ? "documents" : "evaluation"}`,
          action: t.stage === "Draft" ? "Continue draft" : t.stage === "Open for bids" ? "Manage documents" : t.stage === "Decided" ? "View results" : "Open evaluation",
        }))} /> : <ScrollTable label="Tender list; scroll horizontally for all columns">
          <table>
            <thead>
              <tr>
                <th>Tender</th>
                <th>Tender reference</th>
                <th>Stage</th>
                <th>Bidders</th>
                <th>Due date / status</th>
                <th>Next action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id} className="clickable-row" onClick={(e) => { if (!(e.target as HTMLElement).closest("a, button") && !window.getSelection()?.toString()) navigate(`/tenders/${t.id}/${t.stage === "Draft" ? "draft" : t.stage === "Open for bids" ? "documents" : "evaluation"}`); }}>
                  <td>
                    <div className="register-tender"><span className="register-file-icon"><Icon name="file" size={22} /></span><strong className="tender-name">{t.title}</strong></div>
                  </td>
                  <td>{t.reference}</td>
                  <td>
                    <Status>{t.stage}</Status>
                  </td>
                  <td><span className={`bidder-count${t.bids === 0 ? " is-empty" : ""}`}><Icon name="user" size={17} />{t.bids}</span></td>
                  <td>{t.date}</td>
                  <td>
                    <Link
                      className="row-link"
                      to={`/tenders/${t.id}/${t.stage === "Draft" ? "draft" : t.stage === "Open for bids" ? "documents" : "evaluation"}`}
                    >
                      {t.stage === "Draft"
                        ? "Continue draft"
                        : t.stage === "Open for bids"
                          ? "Manage documents"
                          : t.stage === "Decided"
                            ? "View results"
                            : "Open evaluation"}
                      <Icon name="right" size={19} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && emptyState}
        </ScrollTable>}
      </section>
  );
}
