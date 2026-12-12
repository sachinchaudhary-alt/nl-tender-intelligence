// Load and refresh public notices while the demo is signed in.
import { useCallback, useEffect, useRef, useState } from "react";
import { fetchLiveTenders, type LiveTender } from "../services/liveTenders";

// Keep public notices and request status in session memory.
export function useLiveTenders(enabled: boolean) {
  const [items, setItems] = useState<LiveTender[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState("");
  const controller = useRef<AbortController | null>(null);
// Cancel the previous request and refresh the session notice list.
  const refresh = useCallback(async () => {
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    const timeout = window.setTimeout(() => request.abort(new Error("NPCL request timed out. Please retry.")), 30000);
    setLoading(true);
    setError("");
    try {
      const result = await fetchLiveTenders(request.signal);
      if (!request.signal.aborted) { setItems(result); setUpdatedAt(new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })); }
    } catch (cause) {
      if (controller.current === request) setError(cause instanceof Error ? cause.message : "Could not reach NPCL. Check your connection and retry.");
    } finally {
      window.clearTimeout(timeout);
      if (controller.current === request) setLoading(false);
    }
  }, []);
  // Load public notices when enabled and cancel stale requests.
  useEffect(() => {
    // Synchronize the session with an external API when demo sign-in changes.
    // oxlint-disable-next-line react/set-state-in-effect
    if (enabled) void refresh();
    return () => { controller.current?.abort(); controller.current = null; };
  }, [enabled, refresh]);
  return { items, loading, error, updatedAt, refresh };
}
