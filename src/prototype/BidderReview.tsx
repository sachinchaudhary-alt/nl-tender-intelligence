import { useLayoutEffect, useRef, type MutableRefObject } from 'react';
import { Icon, Status } from './UI';
import type { Finding } from './data';
import { attentionCounts, bidderReviewRows as rows } from './bidderReviewData';

export type BidderTableState = { search: string; status: string; gap: string; sort: string; page: number; size: number };

export function BidderTable({ state, update, selectedId, openBidder, positionRef, restoreFocus }: {
  state: BidderTableState;
  update: (patch: Partial<BidderTableState>) => void;
  selectedId: string;
  openBidder: (id: string) => void;
  positionRef: MutableRefObject<{ top: number; left: number }>;
  restoreFocus: boolean;
}) {
  const table = useRef<HTMLDivElement>(null);
  const matches = rows.filter((b) => b.name.toLowerCase().includes(state.search.trim().toLowerCase()) &&
    (state.status === 'All' || b.pqrStatus === state.status) &&
    (state.gap === 'All' || (state.gap === 'Not met' ? b.counts.notMet > 0 : state.gap === 'Needs review' ? b.counts.review > 0 : b.counts.missing > 0)));
  matches.sort((a, b) => state.sort === 'score-desc' ? b.score - a.score || a.name.localeCompare(b.name) :
    state.sort === 'score-asc' ? a.score - b.score || a.name.localeCompare(b.name) :
      state.sort === 'attention' ? (b.counts.notMet + b.counts.review) - (a.counts.notMet + a.counts.review) || a.name.localeCompare(b.name) : a.name.localeCompare(b.name));
  const pages = Math.max(1, Math.ceil(matches.length / state.size));
  const page = Math.min(state.page, pages);
  const visible = matches.slice((page - 1) * state.size, page * state.size);
  const first = matches.length ? (page - 1) * state.size + 1 : 0;
  useLayoutEffect(() => {
    if (!table.current) return;
    if (restoreFocus) table.current.querySelector<HTMLButtonElement>('[data-selected="true"]')?.focus({ preventScroll: true });
    table.current.scrollTop = positionRef.current.top;
    table.current.scrollLeft = positionRef.current.left;
  }, [positionRef, restoreFocus]);
  const change = (patch: Partial<BidderTableState>) => {
    positionRef.current = { top: 0, left: 0 };
    if (table.current) table.current.scrollTop = 0;
    update({ ...patch, page: 1 });
  };
  return <section className="panel padded compliance-matrix-panel bidder-table-panel" aria-labelledby="bidder-table-title">
    <div className="bidder-table-top"><div className="bidder-table-heading"><h2 id="bidder-table-title">Bidders <span className="small muted">{rows.length} supplied</span></h2></div>
    <div className="bidder-table-controls">
      <label className="bidder-search"><span className="sr-only">Search bidder</span><span className="search"><Icon name="search" /><input type="search" placeholder="Company name" value={state.search} onChange={(e) => change({ search: e.target.value })} /></span></label>
      <label><span className="sr-only">PQR status</span><select aria-label="PQR status" value={state.status} onChange={(e) => change({ status: e.target.value })}><option value="All">All PQR statuses</option><option>Qualified</option><option>Review Needed</option><option>Disqualified</option></select></label>
      <label><span className="sr-only">Requirement attention</span><select aria-label="Requirement attention" value={state.gap} onChange={(e) => change({ gap: e.target.value })}><option value="All">All requirements</option><option value="Not met">Mandatory not met</option><option value="Needs review">Mandatory needs review</option><option value="Missing evidence">Missing evidence</option></select></label>
      <label><span className="sr-only">Sort bidders</span><select aria-label="Sort bidders" value={state.sort} onChange={(e) => change({ sort: e.target.value })}><option value="name">Bidder name (A-Z)</option><option value="score-desc">Technical score: high to low</option><option value="score-asc">Technical score: low to high</option><option value="attention">Mandatory attention: most first</option></select></label>
    </div>
    </div>
    <div id="bidder-matrix-records" ref={table} className="table-scroll" tabIndex={0} role="region" aria-label="Bidder compliance matrix; scroll for more rows and columns" onScroll={(e) => { positionRef.current = { top: e.currentTarget.scrollTop, left: e.currentTarget.scrollLeft }; }}>
      <table className="bidder-review-table"><thead><tr><th scope="col">Supplier / bidder</th><th scope="col">Workbook technical score</th><th scope="col">PQR status</th><th scope="col">Mandatory attention</th><th scope="col">Past performance</th><th scope="col">Action</th></tr></thead>
        <tbody>{visible.map((b) => <tr key={b.id} className={selectedId === b.id && restoreFocus ? 'last-selected-bidder' : undefined}>
          <th scope="row"><button className="text-button bidder-name" data-selected={selectedId === b.id} onClick={() => openBidder(b.id)}>{b.name}</button></th>
          <td><strong>{b.score.toFixed(1)}%</strong><span className="table-cell-note">Ranking!A{b.sourceRow}:G{b.sourceRow}</span></td>
          <td><Status>{b.pqrStatus}</Status><span className="table-cell-note">Final eligibility unavailable</span></td>
          <td>{b.counts.available ? <><span className={b.counts.notMet ? 'attention-fail' : ''}>{b.counts.notMet} not met</span><span className="table-cell-note">{b.counts.review} need review</span></> : 'Evidence unavailable'}</td>
          <td><span className="muted">History unavailable</span></td>
          <td><button className="button icon-only" aria-label={`View compliance for ${b.name}`} title="View compliance" onClick={() => openBidder(b.id)}><Icon name="view" /></button></td>
        </tr>)}</tbody>
      </table>
      {!visible.length && <div className="bidder-table-empty"><h3>No matching bidders</h3><p>Try another name or reset the filters. No eligibility is inferred from technical scores.</p><button className="button" onClick={() => change({ search: '', status: 'All', gap: 'All' })}>Show all bidders</button></div>}
    </div>
    <div className="bidder-pagination"><div className="bidder-table-result"><p role="status">{first}-{Math.min(page * state.size, matches.length)} of {matches.length} matching bidders</p><button className="text-button" disabled={state.search === '' && state.status === 'All' && state.gap === 'All' && state.sort === 'name'} onClick={() => change({ search: '', status: 'All', gap: 'All', sort: 'name' })}>Reset filters</button></div><label><span>Rows per page</span><select aria-label="Rows per page" value={state.size} onChange={(e) => change({ size: Number(e.target.value) })}>{[25, 50, 100].map((n) => <option key={n}>{n}</option>)}</select></label><div className="actions"><button className="button" disabled={page <= 1} onClick={() => { positionRef.current = { top: 0, left: 0 }; update({ page: page - 1 }); table.current?.scrollTo({ top: 0 }); }}><Icon name="back" />Previous</button><span>Page {page} of {pages}</span><button className="button" disabled={page >= pages} onClick={() => { positionRef.current = { top: 0, left: 0 }; update({ page: page + 1 }); table.current?.scrollTo({ top: 0 }); }}>Next<Icon name="right" /></button></div></div>
  </section>;
}

