// Show demo context and the in-memory theme switch.
import { useEffect, useRef } from "react";
import { Icon } from "./UI";
import { useTheme } from "./ThemeContext";

// Expose demo context and the appearance control.
export function ProfileMenu({ role }: { role: string }) {
  const { theme, toggleTheme } = useTheme();
  const ref = useRef<HTMLDetailsElement>(null);
  // Close the profile disclosure when clicking outside it.
  useEffect(() => {
// Dismiss the menu when the pointer moves to another control.
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !ref.current?.contains(event.target)) ref.current?.removeAttribute("open");
    };
// Close the menu and return keyboard focus to its trigger.
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && ref.current?.open) {
        ref.current.removeAttribute("open");
        ref.current.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);
  return (
    <details className="profile-menu" ref={ref} onBlur={(event) => {
      if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
    }}>
      <summary className="profile-trigger" aria-label="User profile and appearance">
        <Icon name="user" /><span>Demo {role.toLowerCase()}</span><Icon name="down" size={16} />
      </summary>
      <div className="profile-popover">
        <p>UI prototype · Live public NPCL notices and documents; drafting and evaluation use sample data. Session only. The Evaluation Committee makes final eligibility, ranking and award decisions.</p>
        <p>LT cables: supplied workbook demo. Technical scores and provisional assessments retained. Final PQR eligibility is unavailable; all bidders require committee review. Attention counts exclude sealed commercial records. Scores do not decide eligibility.</p><div className="profile-menu-heading"><strong>Appearance</strong><span>Applies to the whole app</span></div>
        <button type="button" className="theme-toggle" role="switch" aria-checked={theme === "pastel"} onClick={toggleTheme} aria-describedby="theme-description">
          <span><strong>Pastel blue theme</strong><span id="theme-description">{theme === "pastel" ? "On · Soft colors and blue accents" : "Off · Classic NPCL theme"}</span></span>
          <span className="theme-switch-track" aria-hidden="true"><span /></span>
        </button>
      </div>
    </details>
  );
}
