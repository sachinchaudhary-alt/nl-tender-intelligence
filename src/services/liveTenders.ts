// Read public NPCL notices and attachments without storing them.
// Use the authorized public NPCL tender API address.
export const NPCL_TENDER_API = "https://webapps.noidapower.com:9191/webp/npcl/Tender";

// Keep the public API notice fields in their source shape.
export interface LiveTender {
  srno: number;
  nitno: string;
  tender_desc: string;
  tender_date: string;
  valid_to: string;
  tender_status: string;
  status: string;
  files: string[];
}

// Validate public notice data and sort it by source date.
export async function fetchLiveTenders(signal?: AbortSignal): Promise<LiveTender[]> {
  const response = await fetch(`${NPCL_TENDER_API}/tender-data`, { signal, credentials: "omit", headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`NPCL returned HTTP ${response.status}. Please retry.`);
// Accept a plain response list or its data wrapper.
  const body: unknown = await response.json();
  const rows = Array.isArray(body) ? body : body && typeof body === "object" && "data" in body ? body.data : null;
  if (!Array.isArray(rows) || !rows.every((row) => row && typeof row === "object" && Number.isFinite(row.srno) && typeof row.nitno === "string" && typeof row.tender_desc === "string")) {
    throw new Error("The NPCL tender response format has changed. Please use the source website.");
  }
  return rows.map((row) => ({ ...row, tender_date: String(row.tender_date ?? ""), valid_to: String(row.valid_to ?? ""), tender_status: String(row.tender_status ?? ""), status: String(row.status ?? ""), files: Array.isArray(row.files) ? row.files.filter((f: unknown): f is string => typeof f === "string") : [] }))
    .sort((a, b) => b.tender_date.localeCompare(a.tender_date) || b.srno - a.srno);
}

// Choose a download MIME type from the file extension.
const mimeTypes: Record<string, string> = {
  pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  zip: "application/zip", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", txt: "text/plain", csv: "text/csv",
};

// Read an attachment and validate its returned file data.
export async function fetchTenderDocument(filename: string, signal?: AbortSignal): Promise<Blob> {
  const response = await fetch(`${NPCL_TENDER_API}/tender-docs?filename=${encodeURIComponent(filename)}`, { signal, credentials: "omit" });
  if (!response.ok) throw new Error(`Document unavailable (HTTP ${response.status}). Please retry.`);
  const mime = mimeTypes[filename.split(".").pop()?.toLowerCase() ?? ""] ?? "application/octet-stream";
  let blob: Blob;
// Decode text attachments as base64; keep binary files as blobs.
  if (response.headers.get("content-type")?.includes("text/plain")) {
    const text = (await response.text()).trim().replace(/^data:[^,]*base64,/, "").replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/");
    let binary: string;
    try { binary = atob(text); } catch { throw new Error("NPCL returned an invalid document. Please retry or use the source website."); }
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    blob = new Blob([bytes], { type: mime });
  } else {
    const received = await response.blob();
    if (/html|json/.test(received.type)) throw new Error("NPCL returned an error instead of a document. Please retry.");
    blob = new Blob([received], { type: mime });
  }
// Reject empty files and invalid PDF headers before previewing.
  if (!blob.size) throw new Error("The document is empty. Please use the source website.");
  if (mime === "application/pdf" && !(await blob.slice(0, 5).text()).startsWith("%PDF-")) throw new Error("The document is not a valid PDF. Please use the source website.");
  return blob;
}
