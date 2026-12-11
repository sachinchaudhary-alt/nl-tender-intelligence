import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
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
import { Icon, ScrollTable, Status, NavigationLink as Link } from "./UI";
import "./signin.css";
import "./workspace.css";

function BrandingFooter({ signIn = false }: { signIn?: boolean }) {
  return (
    <footer className={`app-branding${signIn ? " signin-footer" : ""}`}>
      <img src="/npcl-logo.png" alt="NPCL" width={2640} height={956} />
    </footer>
  );
}

export function Shell() {
  const s = usePrototype();
  const { pathname } = useLocation();
  const compactPage = pathname === "/tenders" || pathname === "/audit" || pathname === "/review-evaluation" || pathname.endsWith("/evaluation");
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
            <NavLink to="/audit"><Icon name="task" />Decision trail</NavLink>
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
export function SignIn() {
  const s = usePrototype();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState<"username" | "password" | "recovery" | "recovered">("username");
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const fieldRef = useRef<HTMLInputElement>(null);
  const recoveryHeadingRef = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (step === "recovered") recoveryHeadingRef.current?.focus({ preventScroll: true });
    else fieldRef.current?.focus({ preventScroll: true });
  }, [step]);
  const enter = (e: FormEvent) => {
    e.preventDefault();
    if (step === "recovery") {
      if (username.trim() !== "admin") {
        setError("Use the sample username admin for this recovery demonstration.");
        return;
      }
      setError("");
      setStep("recovered");
      return;
    }
    if (step === "username") {
      if (username.trim() !== "admin") {
        setError("Enter admin to continue with the demo.");
        return;
      }
      setError("");
      setDirection("forward");
      setStep("password");
      return;
    }
    if (password !== "admin") {
      setError("Incorrect demo password. Use admin to sign in.");
      return;
    }
    setPassword("");
    s.setSignedIn(true);
    s.log(`Entered prototype as ${s.role}`);
    navigate("/tenders");
  };
  if (s.signedIn) return <Navigate to="/tenders" replace />;
  return (
    <div className="signin-page">
      <header className="signin-header">
        <span className="brand">
          <img
            className="npcl-logo"
            src="/npcl-logo.png"
            alt="NPCL — Noida Power Company Limited"
            width={2640}
            height={956}
          />
          <span>Tender Intelligence</span>
        </span>
        <span className="signin-prototype">UI prototype · Sample data</span>
      </header>
      <main className="signin-layout">
          <svg className="signin-wave" viewBox="0 0 680 260" preserveAspectRatio="none" fill="none" aria-hidden="true">
            {Array.from({ length: 18 }, (_, i) => (
              <path key={i}
                d={`M-30 ${130 + i * 2} C90 ${20 + i * 5},100 ${245 - i * 3},210 ${145 - i * 3} S300 ${5 + i * 4},365 ${110 + i * 3} S445 ${260 - i * 4},510 ${130 - i * 2} S610 ${70 + i * 3},710 ${135 + i}`}
                stroke={i % 3 === 0 ? "#027cc5" : "#4fbde3"} strokeWidth="1.5" opacity={0.35 + i * 0.025} />
            ))}
          </svg>
        <section className="signin-intro" aria-labelledby="signin-intro-heading">
          <div className="signin-intro-copy">
            <h2 id="signin-intro-heading">Tender work, made simpler.</h2>
            <p>Prepare tenders, review documents and evaluate bidder evidence in one workspace.</p>
          </div>
        </section>
        <section className="signin-form" aria-labelledby="signin-form-heading">
          <div className="signin-form-content">
          <h1 id="signin-form-heading" ref={recoveryHeadingRef} tabIndex={step === "recovered" ? -1 : undefined}>{step === "recovery" ? "Forgot password?" : step === "recovered" ? "Demo access recovered" : "Log in to continue"}</h1>
          <p id="signin-step-description" aria-live="polite">{step === "recovery" ? "Enter the demo username to recover your sample sign-in details." : step === "recovered" ? "Your sample credentials are ready. Return to sign in." : step === "username" ? "Start with your username." : "Enter your demo password."}</p>
          {step === "recovered" ? <div className="signin-recovery-result">
            <div className="signin-credentials"><p>Demo username: <strong>admin</strong></p><p>Demo password: <strong>admin</strong></p></div>
            <p role="status">Demo only. No password was changed and no recovery email was sent.</p>
            <button className="button primary full signin-submit" onClick={() => { setPassword(""); setDirection("back"); setStep("password"); }}>Back to sign in</button>
          </div> : <>
          <form onSubmit={enter}>
            <div className="signin-step-window">
            <div key={step} className={`signin-step signin-step-${direction}`}>
            {step !== "password" ? <div className="signin-field">
              <label htmlFor="demo-username">Username</label>
              <input ref={fieldRef} id="demo-username" name="demo-username" autoComplete="off"
                autoCapitalize="none" spellCheck={false} required value={username}
                placeholder="Enter your username"
                aria-invalid={Boolean(error)} aria-describedby="signin-credentials signin-error"
                onChange={(e) => { setUsername(e.target.value); setError(""); }} />
            </div> : <>
            <div className="signin-selected-user">
              <span><Icon name="user" size={19} />{username.trim()}</span>
              <button type="button" className="text-button" onClick={() => {
                setError(""); setPassword(""); setDirection("back"); setStep("username");
              }}>Change username</button>
            </div>
            <div className="signin-field">
              <label htmlFor="demo-password">Demo password</label>
              <input ref={fieldRef} id="demo-password" name="demo-password" type="password"
                autoComplete="off" required value={password}
                placeholder="Enter your password"
                aria-invalid={Boolean(error)} aria-describedby="signin-credentials signin-error"
                onChange={(e) => { setPassword(e.target.value); setError(""); }} />
            </div>
            </>}
            </div>
            </div>
            <p id="signin-credentials" className="signin-credentials">{step === "password" ? "Demo password: " : "Demo username: "}<strong>admin</strong></p>
            <p id="signin-error" className="signin-error" role="alert">{error}</p>
            <button className="button primary full signin-submit" type="submit">
              {step === "recovery" ? "Recover demo access" : step === "username" ? "Continue" : "Sign in"}
            </button>
          </form>
          <div className="signin-help">
            {step === "recovery" ? <button type="button" className="text-button" onClick={() => { setError(""); setDirection("back"); setStep("username"); }}>Back to sign in</button> : <button type="button" className="text-button" onClick={() => { setError(""); setPassword(""); setDirection("forward"); setStep("recovery"); }}>Forgot password?</button>}
          </div>
          </>}
          <div className="signin-demo-note" id="signin-demo-note">
            <p>Demo access only. Use the sample credentials above.</p>
          </div>
          </div>
        </section>
      </main>
      <BrandingFooter signIn />
    </div>
  );
}
export function TenderHome() {
  const [register, setRegister] = useState(true);
  const s = usePrototype();
  const stage = s.tenderHomeStage;
  const setStage = s.setTenderHomeStage;
  const openRegister = () => { setStage("All tenders"); setRegister(true); };
  const navigate = useNavigate();
  const create = () => {
    const id = `demo-${Date.now()}`;
    s.setItems((items) => [...items, { id, title: "Untitled tender draft", reference: "New sample workspace", stage: "Draft", bids: 0, date: "Not published" }]);
    s.setDrafts((drafts) => ({ ...drafts, [id]: { ...initialDraft, title: "", quantity: "", references: [] } }));
    s.log("Started a tender draft");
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
function TenderRegister({ stage }: { stage: Stage | "All tenders" }) {
  const s = usePrototype();
  const [source, setSource] = useState<"live" | "sample">("live");
  const navigate = useNavigate();
  const query = s.tenderHomeQuery;
  const setQuery = s.setTenderHomeQuery;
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
    s.log("Started a tender draft");
    navigate(`/tenders/${id}/draft`);
  };
  const filtered = s.items.filter(
    (t) =>
      (stage === "All tenders" || t.stage === stage) && `${t.title} ${t.reference}`.toLowerCase().includes(query.toLowerCase()),
  );
  if (stage === "All tenders" && source === "live") return <LiveTenderRegister onSample={() => setSource("sample")} onCreate={create} />;
  return (
      <section className="panel tender-panel" id="tender-register" aria-labelledby="tender-register-heading">
        <div className="section-heading">
          <div><h2 id="tender-register-heading">Sample tender workspace</h2><p className="register-summary" aria-live="polite">{filtered.length} of {s.items.length} sample tenders · {stage}</p></div>
          <div className="register-controls">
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
        <ScrollTable label="Tender list; scroll horizontally for all columns">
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
          {!filtered.length && (
            <div className="empty">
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
            </div>
          )}
        </ScrollTable>
      </section>
  );
}
export function AuditTrail() {
  const s = usePrototype();
  const [query, setQuery] = useState("");
  const filtered = s.events.filter((event) =>
    `${event.text} ${event.actor} ${event.at}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className="decision-trail">
      <div className="page-band"><h1 className="page-band-title">Decision trail</h1></div>
      <section className="panel decision-panel" aria-labelledby="session-activity-heading">
        <div className="section-heading">
          <div>
            <h2 id="session-activity-heading"><Icon name="clock" />Session activity</h2>
            <p className="register-summary" role="status">{filtered.length} of {s.events.length} {s.events.length === 1 ? "entry" : "entries"} · Latest first</p>
          </div>
          <div className="decision-search">
            <label htmlFor="decision-search">Search activity</label>
            <div className="search"><Icon name="search" /><input id="decision-search" type="search" placeholder="Search action, user or date" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
          </div>
        </div>
        {query && <div className="register-filter"><span>Search: {query}</span><button className="text-button" onClick={() => setQuery("")}>Clear search</button></div>}
        {filtered.length > 0 ? <ScrollTable label="Session decision trail; scroll horizontally for all columns">
          <table>
            <thead>
              <tr>
                <th scope="col">Date & time</th>
                <th scope="col">Demo user</th>
                <th scope="col">Action / decision</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e, i) => (
                <tr key={`${e.at}-${i}`}>
                  <td>{e.at}</td>
                  <td><span className="decision-actor"><Icon name="user" size={19} />{e.actor}</span></td>
                  <td className="decision-description"><span className="activity-entry"><Icon name="task" size={19} />{e.text}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollTable> : <div className="empty decision-empty">
          <Icon name={query ? "search" : "task"} size={28} />
          <h3>{query ? "No matching activity" : "No activity recorded yet"}</h3>
          <p>{query ? "Try another action, user or date." : "Actions taken while preparing or reviewing a tender will appear here."}</p>
          {query ? <button className="button" onClick={() => setQuery("")}>Clear search</button> : <Link className="button" to="/tenders">Go to tenders<Icon name="right" /></Link>}
        </div>}
      </section>
    </div>
  );
}
