import { useState, type ChangeEvent } from "react";
import { useParams } from "react-router-dom";
import { usePrototype } from "./StateContext";
import { bidders } from "./data";
import { bidderRecords } from './workbook';
import { Back, Icon, Modal, PageTitle, ScrollTable, Status, NavigationLink as Link } from "./UI";
export function Documents() {
  const { id = "" } = useParams();
  const s = usePrototype();
  const tender = s.items.find((t) => t.id === id);
  const [kind, setKind] = useState("Tender");
  const [bidder, setBidder] = useState(bidders[0].name);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");
  const [showRequirements, setShowRequirements] = useState(false);
  if (!tender)
    return (
      <>
        <Back />
        <PageTitle title="Tender not found" />
      </>
    );
  const sample = id === "lt-cables";
  const selected = s.files.filter((f) => f.tenderId === id);
  const select = (e: ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(e.target.files ?? []);
    if (!incoming.length) return;
    const ok = incoming.filter((f) =>
      /\.(pdf|docx|xlsx|zip|png|jpg|jpeg)$/i.test(f.name),
    );
    s.setFiles((p) => [
      ...p,
      ...ok.map((f, n) => ({
        id: `${Date.now()}-${n}`,
        tenderId: id,
        name: f.name,
        size: f.size,
        kind,
        bidder: kind === "Bidder documents" ? bidder : "",
      })),
    ]);
    setMessage(
      `${ok.length} file(s) selected for this demo.${incoming.length > ok.length ? " Unsupported formats skipped; choose PDF, DOCX, XLSX, ZIP, PNG or JPG." : ""} No upload, extraction or evaluation took place.`,
    );
    if (ok.length)
      s.log(
        `${tender.title}: selected ${ok.length} ${kind.toLowerCase()} file(s) for demo`,
      );
    e.target.value = "";
  };
  return (
    <>
      <Back />
      <PageTitle title={tender.title}>
        Select the tender documents, review the requirement examples, then
        organise bidder files.
      </PageTitle>
      <nav className="context-nav" aria-label="Tender workflow">
        <Link to={`/tenders/${id}/draft`}>Tender draft</Link>
        <span aria-current="page">Documents & bids</span>
        <Link to={`/tenders/${id}/evaluation`}>Evaluation</Link>
      </nav>
      <div className="documents-layout">
        <section className="panel padded" tabIndex={0} aria-label="Tender documents; scroll for more">
          <h2>
            <span className="step-number">1</span>Tender documents
          </h2>
          <p className="small muted">{tender.reference}</p>
          {sample ? (
            <>
              <div className="document-row">
                <Icon name="file" />
                <div>
                  <strong>LT_cables_tender.pdf</strong>
                  <span className="cell-detail">
                    Illustrative document · original unavailable
                  </span>
                </div>
              </div>
              <div className="simple-stats">
                <div>
                  <strong>47</strong>Workbook requirements
                </div>
                <div>
                  <strong>Unavailable</strong>BoQ items
                </div>
              </div>
              <p className="small">
                Source: bid_evaluation (3).xlsx · Compliance matrix.
                Original tender and bid PDFs were not supplied.
              </p>
              <button
                className="button full"
                onClick={() => setShowRequirements(true)}
              >
                Review requirement examples
              </button>
            </>
          ) : (
            <p>
              No tender documents have been processed. Select files to
              demonstrate the document list.
            </p>
          )}
          <h3>Document coverage</h3>
          <ul className="compact-list">
            <li>NIT / PQR and technical specifications</li>
            <li>GCC / SCC and Bill of Quantities</li>
            <li>Corrigenda and supplier history</li>
          </ul>
          <p className="small muted">
            Selecting a corrigendum does not change values automatically. Any
            changes require a real implementation and human review.
          </p>
        </section>
        <section className="panel padded" tabIndex={0} aria-label="Bidder submissions; scroll for more">
          <h2>
            <span className="step-number">2</span>Documents & bidder submissions
          </h2>
          <div className="file-controls">
            <label>
              Document type
              <select value={kind} onChange={(e) => setKind(e.target.value)}>
                {[
                  "Tender",
                  "Corrigendum",
                  "Bidder documents",
                  "Supplier history",
                  "Committee outcome",
                ].map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            {kind === "Bidder documents" && (
              <label>
                Bidder
                <select
                  value={bidder}
                  onChange={(e) => setBidder(e.target.value)}
                >
                  {bidders.map((b) => (
                    <option key={b.id}>{b.name}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <div className="file-picker">
            <Icon name="upload" size={30} />
            <strong>Choose files for the demo</strong>
            <p>PDF, DOCX, XLSX, ZIP or images. One bidder at a time.</p>
            <input
              aria-label="Choose demo files"
              type="file"
              multiple
              disabled={!s.canEdit}
              accept=".pdf,.docx,.xlsx,.zip,.png,.jpg,.jpeg"
              onChange={select}
            />
            <span className="small">
              Files stay on your device; this UI keeps file names only in
              memory.
            </span>
          </div>
          {message && (
            <p className="notice" role="status">
              {message}
            </p>
          )}
          {selected.length > 0 && (
            <>
              <h3>Selected in this session</h3>
              <ul className="selected-files">
                {selected.map((f) => (
                  <li key={f.id}>
                    <div>
                      <strong>{f.name}</strong>
                      <span className="cell-detail">
                        {f.kind}
                        {f.bidder ? ` · ${f.bidder}` : ""} ·{" "}
                        {(f.size / 1024).toFixed(1)} KB · Not processed
                      </span>
                    </div>
                    <div className="actions">
                      <button
                        className="button icon-only"
                        aria-label={`Details for ${f.name}`}
                        title="Details"
                        onClick={() => setPreview(f.name)}
                      >
                        <Icon name="view" />
                      </button>
                      {s.canEdit && (
                        <button
                          className="button icon-only"
                          aria-label={`Remove ${f.name}`}
                          title="Remove"
                          onClick={() =>
                            s.setFiles((p) =>
                              p.filter((item) => item.id !== f.id),
                            )
                          }
                        >
                          <Icon name="remove" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
          {sample && (
            <>
              <h3>Example bidder document register</h3>
              <ScrollTable label="Example bidder documents">
                <table>
                  <thead>
                    <tr>
                      <th>Bidder</th>
                      <th>Files / pages</th>
                      <th>Sample state</th>
                      <th>Price bid</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bidders.map((b) => (
                      <tr key={b.id}>
                        <td>
                          <strong>{b.name}</strong>
                        </td>
                        <td>
                          {b.files} / {b.pages}
                        </td>
                        <td>
                          <Status>{b.issue}</Status>
                        </td>
                        <td>
                          <span className="inline-icon">
                            <Icon name="lock" size={18} />
                            Sealed
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ScrollTable>
              <p className="small muted">
                These states are fixed examples; no files have been read.
                Scanned and password-protected documents illustrate issues an
                evaluator would resolve.
              </p>
            </>
          )}
          <p className="notice">
            <Icon name="lock" />
            Price bids remain sealed. Their contents are not searched or
            displayed.
          </p>
        </section>
      </div>
      <section className="next-step panel">
        <div>
          <h2>
            <span className="step-number">3</span>Review evaluation
          </h2>
          <p>
            {sample
              ? "Open prepared sample findings. Selected files do not affect these results."
              : "No evaluation fixture is available for this tender. You can still review its empty evaluation state."}
          </p>
        </div>
        <Link className="button primary" to={`/tenders/${id}/evaluation`}>
          Open {sample ? "sample evaluation" : "evaluation"}
          <Icon name="right" />
        </Link>
      </section>
      {preview && (
        <Modal title="Selected file details" close={() => setPreview("")}>
          <h3>{preview}</h3>
          <p className="notice">
            Preview unavailable. Only file metadata is held for this demo. No
            document content has been read or uploaded.
          </p>
        </Modal>
      )}
      {showRequirements && (
        <Modal
          title="Tender requirement examples"
          close={() => setShowRequirements(false)}
        >
          <p>
            Sample LT cable requirements. Tender source pages are unavailable.
          </p>
          <ul className="requirement-list">
            {bidderRecords(bidders[0].name).map((r) => <li key={r.Req}><strong>{r.Req} · {r['Tender ref.']}</strong><p>{r.Requirement}</p><span className="small muted">Compliance matrix!B{r.sourceRow}:E{r.sourceRow} · {r.Mandatory ? 'Mandatory' : 'Optional'}</span></li>)}
          </ul>
          <p className="small muted">
            All 47 distinct requirements are shown as supplied in the workbook.
            Commercial price contents remain sealed.
          </p>
        </Modal>
      )}
    </>
  );
}
