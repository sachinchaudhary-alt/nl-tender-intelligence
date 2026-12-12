// Show illustrative count comparisons and unavailable history.
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUp02Icon, ArrowDown02Icon } from "@hugeicons/core-free-icons";
import "../styles/components/tile-comparison.css";
import type { Stage } from "./data";

// Illustrative snapshot only; no historical activity is recorded by this UI.
const previousWeekCounts = {
  "All tenders": 4,
  "Bidders Evaluated": 5,
  Qualified: 2,
  "Review Needed": 3,
  Disqualified: 0,
} as const;

// Keep illustrative history separate from current counts.
export function TileComparison({ current, label }: { current: number; label: keyof typeof previousWeekCounts | Stage }) {
  const previous = label in previousWeekCounts ? previousWeekCounts[label as keyof typeof previousWeekCounts] : undefined;
  if (previous === undefined) return <span className="kpi-comparison" aria-label={`Current ${label}: ${current}. Previous-week sample count unavailable.`}>
    <span className="kpi-comparison-change"><b>&mdash;</b></span>
    <span>Last week: <b>&mdash;</b></span>
    <span>04 Dec 2026</span>
    <span className="kpi-comparison-label">Data unavailable</span>
  </span>;
  const change = current - previous;
  return <span className="kpi-comparison" aria-label={`Sample comparison for ${label}: current ${current}; last week, 4 December 2026, ${previous}; ${change === 0 ? "no change" : `${change > 0 ? "up" : "down"} ${Math.abs(change)}`}. Illustrative snapshot, not recorded history.`}>
    <span className="kpi-comparison-change">
      {change !== 0 && <HugeiconsIcon icon={change > 0 ? ArrowUp02Icon : ArrowDown02Icon} size={30} strokeWidth={3} aria-hidden="true" />}
      <b>{change > 0 ? "+" : ""}{change}</b>
    </span>
    <span>Last week: <b>{previous}</b></span>
    <span>04 Dec 2026</span>
    <span className="kpi-comparison-label">Sample comparison</span>
  </span>;
}
