// Check public-response handling with mocked requests, without network calls.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

// Load the frontend helpers directly for isolated checks.
const code = stripTypeScriptTypes(readFileSync(new URL('../src/services/liveTenders.ts', import.meta.url), 'utf8'));
const { fetchLiveTenders, fetchTenderDocument } = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
// Keep the real fetch function so cleanup can restore it.
const originalFetch = globalThis.fetch;
const sample = { srno: 1, nitno: 'NPCL/TEST', tender_desc: 'Public test notice', tender_date: '2026-11-19', valid_to: '2025-01-01', tender_status: 'ACTIVE', status: 'APPROVED', files: ['Bid & Corrigendum #1.pdf', null] };
try {
// Verify notice ordering and unchanged source dates and statuses.
  globalThis.fetch = async () => Response.json([sample, { ...sample, srno: 2, tender_date: '2026-12-01' }]);
  const rows = await fetchLiveTenders();
  assert.equal(rows[0].srno, 2);
  assert.equal(rows[1].valid_to, '2025-01-01');
  assert.equal(rows[1].tender_status, 'ACTIVE');
  assert.deepEqual(rows[1].files, ['Bid & Corrigendum #1.pdf']);
  globalThis.fetch = async () => Response.json({ data: [] });
  assert.deepEqual(await fetchLiveTenders(), []);
  globalThis.fetch = async () => Response.json({ unexpected: [] });
  await assert.rejects(fetchLiveTenders(), /format has changed/);
  globalThis.fetch = async () => new Response('', { status: 503 });
  await assert.rejects(fetchLiveTenders(), /503/);

// Check attachment decoding and safe filename encoding.
  const pdf = '%PDF-1.7\npublic document test';
  globalThis.fetch = async (url) => {
    assert.ok(url.endsWith('filename=Bid%20%26%20Corrigendum%20%231.pdf'));
    return new Response(Buffer.from(pdf).toString('base64').replace(/(.{8})/g, '$1\r\n'), { headers: { 'Content-Type': 'text/plain' } });
  };
  const decoded = await fetchTenderDocument(sample.files[0]);
  assert.equal(decoded.type, 'application/pdf');
  assert.equal(await decoded.text(), pdf);
  globalThis.fetch = async () => new Response(pdf, { headers: { 'Content-Type': 'application/pdf' } });
  assert.equal(await (await fetchTenderDocument('a.pdf')).text(), pdf);
  globalThis.fetch = async () => new Response(Buffer.from('PK\x03\x04').toString('base64'), { headers: { 'Content-Type': 'text/plain' } });
  assert.equal((await fetchTenderDocument('a.docx')).type, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
// Verify invalid files and HTTP errors are rejected.
  globalThis.fetch = async () => new Response('<html>Error</html>', { headers: { 'Content-Type': 'text/html' } });
  await assert.rejects(fetchTenderDocument('a.pdf'), /error instead/);
  globalThis.fetch = async () => new Response('not-base64!', { headers: { 'Content-Type': 'text/plain' } });
  await assert.rejects(fetchTenderDocument('a.pdf'), /invalid document/);
  globalThis.fetch = async () => new Response(Buffer.from('not a PDF').toString('base64'), { headers: { 'Content-Type': 'text/plain' } });
  await assert.rejects(fetchTenderDocument('a.pdf'), /not a valid PDF/);
  globalThis.fetch = async () => new Response('', { status: 404 });
  await assert.rejects(fetchTenderDocument('missing.pdf'), /404/);

  // Optional captured public response verifies the real API's base64 format.
  if (process.argv[2]) {
    const captured = readFileSync(process.argv[2], 'utf8');
    globalThis.fetch = async () => new Response(captured, { headers: { 'Content-Type': 'text/plain' } });
    const document = await fetchTenderDocument('live-sample.pdf');
    assert.ok(document.size > 1000);
    assert.equal(await document.slice(0, 5).text(), '%PDF-');
    console.log(`PASS: captured NPCL attachment decoded to ${document.size} PDF bytes.`);
  }
  console.log('PASS: response validation, ordering, unchanged source dates/statuses, filename encoding, base64/binary PDFs, DOCX, empty list and HTTP/invalid-document failures.');
} finally { globalThis.fetch = originalFetch; }
