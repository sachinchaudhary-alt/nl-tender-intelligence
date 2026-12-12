// Match supported questions to workbook records and source cells.
import { bidderRecords, workbookBidders, workbookCategory, type WorkbookRecord } from './workbook';

// Attach a workbook cell reference to a demo answer.
export type AnswerSource = { label: string; bidderId: string; requirement?: string; cells: string; text: string };
// Keep demo answer text and its workbook references together.
export type DemoAnswer = { text: string; sources: AnswerSource[] };
// Normalize question text before matching workbook topics.
const clean = (text: string) => text.toLowerCase().replace(/[‑–—]/g, '-');
// Build an answer reference from one workbook row.
function source(record: WorkbookRecord): AnswerSource {
  return { label: `${record.Bidder} · ${record.Req}`, bidderId: workbookBidders.find((b) => b.name === record.Bidder)!.id,
    requirement: record.Req, cells: `Compliance matrix!A${record.sourceRow}:M${record.sourceRow}`,
    text: `${record.Requirement}\nTender reference: ${record['Tender ref.']}\nWorkbook status: ${record['Final status']}\n${record.Finding || 'Finding unavailable.'}\nDocument: ${record.File || 'Unavailable'} · Page: ${record.Page ?? 'Unavailable'}\nOriginal PDFs were not supplied. This is an Excel record, not independent document verification.` };
}
// Build an answer reference from a workbook summary row.
function summarySource(id: string): AnswerSource {
  const b = workbookBidders.find((item) => item.id === id)!;
  return { label: `${b.name} · Workbook summary`, bidderId: id, cells: `Ranking!A${b.sourceRow}:G${b.sourceRow}`,
    text: `Technical score: ${b.score}%\nWorkbook assessment: ${b.eligibility}\nMandatory met: ${b.mandatory}\nReason as supplied: ${b.reason}\nThis provisional assessment is not a committee decision.` };
}

