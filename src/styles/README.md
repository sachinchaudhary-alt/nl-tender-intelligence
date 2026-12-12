# Styles guide

Styles are grouped by the screen or shared UI they belong to. Component class
names remain global; this is plain CSS, without CSS Modules or a new framework.

| Folder | What belongs here |
| --- | --- |
| `base/` | Font defaults, NPCL variables, reset and basic typography |
| `layout/` | Header, scrolling, responsive fallbacks and shared compact spacing |
| `components/` | Shared controls, tables, feedback, dialogs, profile menu and Ask AI |
| `pages/tenders/` | Tender workspace, live notices and tender cards |
| `pages/drafting/` | Draft tender content and card layout |
| `pages/documents/` | Document selection and file lists |
| `pages/evaluation/` | Bidder selector, Supplier 360, categories, evidence and decisions |
| `pages/` | Sign-in, review selection and source preview screens |
| `themes/classic/` | Shared classic appearance, navigation effects and desktop scale |
| `themes/pastel/` | Pastel tokens and color overrides |

## Finding a screen's styles

- `Workspace.tsx`: `pages/sign-in.css` and `pages/tenders/workspace.css`
- `DraftTender.tsx`: `pages/drafting/`
- `Documents.tsx`: `pages/documents/base.css`
- `Evaluation.tsx`: `pages/evaluation/index.css`, `decision-editor.css` and `bidder-review.css`
- `ReviewEvaluation.tsx`: `pages/review-evaluation.css`
- `LiveTenders.tsx`: `pages/tenders/live-tenders.css`
- `EvidenceSource.tsx`: `pages/source-preview.css`
- Shared components import their matching stylesheet from `components/`.

Some older screen defaults still come from `src/index.css`. That file is now
only an ordered import list, making those defaults easy to locate.

## Load order matters

The existing cascade is intentionally preserved:

1. `src/index.css` loads Tailwind, foundation, shared defaults and screen defaults.
2. `App.tsx` brings in the existing component and page stylesheet imports.
3. `main.tsx` then loads the classic theme, pastel theme, scrolling, density and
   drafting layout, in that order.

The `index.css` files inside Evaluation, themes and density are ordered import
lists. Keep their order when editing: later rules may refine earlier ones.
The profile menu is shared by both themes, but its import stays at the start of
the pastel entry to preserve its original position in the cascade.

## Making changes

Use two-space indentation and put each CSS declaration on its own line. Keep
blank lines between rules, and expand media queries and keyframes into blocks.

Edit the owning page/component file for its normal appearance. Shared spacing
refinements live in `layout/density/`; theme refinements live in `themes/`.
Pastel changes must affect colors only, preserving the classic geometry.

Keep responsive rules with the feature they affect. Cross-screen responsive
defaults remain in `layout/responsive.css`. Preserve reduced-motion rules and
the desktop scale when changing interactions or layout.

Avoid adding another large global stylesheet or appending unrelated screen
rules to an existing file. No selectors or declarations were changed during
this reorganization.
