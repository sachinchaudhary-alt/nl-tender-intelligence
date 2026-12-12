// Demonstrate tender drafting, checks and approval in memory.
import { useState } from "react";
import { useParams } from "react-router-dom";
import { usePrototype } from "./StateContext";
import { draftSources, type DraftState } from "./data";
import { Back, Icon, Modal, PageTitle, NavigationLink as Link } from "./UI";
// Keep the authorized drafting stages in order.
const steps = [
  "Brief & reference tenders",
  "Draft",
  "Requirement list",
  "Approve and publish",
];
// Guide the demo brief through draft review and approval.
export function DraftTender() {
  const { id = "" } = useParams();
  const s = usePrototype();
  const d = s.drafts[id];
  const [error, setError] = useState("");
  const [source, setSource] = useState("");
  const [answer, setAnswer] = useState("");
  if (!d)
    return (
      <>
        <Back />
        <PageTitle title="Draft unavailable">
          This tender does not have a draft in the sample workspace.
        </PageTitle>
      </>
    );
  // Apply editable draft changes and reset prior demo approval.
  const update = (patch: Partial<DraftState>) => {
    const navigationOnly = Object.keys(patch).every((key) => key === "step");
    if (!navigationOnly && (!s.canEdit || d.approved)) return;
    s.setDrafts((p) => ({
      ...p,
      [id]: {
        ...p[id],
        ...patch,
        ...(navigationOnly ? {} : { submitted: false, approved: false }),
      },
    }));
    setError("");
  };
  const ready =
    !!d.turnover &&
    !!d.pbg &&
    !!d.title.trim() &&
    !!d.quantity.trim() &&
    [draftSources[0], draftSources[2]].every((reference) =>
      d.references.includes(reference),
    );
  // Check the brief and references before advancing.
  const next = () => {
    if (d.step === 0 && (!d.title.trim() || !d.quantity.trim())) {
      setError("Enter a tender title and quantity before continuing.");
      return;
    }
    if (
      d.step === 0 &&
      ![draftSources[0], draftSources[2]].every((reference) =>
        d.references.includes(reference),
      )
    ) {
      setError(
        "Select Smart meters RC 2024 and AMI pilot 2023: the example clauses cite both references.",
      );
      return;
    }
    update({ step: Math.min(steps.length - 1, d.step + 1) });
  };
  // Require resolved draft choices before requesting demo approval.
  const submit = () => {
    if (!ready) {
      setError(
        "Resolve the missing turnover value and bank-guarantee contradiction, and complete the brief and references first.",
      );
      return;
    }
    s.setDrafts((p) => ({ ...p, [id]: { ...p[id], submitted: true } }));
  };
  // Record admin demo approval without publishing externally.
  const approve = () => {
    if (s.role !== "Admin" || !ready || !d.submitted) return;
    s.setDrafts((p) => ({ ...p, [id]: { ...p[id], approved: true } }));
    s.setItems((p) =>
      p.map((t) =>
        t.id === id
          ? {
              ...t,
              title: d.title,
              stage: "Open for bids",
              date: "Demo approved · not published",
            }
          : t,
      ),
    );
  };
  return (
    <>
      <div className="compact-page-heading"><Back /><h1>{d.title || "Create a tender with AI"}</h1><details className="compact-page-help"><summary>Demo details</summary><p>Source-linked drafting concept / Sample clauses only; no AI generation.</p></details></div>
      <div className="draft-layout">
        <aside className="draft-steps panel">
          <h2>New tender</h2>
          <ol>
            {steps.map((step, i) => (
              <li key={step}>
                <button
                  aria-current={d.step === i ? "step" : undefined}
                  className={d.step === i ? "selected" : ""}
                  onClick={() => update({ step: i })}
                >
                  <span className="step-number">{i + 1}</span>
                  {step}
                </button>
              </li>
            ))}
          </ol>
          <p>
            The approved clauses become the requirement list used to review
            bids.
          </p>
        </aside>
        <section className="draft-content panel padded">
          <div className="draft-step-body" tabIndex={0} role="region" aria-label="Draft step content; scroll for more">
            <h2>{steps[d.step]}</h2>
            {d.step === 0 && (
              <>
                <div className="form-stack">
                  <label>
                    Tender title
                    <input
                      disabled={!s.canEdit || d.approved}
                      value={d.title}
                      onChange={(e) => {
                        update({ title: e.target.value });
                        s.setItems((p) =>
                          p.map((t) =>
                            t.id === id
                              ? {
                                  ...t,
                                  title:
                                    e.target.value || "Untitled tender draft",
                                }
                              : t,
                          ),
                        );
                      }}
                    />
                  </label>
                  <label>
                    Quantity (units)
                    <input
                      disabled={!s.canEdit || d.approved}
                      value={d.quantity}
                      onChange={(e) => update({ quantity: e.target.value })}
                    />
                  </label>
                  <p className="muted">
                    Estimated value is not supplied. No amount will be guessed.
                  </p>
                </div>
                <h3>Reference tenders</h3>
                <p>
                  Choose past-tender fixtures to demonstrate clause
                  traceability.
                </p>
                <div className="form-stack">
                  {draftSources.map((ref) => (
                    <label className="check-label" key={ref}>
                      <input
                        type="checkbox"
                        disabled={!s.canEdit || d.approved}
                        checked={d.references.includes(ref)}
                        onChange={(e) =>
                          update({
                            references: e.target.checked
                              ? [...d.references, ref]
                              : d.references.filter((r) => r !== ref),
                          })
                        }
                      />
                      {ref}
                      <button
                        className="text-button"
                        onClick={() => setSource(ref)}
                      >
                        View source
                      </button>
                    </label>
                  ))}
                </div>
                <p className="small muted">
                  Original past-tender documents are unavailable. References are
                  illustrative excerpts.
                </p>
              </>
            )}
            {d.step === 1 && (
              <>
                <p>
                  Built from:{" "}
                  {d.references.join(" · ") || "No reference selected"}
                </p>
                <div className="notice">
                  Illustrative procurement clauses from the presentation. They
                  are not generated from the brief or any selected files.
                </div>
                <article className="clause">
                  <h3>4.1 · Previous supply experience</h3>
                  <p>
                    The bidder shall have supplied at least 50,000 single-phase
                    smart meters to distribution utilities in the last five
                    years.
                  </p>
                  <button
                    className="source-link"
                    onClick={() =>
                      setSource("Smart meters RC 2024 · clause 4.1")
                    }
                  >
                    Sample source: Smart meters RC 2024, clause 4.1
                  </button>
                  <p className="small">
                    Example change: 30,000 in the reference becomes 50,000 in
                    this sample.
                  </p>
                </article>
                <article className="clause">
                  <h3>4.2 · Average annual turnover</h3>
                  <p>
                    Average annual turnover of{" "}
                    <strong>
                      {d.turnover ? `Rs ${d.turnover} crore` : "[value needed]"}
                    </strong>{" "}
                    in the last three financial years.
                  </p>
                  <p>Choose a value from the sample references:</p>
                  <div className="actions">
                    {["25", "40"].map((v) => (
                      <button
                        key={v}
                        disabled={!s.canEdit || d.approved}
                        className={`button ${d.turnover === v ? "primary" : ""}`}
                        onClick={() => update({ turnover: v })}
                      >
                        Rs {v} crore ({v === "25" ? "AMI 2023" : "RC 2024"})
                      </button>
                    ))}
                  </div>
                </article>
                <article className="clause">
                  <h3>9.3 · Performance bank guarantee (PBG)</h3>
                  <p>
                    References disagree: 5% in RC 2024, clause 17; 10% in AMI
                    2023, appendix I.
                  </p>
                  <div className="actions">
                    {["5", "10"].map((v) => (
                      <button
                        key={v}
                        disabled={!s.canEdit || d.approved}
                        className={`button ${d.pbg === v ? "primary" : ""}`}
                        onClick={() => {
                          update({ pbg: v });
                        }}
                      >
                        {v}% guarantee
                      </button>
                    ))}
                  </div>
                  <p className="small">
                    {d.pbg
                      ? `Selected ${d.pbg}%. This choice is carried into the requirement list.`
                      : "Approval stays blocked until one value is chosen."}
                  </p>
                </article>
              </>
            )}
            {d.step === 2 && (
              <>
                <p>Review the clauses that will be carried into evaluation.</p>
                <ul className="requirement-list">
                  <li>
                    <strong>4.1</strong> Prior supply: 50,000 single-phase smart
                    meters.{" "}
                    <span>Source: RC 2024, clause 4.1 (sample change).</span>
                  </li>
                  <li>
                    <strong>4.2</strong> Annual turnover:{" "}
                    {d.turnover ? `Rs ${d.turnover} crore` : "Value missing"}.{" "}
                    <span>
                      Source:{" "}
                      {d.turnover === "25"
                        ? "AMI 2023"
                        : d.turnover === "40"
                          ? "RC 2024"
                          : "Not selected"}
                      .
                    </span>
                  </li>
                  <li>
                    <strong>9.3</strong> PBG:{" "}
                    {d.pbg ? `${d.pbg}%` : "Contradiction unresolved"}.{" "}
                    <span>
                      Source:{" "}
                      {d.pbg === "5"
                        ? "RC 2024, clause 17"
                        : d.pbg === "10"
                          ? "AMI 2023, appendix I"
                          : "Conflicting sample sources"}
                      .
                    </span>
                  </li>
                </ul>
                <p className="small muted">
                  These three sample clauses demonstrate the flow; they are not
                  a complete tender specification.
                </p>
              </>
            )}
            {d.step === 3 && (
              <>
                <p>
                  {ready
                    ? "All required demo choices are complete."
                    : "The draft needs review before approval."}
                </p>
                <div className="notice">
                  This prototype never publishes a tender. Demo approval changes
                  only the visible workflow stage.
                </div>
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={d.submitted}
                    disabled
                    readOnly
                  />
                  Draft submitted for demo approval
                </label>
                <div className="actions">
                  <button
                    className="button primary"
                    disabled={!s.canEdit || d.submitted || d.approved}
                    onClick={submit}
                  >
                    Send for demo approval
                  </button>
                  {s.role === "Admin" && (
                    <button
                      className="button"
                      disabled={!ready || !d.submitted || d.approved}
                      onClick={approve}
                    >
                      Record demo approval
                    </button>
                  )}
                </div>
                {d.submitted && !d.approved && (
                  <p role="status">
                    Awaiting demo Admin approval. This session is retained when
                    you sign out and choose Admin.
                  </p>
                )}
                {d.approved && (
                  <p role="status">
                    Demo approval recorded.{" "}
                    <Link to={`/tenders/${id}/documents`}>
                      Continue to documents and bids
                    </Link>
                  </p>
                )}
              </>
            )}
          </div>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="step-actions">
            <button
              className="button"
              disabled={d.step === 0}
              onClick={() => update({ step: d.step - 1 })}
            >
              Previous
            </button>
            {d.step < steps.length - 1 && (
              <button className="button primary" onClick={next}>
                Continue
                <Icon name="right" />
              </button>
            )}
          </div>
        </section>
        <aside className="panel padded drafting-assistant">
          <h2>
            <Icon name="ai" />
            Drafting assistant
          </h2>
          <p>Try a prepared example.</p>
          <button
            className="example-button"
            onClick={() =>
              setAnswer(
                "Sample answer: RC 2024, clause 7.2 uses delivery within 90 days. Original source unavailable; this is an illustrative excerpt. No draft has been changed.",
              )
            }
          >
            Show a delivery clause
          </button>
          <button
            className="example-button"
            onClick={() =>
              setAnswer(
                "Sample answer: the bank guarantee differs between RC 2024 (5%) and AMI 2023 (10%). Choose the intended value in Draft before submitting.",
              )
            }
          >
            Explain the contradiction
          </button>
          <div aria-live="polite">
            {answer && <div className="chat-answer">{answer}</div>}
          </div>
          <p className="small muted">
            Prepared answers only. The assistant does not read files or analyse
            arbitrary questions.
          </p>
        </aside>
      </div>
      {source && (
        <Modal title="Past-tender source" close={() => setSource("")}>
          <h3>{source}</h3>
          <p className="notice">
            Illustrative source reference. The original document and its printed
            page are unavailable.
          </p>
          <p>
            Use the sample clause in the draft to review the demonstrated
            change. Do not treat this citation as a verified procurement
            document.
          </p>
        </Modal>
      )}
    </>
  );
}