const topics = [
  { title: 'Turnover', id: 'R16', summary: 'Rs.50 crore or more in each of the last 3 financial years.' },
  { title: 'After-sales support', id: 'R13', summary: 'Servicing, repair, testing, refurbishment and spares in India.' },
  { title: 'Similar work', id: 'R11', summary: '3,000 km of qualifying cable supplied to utilities / SEBs / PSUs in 5 years.' },
  { title: 'Warranty', id: null, summary: '' },
] as const;
function priority(finding: Finding | undefined) {
  return !finding ? 3 : finding.result === 'Not met' ? 0 : finding.result === 'Met' ? 2 : 1;
}
export function ComplianceOverview({ findings, openRequirement }: { findings: Finding[]; openRequirement: (finding: Finding) => void }) {
  const counts = attentionCounts(findings);
  const cards = topics.map((topic) => ({ ...topic, finding: findings.find((f) => f.id === topic.id && f.category !== 'Commercial Bid') })).sort((a, b) => priority(a.finding) - priority(b.finding));
  return <section className="compliance-overview" aria-labelledby="compliance-overview-title">
    <h2 id="compliance-overview-title" className="sr-only">Compliance at a glance</h2>
    {counts.available ? <ul className="attention-stats" aria-label="Requirement counts">
      <li className="stat-fail"><strong>{counts.notMet}</strong><span>Not met<small>mandatory requirements</small></span></li>
      <li className="stat-review"><strong>{counts.review}</strong><span>Need review<small>mandatory requirements</small></span></li>
      <li className="stat-met"><strong>{counts.met}</strong><span>Marked Met<small>all non-commercial requirements</small></span></li>
    </ul> : <p className="attention-summary"><Icon name="task" /><span>Evidence unavailable.</span></p>}
    <h3 className="topic-grid-title">Key requirements <span className="small muted">gaps first</span></h3>
    <div className="compliance-topic-grid">{cards.map(({ title, summary, finding: f }) => <article key={title} className={`compliance-topic topic-${!f ? 'unavailable' : f.result === 'Met' ? 'met' : f.result === 'Not met' ? 'fail' : 'review'}`}>
      <div className="compliance-topic-heading"><h3>{title}</h3>{f ? <Status>{f.sourceStatus ?? f.result}</Status> : <span className="status">Evidence unavailable</span>}</div>
      {f ? <><p className="topic-response">{summary}</p><details className="topic-requirement"><summary>Workbook finding &amp; clause</summary><p><strong>{f.id}{f.mandatory ? ' · Mandatory' : ''}:</strong> {f.requirement}</p><p className="small muted">{f.clause}</p><p className="topic-response"><strong>Workbook finding</strong>{f.finding}</p><p className="small muted topic-source">{f.workbookRef}</p></details><button className="button" onClick={() => openRequirement(f)}>View evidence <Icon name="right" /></button></> : <><p>No warranty requirement is supplied in this workbook sample. Nothing is inferred.</p><span className="small muted">Original documents unavailable</span></>}
    </article>)}</div>
  </section>;
}
