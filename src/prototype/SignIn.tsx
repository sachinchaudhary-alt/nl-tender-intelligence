// Keep sign-in independent of evaluation and workbook modules.
import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { usePrototype } from "./StateContext";
import { Icon } from "./UI";
import { BrandingFooter } from "./BrandingFooter";
import "../styles/pages/sign-in.css";

// Validate the public demo credentials in memory.
export function SignIn() {
  const s = usePrototype();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState<"username" | "password" | "recovery" | "recovered">("username");
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const fieldRef = useRef<HTMLInputElement>(null);
  const recoveryHeadingRef = useRef<HTMLHeadingElement>(null);
  // Focus the current demo sign-in or recovery step.
  useLayoutEffect(() => {
    if (step === "recovered") recoveryHeadingRef.current?.focus({ preventScroll: true });
    else fieldRef.current?.focus({ preventScroll: true });
  }, [step]);
  // Validate the current demo sign-in or recovery step.
  const enter = (e: FormEvent) => {
    e.preventDefault();
    if (step === "recovery") {
      if (username.trim() !== "admin") {
        setError("Use the sample username admin for this recovery demonstration.");
        return;
      }
      setError("");
      setStep("recovered");
      return;
    }
    if (step === "username") {
      if (username.trim() !== "admin") {
        setError("Enter admin to continue with the demo.");
        return;
      }
      setError("");
      setDirection("forward");
      setStep("password");
      return;
    }
    if (password !== "admin") {
      setError("Incorrect demo password. Use admin to sign in.");
      return;
    }
    setPassword("");
    s.setSignedIn(true);
    navigate("/tenders");
  };
  if (s.signedIn) return <Navigate to="/tenders" replace />;
  return (
    <div className="signin-page">
      <header className="signin-header">
        <span className="brand">
          <img
            className="npcl-logo"
            src="/npcl-logo.png"
            alt="NPCL — Noida Power Company Limited"
            width={2640}
            height={956}
          />
          <span>Tender Intelligence</span>
        </span>
        <span className="signin-prototype">UI prototype · Sample data</span>
      </header>
      <main className="signin-layout">
          <svg className="signin-wave" viewBox="0 0 680 260" preserveAspectRatio="none" fill="none" aria-hidden="true">
            {Array.from({ length: 18 }, (_, i) => (
              <path key={i}
                d={`M-30 ${130 + i * 2} C90 ${20 + i * 5},100 ${245 - i * 3},210 ${145 - i * 3} S300 ${5 + i * 4},365 ${110 + i * 3} S445 ${260 - i * 4},510 ${130 - i * 2} S610 ${70 + i * 3},710 ${135 + i}`}
                stroke={i % 3 === 0 ? "#027cc5" : "#4fbde3"} strokeWidth="1.5" opacity={0.35 + i * 0.025} />
            ))}
          </svg>
        <section className="signin-intro" aria-labelledby="signin-intro-heading">
          <div className="signin-mascot-stage">
            <img className="signin-mascot" src="/npcl-welcome-mascot.webp" alt="NPCL worker welcoming you with a namaste" width="1024" height="1536" />
          </div>
          <div className="signin-intro-copy">
            <h2 id="signin-intro-heading">Tender work, made simpler.</h2>
            <p>Prepare tenders, review documents and evaluate bidder evidence in one workspace.</p>
          </div>
        </section>
        <section className="signin-form" aria-labelledby="signin-form-heading">
          <div className="signin-form-content">
          <h1 id="signin-form-heading" ref={recoveryHeadingRef} tabIndex={step === "recovered" ? -1 : undefined}>{step === "recovery" ? "Forgot password?" : step === "recovered" ? "Demo access recovered" : "Log in to continue"}</h1>
          <p id="signin-step-description" aria-live="polite">{step === "recovery" ? "Enter the demo username to recover your sample sign-in details." : step === "recovered" ? "Your sample credentials are ready. Return to sign in." : step === "username" ? "Start with your username." : "Enter your demo password."}</p>
          {step === "recovered" ? <div className="signin-recovery-result">
            <div className="signin-credentials"><p>Demo username: <strong>admin</strong></p><p>Demo password: <strong>admin</strong></p></div>
            <p role="status">Demo only. No password was changed and no recovery email was sent.</p>
            <button className="button primary full signin-submit" onClick={() => { setPassword(""); setDirection("back"); setStep("password"); }}>Back to sign in</button>
          </div> : <>
          <form onSubmit={enter}>
            <div className="signin-step-window">
            <div key={step} className={`signin-step signin-step-${direction}`}>
            {step !== "password" ? <div className="signin-field">
              <label htmlFor="demo-username">Username</label>
              <input ref={fieldRef} id="demo-username" name="demo-username" autoComplete="off"
                autoCapitalize="none" spellCheck={false} required value={username}
                placeholder="Enter your username"
                aria-invalid={Boolean(error)} aria-describedby="signin-credentials signin-error"
                onChange={(e) => { setUsername(e.target.value); setError(""); }} />
            </div> : <>
            <div className="signin-selected-user">
              <span><Icon name="user" size={19} />{username.trim()}</span>
              <button type="button" className="text-button" onClick={() => {
                setError(""); setPassword(""); setDirection("back"); setStep("username");
              }}>Change username</button>
            </div>
            <div className="signin-field">
              <label htmlFor="demo-password">Demo password</label>
              <input ref={fieldRef} id="demo-password" name="demo-password" type="password"
                autoComplete="off" required value={password}
                placeholder="Enter your password"
                aria-invalid={Boolean(error)} aria-describedby="signin-credentials signin-error"
                onChange={(e) => { setPassword(e.target.value); setError(""); }} />
            </div>
            </>}
            </div>
            </div>
            <p id="signin-credentials" className="signin-credentials">{step === "password" ? "Demo password: " : "Demo username: "}<strong>admin</strong></p>
            <p id="signin-error" className="signin-error" role="alert">{error}</p>
            <button className="button primary full signin-submit" type="submit">
              {step === "recovery" ? "Recover demo access" : step === "username" ? "Continue" : "Sign in"}
            </button>
          </form>
          <div className="signin-help">
            {step === "recovery" ? <button type="button" className="text-button" onClick={() => { setError(""); setDirection("back"); setStep("username"); }}>Back to sign in</button> : <button type="button" className="text-button" onClick={() => { setError(""); setPassword(""); setDirection("forward"); setStep("recovery"); }}>Forgot password?</button>}
          </div>
          </>}
          <div className="signin-demo-note" id="signin-demo-note">
            <p>Demo access only. Use the sample credentials above.</p>
          </div>
          </div>
        </section>
      </main>
      <BrandingFooter signIn />
    </div>
  );
}
