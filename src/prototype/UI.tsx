// Provide shared icons, status labels, navigation and dialogs.
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  File01Icon,
  Search01Icon,
  Upload01Icon,
  ArrowRight01Icon,
  ArrowLeft01Icon,
  LockKeyIcon,
  AiMagicIcon,
  UserCircleIcon,
  Folder01Icon,
  Task01Icon,
  CheckmarkCircle02Icon,
  Edit02Icon,
  Clock01Icon,
  ArrowDown01Icon,
  RefreshIcon,
  Download01Icon,
  ViewIcon,
  Cancel01Icon,
  Delete02Icon,
  Add01Icon,
  ListViewIcon,
  GridViewIcon,
  Analytics01Icon,
  FolderOpenIcon,
} from "@hugeicons/core-free-icons";
import { Link } from "react-router-dom";
import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import "../styles/components/icon-buttons.css";
const icons: Record<string, IconSvgElement> = {
  file: File01Icon,
  search: Search01Icon,
  upload: Upload01Icon,
  right: ArrowRight01Icon,
  back: ArrowLeft01Icon,
  lock: LockKeyIcon,
  ai: AiMagicIcon,
  user: UserCircleIcon,
  folder: Folder01Icon,
  task: Task01Icon,
  check: CheckmarkCircle02Icon,
  edit: Edit02Icon,
  clock: Clock01Icon,
  down: ArrowDown01Icon,
  refresh: RefreshIcon,
  download: Download01Icon,
  view: ViewIcon,
  close: Cancel01Icon,
  remove: Delete02Icon,
  add: Add01Icon,
  list: ListViewIcon,
  grid: GridViewIcon,
  analytics: Analytics01Icon,
  open: FolderOpenIcon,
};
// Map a shared icon name to its visual symbol.
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <HugeiconsIcon
      icon={icons[name] ?? File01Icon}
      size={size}
      strokeWidth={1.7}
      aria-hidden="true"
    />
  );
}
// Render a visible result label with its matching tone.
export function Status({ children }: { children: ReactNode }) {
  const label = String(children);
  const signals: Record<string, { tone: string; icon: string }> = {
    Draft: { tone: "neutral", icon: "edit" },
    "Open for bids": { tone: "info", icon: "upload" },
    Evaluating: { tone: "review", icon: "clock" },
    Decided: { tone: "info", icon: "check" },
    Ready: { tone: "success", icon: "check" },
    Met: { tone: "success", icon: "check" },
    Pass: { tone: "success", icon: "check" },
    Qualified: { tone: "success", icon: "check" },
    Review: { tone: "review", icon: "clock" },
    "Needs review": { tone: "review", icon: "clock" },
    "Check manually": { tone: "review", icon: "user" },
    "Not evaluated yet": { tone: "neutral", icon: "clock" },
    "Review Needed": { tone: "review", icon: "clock" },
    "Partly met": { tone: "review", icon: "clock" },
    "Scanned pages need review": { tone: "review", icon: "file" },
    "2 password-protected files": { tone: "review", icon: "lock" },
    "Not met": { tone: "danger", icon: "task" },
    "Not found": { tone: "danger", icon: "search" },
    Fail: { tone: "danger", icon: "task" },
    Disqualified: { tone: "danger", icon: "task" },
    Locked: { tone: "neutral", icon: "lock" },
    "Not evaluated": { tone: "neutral", icon: "clock" },
    "Not applicable": { tone: "neutral", icon: "file" },
  };
  const signal = signals[label] ?? { tone: "neutral", icon: "file" };
  return (
    <span
      className={`status ${label.toLowerCase().replaceAll(" ", "-")}`}
      data-tone={signal.tone}
    >
      <Icon name={signal.icon} size={17} />
      {children}
    </span>
  );
}
// Apply shared navigation styling to a route link.
export function NavigationLink({ children, className = "", ...props }: ComponentProps<typeof Link>) {
  if (className === "brand") return <Link className={className} {...props}>{children}</Link>;
  return <Link className={`navigation-link ${className}`} {...props}>{children}</Link>;
}
// Provide a labeled return link.
export function Back({
  to = "/tenders",
  children = "Tenders",
}: {
  to?: string;
  children?: ReactNode;
}) {
  return (
    <Link className="back-link" to={to}>
      <Icon name="back" size={19} />
      {children}
    </Link>
  );
}
// Make wide tables keyboard-accessible and scrollable.
export function ScrollTable({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  return (
    <>
      <p className="table-hint">
        Scroll within the table for more rows; scroll sideways for all columns and actions.
      </p>
      <div
        className="table-scroll"
        tabIndex={0}
        role="region"
        aria-label={label}
      >
        {children}
      </div>
    </>
  );
}
// Align page context and optional heading actions.
export function PageTitle({
  title,
  children,
  actions,
}: {
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="page-title">
      <div>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
      {actions && <div className="actions">{actions}</div>}
    </div>
  );
}
// Show content in a native modal dialog.
export function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // Open the native dialog and close it during cleanup.
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog ref={ref} className="modal" onCancel={close} aria-label={title}>
      <div className="section-heading">
        <h2>{title}</h2>
        <button className="button icon-only" onClick={close} aria-label="Close" title="Close">
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