/** Replace this local adapter with an API adapter when a backend is authorized. */
export async function answerDemoQuestion(question: string, bidderId: string): Promise<DemoAnswer> {
  const q = clean(question);
  const named = workbookBidders.filter((b) => q.includes(clean(b.name)) || (b.id === 'v-marc' && /v ?marc/.test(q)));
  const selected = workbookBidders.find((b) => b.id === bidderId) ?? workbookBidders[0];
  const target = named[0] ?? selected;
// Keep price and award questions inside the sealed-bid boundary.
  if (/\b(price|prices|pricing|unlock|lowest|l1|rate|rates)\b/.test(q) || /commercial bid|price bid|price-bid/.test(q)) {
    return { text: 'Commercial price bids remain sealed. Prices, L1 and award recommendations are unavailable. I can show technical findings and price-file handling requirements from the workbook, but cannot open a commercial bid.', sources: [] };
  }
  if (/\b(winner|award|select supplier|eligibility|eligible|qualified|qualify|disqualified)\b/.test(q)) {
    return { text: `${target.name}: workbook assessment “${target.eligibility}”, technical score ${target.score}%, mandatory met ${target.mandatory}. Final PQR eligibility and committee outcome are not supplied. The workbook assessment and score do not establish qualification or an award. The Evaluation Committee makes the final decision.`, sources: [summarySource(target.id)] };
  }
// Compare only the imported workbook values.
  if (/compar|versus|\bvs\b|sabhi|sab |all bidders|ranking|highest|best|kaun/.test(q) || named.length > 1) {
    const chosen = named.length > 1 ? named : workbookBidders;
    return { text: `Workbook comparison (technical scores as supplied):\n${chosen.map((b) => `${b.name}: ${b.score}% · ${b.mandatory} mandatory met · ${b.eligibility}`).join('\n')}\n\nThese are exported workbook results, not new AI scores or final committee rankings. Scores and mandatory results must be reviewed separately.`, sources: chosen.map((b) => summarySource(b.id)) };
  }
// Exclude commercial records from requirement lookup.
  const records = bidderRecords(target.name).filter((r) => workbookCategory(r.Req) !== 'Commercial Bid');
  const ids = [...q.matchAll(/\br\s*(\d+)\b/g)].map((m) => `R${Number(m[1])}`);
  const terms = q.replace(/[^\p{L}\p{N} -]/gu, ' ').split(/\s+/).filter((t) => t.length > 2 && !['the','and','for','what','why','does','show','please','about','need','with','this','that','hai','kya','mein','batao','bidder','review','draft','clarification','evidence'].includes(t));
  const aliases: [RegExp, string][] = [[/emd|earnest|deposit/, 'earnest money deposit'], [/turnover|sales|financial/, 'turnover'], [/iso|certificate|certification/, 'certificat'], [/experience|supply|3000|3,000/, 'supply'], [/type.test|testing/, 'type test'], [/gst|pan|statutory/, 'registration'], [/pbg|guarantee/, 'performance bank guarantee']];
  const expanded = [...terms, ...aliases.filter(([pattern]) => pattern.test(q)).map(([, word]) => word)];
// Rank text matches for retrieval without calculating bidder scores.
  const scored = records.map((r) => ({ r, score: ids.length ? (ids.includes(r.Req) ? 100 : 0) : expanded.reduce((n, t) => n + (clean(r.Requirement).includes(t) ? 3 : clean(r.Finding || '').includes(t) ? 1 : 0), 0) })).filter((r) => r.score > 0).sort((a, b) => b.score - a.score);
  const clarification = /clarif|draft|letter|email/.test(q);
  const missing = /missing|not found|not evaluated|unavailable|pending|not met|shortfall|issues|gaps|risk|kami|manual/.test(q);
// Use unresolved workbook rows for gap lists and unsent drafts.
  if (clarification || missing) {
    const relevant = scored.length ? scored.map((r) => r.r) : records;
    const pending = relevant.filter((r) => r['Final status'] !== 'Met');
    const items = pending.slice(0, 5);
    return { text: items.length ? clarification
      ? `Clarification draft for ${target.name} (not sent):\nPlease provide or confirm the following supporting information:\n${items.map((r) => `${r.Req}: ${r.Requirement}\nCurrent workbook status: ${r['Final status']}. ${r.Finding || 'Finding not supplied.'}`).join('\n\n')}\n\nPlease include the relevant document and page references for committee review.`
      : `${target.name} · ${pending.length} non-Met records in ${scored.length ? 'the matched requirements' : 'the unsealed requirements'}; showing ${items.length}:\n${items.map((r) => `${r.Req} · ${r['Final status']}\n${r.Requirement}\n${r.Finding || 'No finding supplied in the workbook.'}`).join('\n\n')}\n\nThese are workbook records; “Not found” does not independently establish ineligibility.`
      : `No non-Met records match this topic for ${target.name}. Try a requirement ID, EMD, turnover or type tests.`, sources: items.map(source) };
  }
// Summarize the supplied results without making a committee decision.
  if (/summary|summari|overview|score|status|mandatory|hello|\bhi\b|help/.test(q) || q === clean(target.name)) {
    const counts = new Map<string, number>();
    for (const r of bidderRecords(target.name)) counts.set(r['Final status'], (counts.get(r['Final status']) ?? 0) + 1);
    return { text: `${target.name}\nTechnical score: ${target.score}%\nWorkbook assessment: ${target.eligibility}\nMandatory met: ${target.mandatory}\n47 requirement records: ${[...counts].map(([status, count]) => `${count} ${status}`).join(' · ')}.\n\n${target.reason}\nPast-performance records and original bid PDFs are unavailable. No fresh analysis or score calculation is performed.`, sources: [summarySource(target.id)] };
  }
  if (scored.length) {
    const items = scored.slice(0, 3).map((r) => r.r);
    return { text: `${target.name} · Matching workbook records:\n${items.map((r) => `${r.Req} · ${r['Final status']}\n${r.Requirement}\n${r.Finding || 'No finding supplied; not evaluated yet.'}\nSource: ${r.File || 'Document unavailable'}${r.Page == null ? '' : `, page ${r.Page}`}`).join('\n\n')}`, sources: items.map(source) };
  }
  return { text: `This local demo cannot answer that question from the supplied workbook. Try “Summarise ${target.name}”, “Compare bidders”, “Show missing evidence”, “EMD requirements” or a requirement ID such as R3. Selected local files are not analysed.`, sources: [] };
}
