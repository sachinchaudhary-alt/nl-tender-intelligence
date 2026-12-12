// Check workbook demo answers, references and sealed-price boundaries.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

// Load the fixed workbook export without changing it.
const raw = JSON.parse(readFileSync(new URL('../src/prototype/workbook-data.json', import.meta.url), 'utf8'));
const compile = (name) => stripTypeScriptTypes(readFileSync(new URL(`../src/prototype/${name}.ts`, import.meta.url), 'utf8'));
const moduleUrl = (code) => `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
// Load the TypeScript demo modules as isolated test modules.
const workbookUrl = moduleUrl(compile('workbook').replace(/import workbook from ['"]\.\/workbook-data.json['"];?/, `const workbook = ${JSON.stringify(raw)};`));
const { workbookBidders, workbookFindings } = await import(workbookUrl);
const { answerDemoQuestion } = await import(moduleUrl(compile('askAiDemo').replace("'./workbook'", JSON.stringify(workbookUrl))));

// Check bidder counts, source cells and imported technical scores.
assert.equal(raw.records.length, 282);
assert.equal(workbookBidders.length, 6);
for (const bidder of workbookBidders) {
  const records = workbookFindings(bidder.name);
  assert.equal(records.length, 47);
  assert.equal(bidder.score, Number.parseFloat(raw.ranking.find((r) => r.Bidder === bidder.name).Score));
  const summary = await answerDemoQuestion('Summarise bidder', bidder.id);
  assert.ok(summary.text.includes(bidder.name));
  assert.ok(summary.text.includes(`${bidder.score}%`));
  assert.equal(summary.sources[0].cells, `Ranking!A${bidder.sourceRow}:G${bidder.sourceRow}`);
  const emd = await answerDemoQuestion('R3', bidder.id);
  assert.equal(emd.sources[0].requirement, 'R3');
  assert.equal(emd.sources[0].bidderId, bidder.id);
}
// Check explicit bidder matching and workbook comparisons.
const laser = await answerDemoQuestion('Laser Power EMD', 'ravi-ind');
assert.ok(laser.text.includes('10,00,000'));
assert.ok(laser.sources.every((s) => s.bidderId === 'laser-power'));
const comparison = await answerDemoQuestion('Compare KEI vs V-Marc', 'ravi-ind');
assert.equal(comparison.sources.length, 2);
assert.ok(comparison.text.includes('43.1%') && comparison.text.includes('2.8%'));
// Check gap lists, unsent drafts and unsupported questions.
const missing = await answerDemoQuestion('Show missing evidence', 'ravi-ind');
assert.ok(missing.sources.length > 0 && missing.text.includes('Not evaluated yet'));
const draft = await answerDemoQuestion('Draft a clarification', 'kei');
assert.ok(draft.text.includes('(not sent)'));
assert.ok((await answerDemoQuestion('show lowest price', 'kei')).text.includes('sealed'));
assert.ok((await answerDemoQuestion('Who is eligible?', 'kei')).text.includes('not supplied'));
assert.equal((await answerDemoQuestion('weather in Delhi', 'kei')).sources.length, 0);
assert.ok((await answerDemoQuestion('weather in Delhi', 'kei')).text.includes('cannot answer'));
console.log('PASS: 282 records, six bidder summaries, source references, EMD retrieval, comparison, missing evidence, clarification, sealed prices and unsupported questions.');
