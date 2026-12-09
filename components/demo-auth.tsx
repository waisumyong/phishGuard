"use client";

import { Check, Eye, EyeOff, KeyRound, LockKeyhole, Mail, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { startDemoSession } from "@/lib/demo-session";

type Mode = "login" | "register" | "reset";
const sample = { name: "Demo Analyst", email: "analyst@example.com", password: "PhishGuard demo access" };
const copy = {
  login: { title: "Welcome back", description: "Sign in to your PhishGuard workspace.", action: "Sign In" },
  register: { title: "Create your account", description: "Try the PhishGuard account setup flow.", action: "Create Account" },
  reset: { title: "Forgot password?", description: "Try requesting a password reset for the demo account.", action: "Send Reset Link" },
};

export function DemoAuth({ mode }: { mode: Mode }) {
  const [values, setValues] = useState({ name: "", email: "", password: "", confirmation: "" });
  const [remember, setRemember] = useState(false);
  const [consent, setConsent] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [complete, setComplete] = useState(false);
  const router = useRouter();

  function enterDemo(persist: boolean) {
    startDemoSession(persist);
    router.push("/overview");
  }

  function useSample() {
    setValues({ ...sample, confirmation: sample.password });
    setFeedback("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (values.email.trim().toLowerCase() !== sample.email || (mode !== "reset" && values.password !== sample.password)) {
      setFeedback("Use the sample account shown here. Select Fill Demo Details to load it.");
      return;
    }
    if (mode === "register" && (values.name.trim() !== sample.name || values.confirmation !== sample.password || !consent)) {
      setFeedback("Use the sample name, match the passwords, and confirm that you are trying the demo.");
      return;
    }
    if (mode === "login") enterDemo(remember);
    else {
      setComplete(true);
      setValues({ name: "", email: "", password: "", confirmation: "" });
    }
  }

  if (complete) {
    const reset = mode === "reset";
    return (
      <section className="panel flex w-full max-w-[450px] flex-col items-center p-6 text-center sm:p-8">
        <span className="tile size-12 bg-accent-inset text-accent-text">{reset ? <Mail size={21} aria-hidden="true" /> : <Check size={21} aria-hidden="true" />}</span>
        <h1 className="mt-4 text-2xl font-bold">{reset ? "Check your inbox" : "Demo registration complete"}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{reset ? "This demonstration shows the reset confirmation. No email was sent." : "You can now explore the workspace using the supplied demo account."}</p>
        <Link href="/login" className="button button-secondary mt-5">Return to Sign In</Link>
      </section>
    );
  }

  const fields = [
    ...(mode === "register" ? [{ key: "name", label: "Full Name", placeholder: "Demo Analyst", icon: UserRound } as const] : []),
    { key: "email", label: "Email Address", placeholder: "analyst@example.com", icon: Mail } as const,
    ...(mode !== "reset" ? [{ key: "password", label: "Password", placeholder: "Enter demo password", icon: LockKeyhole } as const] : []),
    ...(mode === "register" ? [{ key: "confirmation", label: "Confirm Password", placeholder: "Confirm demo password", icon: LockKeyhole } as const] : []),
  ];
  const { title, description, action } = copy[mode];

  return (
    <section className="panel w-full max-w-[450px] p-5 sm:p-8">
      {mode === "reset" && <span className="tile mb-3 size-11 border border-accent/25 bg-accent-inset text-accent-text"><KeyRound size={19} aria-hidden="true" /></span>}
      <span className="status-pill bg-[#273548] text-soft"><span className="size-1.5 rounded-full bg-muted" />Demo Mode</span>
      <h1 className="mt-2 text-[clamp(1.65rem,4vw,2rem)] leading-tight font-bold tracking-[-0.045em]">{title}</h1>
      <p className="mt-2 text-[13px] text-muted">{description}</p>
      <form onSubmit={submit} className="mt-5 space-y-3.5" autoComplete="off">
        {fields.map(({ key, label, placeholder, icon }) => (
          <AuthField key={key} id={key} label={label} placeholder={placeholder} Icon={icon} value={values[key]}
            onChange={(value) => { setValues({ ...values, [key]: value }); setFeedback(""); }} />
        ))}
        {mode === "register" && (
          <>
            <div className="space-y-1 rounded-lg border border-stroke bg-inset p-3 text-xs leading-relaxed text-soft">
              <p className="font-semibold">Proposed password requirements</p>
              <ul className="list-inside list-disc text-muted"><li>At least 15 characters</li><li>Passwords must match</li><li>Use the supplied passphrase in demo mode</li></ul>
            </div>
            <label className="flex items-start gap-2 text-xs"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 size-4 shrink-0 accent-accent" /> I understand this is a demo account flow.</label>
          </>
        )}
        {mode === "login" && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label className="flex items-center gap-2"><input type="checkbox" className="size-4 accent-accent" checked={remember} onChange={(event) => setRemember(event.target.checked)} /> Remember me</label>
            <Link href="/forgot-password" className="font-semibold text-accent-text hover:underline">Forgot password?</Link>
          </div>
        )}
        {feedback && <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 p-2.5 text-xs leading-relaxed text-[#ffaaaa]">{feedback}</p>}
        <button type="submit" className="button button-primary w-full">{action}</button>
        <button type="button" onClick={useSample} className="block w-full rounded px-2 py-1 text-center text-xs font-semibold text-accent-text hover:underline">Fill Demo Details</button>
      </form>
      {mode === "login" ? (
        <>
          <div className="my-4 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-stroke" />or<span className="h-px flex-1 bg-stroke" /></div>
          <button type="button" className="button button-secondary w-full" onClick={() => enterDemo(false)}>Explore Demo Workspace</button>
          <p className="mt-4 text-center text-xs text-muted">Don’t have an account? <Link href="/register" className="ml-1 font-semibold text-accent-text hover:underline">Create an account</Link></p>
        </>
      ) : (
        <Link href="/login" className="mt-4 block text-center text-xs font-semibold text-accent-text hover:underline">Back to Sign In</Link>
      )}
    </section>
  );
}

function AuthField({ id, label, placeholder, Icon, value, onChange }: {
  id: string; label: string; placeholder: string; Icon: typeof Mail; value: string; onChange: (value: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  const password = id === "password" || id === "confirmation";
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold">{label}</label>
      <div className="relative">
        <Icon size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
        <input id={id} type={password && !visible ? "password" : id === "email" ? "email" : "text"} placeholder={placeholder} value={value}
          onChange={(event) => onChange(event.target.value)} autoComplete={password ? "new-password" : "off"} maxLength={120}
          className="input-surface w-full py-2.5 pr-10 pl-9 text-[13px] placeholder:text-muted" />
        {password && (
          <button type="button" className="absolute top-1/2 right-1 grid size-8 -translate-y-1/2 place-items-center rounded text-muted hover:text-ink" aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()} onClick={() => setVisible(!visible)}>
            {visible ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
          </button>
        )}
      </div>
    </div>
  );
}
