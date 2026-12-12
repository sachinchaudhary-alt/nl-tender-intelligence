// Explain actions on hover, focus and touch hold.
import { useEffect } from "react";
import "../styles/components/button-help.css";

const selector = 'button, a[href], summary, [role="button"], input[type="file"], input[type="radio"]';

/** Shared action help, kept outside working panels so it never changes their geometry. */
function describe(el: HTMLElement): { label: string; text: string } {
  const label = (el.getAttribute("aria-label") || el.getAttribute("title") || (el instanceof HTMLInputElement ? el.value : "") || el.innerText || el.textContent || "Action").replace(/\s+/g, " ").trim();
  const name = label.toLowerCase();
  let text = el.dataset.help || "";
  if (!text) {
    if (el.matches('input[type="file"]')) text = "Choose local files for this demo. Only file details stay in session memory; files are not uploaded or analysed.";
    else if (el.matches('input[type="radio"]')) text = "Select this manual requirement result. Enter a reason and use Save to record it for this session; the committee retains final authority.";
    else if (el.classList.contains("tender-kpi")) {
      const stage = el.querySelector(".kpi-heading")?.textContent || label;
      text = /all tenders/i.test(label) ? "Show the live NPCL tender register and its public documents." : `Show session tenders in the ${stage} stage. These are sample workflow stages, not live bidding confirmation.`;
    }
    else if (el.classList.contains("category-choice")) text = /commercial bid/i.test(label) ? "Show the sealed commercial-bid state. Price contents remain locked and cannot be opened." : "Show this category's workbook requirements, evidence references and review states for the selected bidder.";
    else if (el.classList.contains("bidder-name") || /view compliance|supplier 360/.test(name)) text = "Open this bidder's Supplier 360, technical score and requirement evidence. Scores do not determine final eligibility.";
    else if (el.closest(".draft-steps")) text = "Open this drafting step to review the brief, sample clauses, requirements or demo approval. Nothing is published.";
    else if (el.classList.contains("theme-toggle")) text = "Switch between pastel and classic colours. Layout stays the same; the choice lasts for this session.";
    else if (/user profile/.test(name)) text = "Open your demo profile, appearance switch and information about sample data and committee authority.";
    else if (/sign out/.test(name)) text = "Return to the demo sign-in screen. Current workspace data stays in this session.";
    else if (/forgot password/.test(name)) text = "Open demo credential recovery. No password is changed and no recovery email is sent.";
    else if (/recover|show demo credentials/.test(name)) text = "Show the public demo credentials after checking the sample username. No email is sent or password changed.";
    else if (/change username/.test(name)) text = "Return to the username step so you can edit the demo username.";
    else if (/back to sign in/.test(name)) text = "Return to the demo sign-in form.";
    else if (/^sign in/.test(name)) text = "Enter the demo workspace using the public admin / admin credentials. This is not real authentication.";
    else if (/^continue/.test(name) && el.classList.contains("signin-submit")) text = "Check the sample username and move to the demo password step.";
    else if (/create tender/.test(name)) text = "Start a session-only tender draft with sample reference clauses. No real AI generation or publishing occurs.";
    else if (/review evaluation|edit document selection/.test(name)) text = "Open manual tender and bidder file selection for a demo review. Selected files are not uploaded or analysed.";
    else if (/open demo evaluation/.test(name)) text = "Open the fixed LT-cables workbook evaluation with this live tender's context. Findings are sample data, not derived from its attachments.";
    else if (/sample evaluation|prepared sample|workbook example|lt cables example/.test(name)) text = "Open the prepared LT-cables workbook findings. These findings are unrelated to locally selected files.";
    else if (/evaluate|open evaluation/.test(name)) text = "Open the evaluation view for this tender. Local files have no generated findings; prepared sample results remain separate.";
    else if (/back to bidders/.test(name)) text = "Return to the bidder compliance table for the current tender.";
    else if (/back to documents/.test(name)) text = "Return to this live tender's original public attachments.";
    else if (/documents|bids/.test(name) && el.matches("a")) text = "Open this tender's document register and available attachments. Commercial price bids remain sealed in the demo.";
    else if (/refresh|retry|loading tenders/.test(name)) text = "Request the public NPCL tender register again. Results stay in session memory; source dates and statuses are preserved.";
    else if (/sample workspace/.test(name)) text = "Switch to the session's sample tender register and demo workflows.";
    else if (/live npcl tenders|live tenders/.test(name)) text = "Open the public NPCL tender register with search, refresh and original attachments.";
    else if (/card view|tenders as cards/.test(name)) text = "Show the same filtered tenders as cards. Your view choice stays in this session.";
    else if (/table view|tenders as table/.test(name)) text = "Show the same filtered tenders in a table. Your view choice stays in this session.";
    else if (/download/.test(name) || el.hasAttribute("download")) text = "Download the original public NPCL attachment to your device.";
    else if (/view.*\.pdf|view pdf/.test(name)) text = "Fetch and preview the original public PDF from NPCL.";
    else if (/source|evidence|sample source/.test(name) && (el.tagName === "A" || el.classList.contains("source-link") || /^view source/.test(name))) text = "Open the available source reference or sample excerpt. Original documents that are unavailable are explicitly identified.";
    else if (/requirement examples|view requirements/.test(name)) text = "Show the requirements supplied in the LT-cables workbook sample with their source references.";
    else if (/remove bidder/.test(name)) text = "Remove this bidder group and its selected file details from the demo review in this session.";
    else if (/^remove/.test(name)) text = "Remove this selected file's details from the session. The original file on your device is unchanged.";
    else if (/add.*bidder/.test(name)) text = "Add a named bidder group so you can select its submission files for this demo.";
    else if (/details for/.test(name)) text = "Show the selected file's name and demo preview availability. Its contents have not been read.";
    else if (/clear chat/.test(name)) text = "Clear this session's demo conversation and return focus to the question field.";
    else if (/ask ai|evaluation copilot/.test(name)) text = "Open or close the workbook-based demo assistant. Answers use fixed sample data; no real AI or commercial prices are accessed. Drag the launcher or use arrow keys to move it.";
    else if (/^send$/.test(name)) text = "Show a local demo answer using the workbook sample. Arbitrary files and commercial prices are not analysed.";
    else if (/summarise bidder|compare bidders|show missing evidence|draft a clarification/.test(name)) text = "Ask this prepared question using the selected bidder and workbook sample. The response is a local demo answer with evidence references.";
    else if (/clear filters|reset filters|show all bidders/.test(name)) text = "Clear the current search and filters to show the available records again.";
    else if (/clear search/.test(name)) text = "Remove the search text and show records matching the remaining filters.";
    else if (/send for demo approval/.test(name)) text = "Check required draft choices and mark the draft as submitted for demo approval in this session.";
    else if (/record demo approval/.test(name)) text = "Record Admin demo approval and update the sample tender stage. No tender is published.";
    else if (/^save/.test(name)) text = "Save the selected manual result and required reason in session memory. The Evaluation Committee retains final authority.";
    else if (/crore/.test(name)) text = "Use this sample turnover value in the draft and its requirement list.";
    else if (/guarantee/.test(name)) text = "Resolve the sample bank-guarantee contradiction using this value and carry it into the requirement list.";
    else if (/show a delivery clause|explain the contradiction/.test(name)) text = "Show a prepared explanation from the sample tender references. No draft is changed and no AI request is made.";
    else if (/all requirements|needs review|missing evidence|verified/.test(name) && el.closest(".requirement-filters")) text = "Filter this category's sample requirements by the selected evidence state. This does not change results or eligibility.";
    else if (/^previous|^next/.test(name)) text = el.closest(".step-actions") ? "Move to the previous drafting step; existing session choices are retained." : "Show the adjacent page of matching bidder records.";
    else if (/^continue/.test(name)) text = "Validate the required choices and move to the next demo drafting step.";
    else if (/^close/.test(name)) text = "Close this panel or preview and return to the current workspace.";
    else if (el.classList.contains("back-link") || /back to tenders|tender register|^tenders$/.test(name)) text = "Return to the tender register to browse tenders and their documents.";
    else if (el.tagName === "SUMMARY") text = el.parentElement?.hasAttribute("open") ? "Collapse these details while keeping the current selection and session data." : "Expand these details to review the available information and source context.";
    else if (el.tagName === "A") text = /noidapower\.com/.test(el.getAttribute("href") || "") ? "Open the public NPCL source website in a new browser tab." : "Open the linked tender or workspace page.";
    else text = "Open this option's details in the current demo workspace.";
  }
  if (el.matches('a[target="_blank"]') && !/new.*tab/.test(text)) text += " Opens in a new tab.";
  if (el.matches(":disabled, [aria-disabled='true']")) text += " Currently unavailable; complete the required inputs or wait for the current action to finish.";
  return { label: label.slice(0, 180), text };
}

