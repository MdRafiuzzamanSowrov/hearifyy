import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { shopSignup } from "@/lib/shop-auth.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [{ title: "Sign Up — Hearify" }, { name: "description", content: "Create your Hearify customer account." }],
  }),
  component: SignupPage,
});

function SignupPage() {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<"details" | "otp">("details");
  const [otpSent, setOtpSent] = useState("");
  const [otpInput, setOtpInput] = useState("");

  function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone || !form.password) {
      toast.error("Name, email, phone & password are all required");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (!/^\+?\d[\d\s-]{5,}$/.test(form.phone.trim())) {
      toast.error("Enter a valid phone number");
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setOtpSent(code);
    setStep("otp");
    toast.success(`Demo OTP sent to ${form.phone}: ${code}`, { duration: 15000 });
  }

  async function verifyAndSignup(e: React.FormEvent) {
    e.preventDefault();
    if (otpInput.trim() !== otpSent) {
      toast.error("Invalid OTP code");
      return;
    }
    setBusy(true);
    try {
      await shopSignup({ data: { name: form.name, email: form.email, phone: form.phone, password: form.password } });
      toast.success("Registration complete! Please login.");
      nav({ to: "/login" });
    } catch (err: any) {
      toast.error(err?.message || "Sign up failed");
    } finally {
      setBusy(false);
    }
  }

  function resendOtp() {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setOtpSent(code);
    toast.success(`New demo OTP: ${code}`, { duration: 15000 });
  }

  return (
    <div className="min-h-screen bg-section-soft px-4 py-16">
      <div className="mx-auto max-w-md rounded-3xl border border-border/60 bg-card p-8 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-primary">Hearify</Link>
          <button onClick={() => history.back()} className="text-xs text-muted-foreground hover:text-primary">← Back</button>
        </div>

        {step === "details" ? (
          <>
            <h1 className="mt-6 text-2xl font-bold">Create your account</h1>
            <p className="mt-1 text-sm text-muted-foreground">We'll send an OTP to your phone to verify.</p>
            <form onSubmit={sendOtp} className="mt-6 space-y-4">
              <Field label="Full name *" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
              <Field label="Email *" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
              <Field label="Phone * (e.g. +8801XXXXXXXXX)" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
              <PasswordField label="Password * (min 6 chars)" value={form.password} onChange={(v) => setForm({ ...form, password: v })} show={showPw} onToggle={() => setShowPw((s) => !s)} />
              <button
                type="submit"
                className="w-full rounded-full bg-[image:var(--gradient-primary)] px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition-transform hover:scale-[1.02]"
              >
                Send OTP
              </button>
            </form>
          </>
        ) : (
          <>
            <h1 className="mt-6 text-2xl font-bold">Verify your phone</h1>
            <p className="mt-1 text-sm text-muted-foreground">Enter the 6-digit code sent to {form.phone}.</p>
            <div className="mt-3 rounded-lg border border-yellow-300 bg-yellow-50 p-3 text-xs text-yellow-900">
              ⚠️ Demo mode: real SMS delivery needs a paid provider (like Twilio). The OTP is shown in the toast above for testing.
            </div>
            <form onSubmit={verifyAndSignup} className="mt-6 space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-foreground">6-digit OTP *</span>
                <input
                  inputMode="numeric"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                  className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-2.5 text-center text-lg tracking-[0.5em] outline-none ring-primary/30 focus:ring-2"
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-full bg-[image:var(--gradient-primary)] px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] disabled:opacity-50"
              >
                {busy ? "Verifying..." : "Verify & Create Account"}
              </button>
              <div className="flex items-center justify-between text-xs">
                <button type="button" onClick={() => setStep("details")} className="text-muted-foreground hover:text-primary">← Edit details</button>
                <button type="button" onClick={resendOtp} className="text-primary hover:underline">Resend OTP</button>
              </div>
            </form>
          </>
        )}

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Already have an account? <Link to="/login" className="text-primary hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none ring-primary/30 focus:ring-2"
      />
    </label>
  );
}

function PasswordField({ label, value, onChange, show, onToggle }: { label: string; value: string; onChange: (v: string) => void; show: boolean; onToggle: () => void }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <div className="relative mt-1">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-input bg-background px-4 py-2.5 pr-11 text-sm outline-none ring-primary/30 focus:ring-2"
        />
        <button type="button" onClick={onToggle} aria-label={show ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-primary">
          {show ? "🙈" : "👁️"}
        </button>
      </div>
    </label>
  );
}