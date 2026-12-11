# Tender bidder table and compliance detail - implementation brief

Status: IMPLEMENTED on 11 December 2026 after the user confirmed management approval.
Prepared: 11 December 2026.
Management companion: `output/pdf/NPCL-Bidder-Review-Proposal.pdf`.

## User intent

Allow an evaluator to browse a tender with potentially 1,000 bidders through a table,
then open one bidder to understand requirement compliance through readable tiles.
The PDF contains proposed screen designs, not screenshots of implemented features.
The user requested this saved brief so implementation can resume later.

## Proposed flow

Tender -> bidders table -> selected bidder compliance -> requirement evidence -> source.

1. Default tender evaluation to the compliance matrix; remove the company tile carousel.
2. Keep tender name/reference and sample-data context visible. Provide bidder search,
   status and requirement-gap filters, sorting and pagination (25/50/100 rows).
3. Show bidder name, supplied technical compliance, PQR review status, mandatory
   gaps/review counts and View compliance. Retain past-performance information where
   available; explicitly label unavailable data. Never show missing counts as zero.
4. Bidder name and the labeled action open that bidder's Supplier 360 detail.
5. Preserve search, filters, sort, page, scroll position and tender on return.
6. Show selected bidder, original supplied score, provisional assessment and a short
   needs-attention summary derived only from visible fixture records.
7. Add requirement tiles comparing tender requirement with submitted response, plus
   explicit outcome, mandatory indicator where supplied, and evidence action.
8. Prioritize recorded gaps/review items while keeping strengths accessible. Possible
   tile topics include turnover, after-sales support, warranty and similar work only
   when supported by supplied data. Otherwise display Evidence unavailable.
9. Retain all eleven existing document categories and category evidence navigation;
   tiles are a summary layer, not replacement categories or a new scoring system.
10. Tile click opens the matching requirement(s), retaining tender and bidder.
    Evidence retains original final-status wording, clause, workbook cell reference,
    file/page reference and original-document-unavailable states.

## Data integrity and scope

- Use the existing LT-cables workbook fixture: six bidders, 47 requirements each.
- Do not generate 1,000 fictitious bidders as if they were supplied records.
- The PDF's numerical examples are fictional design illustrations and must NOT be
  copied into application fixtures or presented as workbook findings.
- Preserve imported scores, provisional eligibility wording and final record statuses.
- Final PQR eligibility and actual committee outcomes were not supplied.
- Keep technical compliance separate from eligibility and category coverage counts.
- Strengths do not offset a mandatory gap automatically; committee makes final decisions.
- Do not infer missing turnover thresholds, warranty terms, service history or evidence.
- Keep commercial bids sealed; summaries/counts/filters must not reveal price contents.
- Frontend only, local fixtures and session memory. No backend, database, persistence,
  OCR, extraction, scoring engine, AI/API calls or arbitrary-file evaluation.
- Keep the existing workbook-grounded Ask AI demo and its limitations.

## Current implementation anchors (verified 11 December 2026)

- `src/prototype/Evaluation.tsx`: defaults to Supplier 360; BidderSelector renders the
  company carousel; an existing Compliance matrix and CategoryReview can be reused.
- `src/prototype/workbook.ts`: workbookBidders, workbookFindings, workbookCategory;
  categories are UI groupings; all workbook bidders currently require PQR review.
- `src/prototype/workbook-data.json`: imported records; preserve source values.
- `src/prototype/evaluation.css`: page-specific styles.
- `src/prototype/ThemeContext.tsx` and shared theme CSS: inspect before styling.
- Existing local-submission ReviewResults and unavailable-tender paths must remain honest.

## Design and verification requirements

Preserve the existing NPCL visual language, both themes, color-only theme switching,
desktop layout zoom, reading font sizes and 44px rendered controls. Keep headings and
table controls static with sticky column headers and a scrollable record panel.
Provide responsive wrapping and horizontal table scrolling; detail tiles stack on narrow
screens. Use text labels with semantic colors and clear keyboard focus. Keep source
previews, reviewer decisions and in-memory activity intact.

After implementation: run build/lint and inspect table -> bidder -> evidence -> back
in a browser; check search/filter/sort/pagination, empty states, page correction after
filtering, focus, both themes, narrow/short viewports, zoom and sealed commercial bids.
If using a large synthetic dataset to verify pagination, keep it isolated to verification
and never mix it into the six-bidder workbook demo.

## Management decision requested

Approve the proposed navigation and table/detail design direction. Discuss preferred
table columns and priority compliance topics. Approval covers a future frontend UI
change only; real AI integration and production-scale backend work remain separate.

## Resume instruction

The user approved implementation on 11 December 2026. The table-first flow now uses
`BidderReview.tsx`, `bidderReviewData.ts` and `bidder-review.css` with Evaluation.tsx.
The existing six-bidder fixture is unchanged; warranty remains unavailable. Table
search, status/gap filters, sort and page size stay in the evaluation route; table
scroll and selected-row focus are restored on return during the evaluation session.
Evidence cards select the matching category and expand the selected requirement.
Source preview is accessible without opening the evaluator decision form.

For subsequent changes, read current AGENTS.md and reconcile any new management
feedback. The PDF remains the original proposal with illustrative values, not a
record of actual workbook evaluation results.

## Verification completed on 11 December 2026

- Build passed. Lint passed with three existing warnings outside the changed files.
- Playwright checked localhost:5173 at 1440x900, 390x844 and 1280x600 after the
  built-in browser helper could not start. No app console errors or framework overlay.
- Confirmed table default, six supplied bidders, score sorting, name search, empty
  eligibility filters, supplier selection, four topic cards, R16 drill-down and source
  preview, return-state/focus, sealed commercial view and equal geometry in both themes.
- An isolated browser-only 1,000-row fixture verified 25/100 pagination, next page,
  page reset after search, and return page/scroll. No synthetic records were saved.
- Existing Ask AI checks passed for all 282 workbook records and source boundaries.
- Compared approved PDF screen concepts against rendered table and detail screens:
  retained table-first navigation, NPCL palette, labeled actions, four topic cards and
  evidence drill-down. Intentional content differences: actual six-bidder workbook
  data replaces fictional examples; existing supplier sidebar and eleven-category
  reviewer remain; long original findings stay readable and warranty is unavailable.
- Exact 200% browser-zoom behavior and other browser engines were not separately tested.