// Manage help popups without changing normal button clicks.
export function ButtonHelp() {
  // Register help events and remove listeners during cleanup.
  useEffect(() => {
    const popup = document.createElement("div");
    popup.id = "action-help-popup";
    popup.className = "action-help-popup";
    popup.setAttribute("role", "tooltip");
    popup.setAttribute("popover", "manual");
    const heading = document.createElement("strong");
    const copy = document.createElement("span");
    popup.append(heading, copy);
    document.body.append(popup);
    let active: HTMLElement | null = null;
    let oldTitle: string | null = null;
    let timer = 0;
    let touchTimer = 0;
    let held: HTMLElement | null = null;
    let touchStart: { x: number; y: number } | null = null;
// Find the nearest action that supports help.
    const find = (target: EventTarget | null) => target instanceof Element ? target.closest<HTMLElement>(selector) : null;
// Remove the popup and its accessibility reference.
    const hide = () => {
      window.clearTimeout(timer);
      if (active) {
        const ids = (active.getAttribute("aria-describedby") || "").split(/\s+/).filter((id) => id && id !== popup.id);
        if (ids.length) active.setAttribute("aria-describedby", ids.join(" ")); else active.removeAttribute("aria-describedby");
        if (oldTitle !== null) active.setAttribute("title", oldTitle);
      }
      active = null;
      popup.hidePopover();
    };
// Position help near the action and link its description.
    const show = (el: HTMLElement) => {
      hide();
      if (!el.isConnected) return;
      active = el;
      const help = describe(el);
      heading.textContent = help.label;
      copy.textContent = help.text;
      oldTitle = el.getAttribute("title");
      el.removeAttribute("title");
      el.setAttribute("aria-describedby", [el.getAttribute("aria-describedby"), popup.id].filter(Boolean).join(" "));
      popup.showPopover();
      const rect = el.getBoundingClientRect();
      const box = popup.getBoundingClientRect();
      popup.style.left = `${Math.max(8, Math.min(rect.left + rect.width / 2 - box.width / 2, window.innerWidth - box.width - 8))}px`;
      const below = rect.bottom + 8;
      popup.style.top = `${Math.max(8, Math.min(below + box.height > window.innerHeight - 8 ? rect.top - box.height - 8 : below, window.innerHeight - box.height - 8))}px`;
    };
// Show hover help for pointer users.
    const over = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (popup.contains(e.target as Node)) { window.clearTimeout(timer); return; }
      const el = find(e.target);
      if (el && el !== active) { window.clearTimeout(timer); timer = window.setTimeout(() => show(el), 300); }
    };
// Hide help after leaving the action and popup.
    const out = (e: PointerEvent) => {
      if (e.relatedTarget instanceof Node && (active?.contains(e.relatedTarget) || popup.contains(e.relatedTarget))) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(hide, 120);
    };
// Show the same help for keyboard focus.
    const focus = (e: FocusEvent) => { const el = find(e.target); if (el) show(el); };
// Cancel a pending long-press gesture.
    const cancelTouch = () => { window.clearTimeout(touchTimer); touchStart = null; };
// Start touch-hold help without executing the action.
    const down = (e: PointerEvent) => {
      hide(); held = null;
      if (e.pointerType !== "touch") return;
      const el = find(e.target);
      if (!el) return;
      touchStart = { x: e.clientX, y: e.clientY };
      touchTimer = window.setTimeout(() => { held = el; show(el); }, 600);
    };
// Cancel touch help when the user starts scrolling.
    const move = (e: PointerEvent) => { if (touchStart && Math.hypot(e.clientX - touchStart.x, e.clientY - touchStart.y) > 10) { cancelTouch(); held = null; hide(); } };
// Suppress the click produced by a completed touch hold.
    const click = (e: MouseEvent) => {
      if (held && find(e.target) === held) { e.preventDefault(); e.stopPropagation(); held = null; return; }
      hide();
    };
// Allow Escape to dismiss action help.
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") hide(); };
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);
    document.addEventListener("focusin", focus);
    document.addEventListener("focusout", hide);
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("pointermove", move, true);
    document.addEventListener("pointerup", cancelTouch, true);
    document.addEventListener("pointercancel", cancelTouch, true);
    document.addEventListener("click", click, true);
    document.addEventListener("keydown", key);
// Hide help when its anchor moves during scrolling.
    const scroll = (e: Event) => { if (!popup.contains(e.target as Node)) hide(); };
// Avoid the browser menu after showing touch-hold help.
    const contextMenu = (e: MouseEvent) => { if (held && find(e.target) === held) e.preventDefault(); };
    document.addEventListener("contextmenu", contextMenu);
    document.addEventListener("scroll", scroll, true);
    window.addEventListener("resize", hide);
    return () => {
      hide(); cancelTouch(); popup.remove();
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("focusout", hide);
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("pointermove", move, true);
      document.removeEventListener("pointerup", cancelTouch, true);
      document.removeEventListener("pointercancel", cancelTouch, true);
      document.removeEventListener("click", click, true);
      document.removeEventListener("keydown", key);
      document.removeEventListener("contextmenu", contextMenu);
      document.removeEventListener("scroll", scroll, true);
      window.removeEventListener("resize", hide);
    };
  }, []);
  return null;
}
