import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { shopSignup } from "@/lib/shop-auth.functions";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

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
  const [openSuccess, setOpenSuccess] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone || !form.password) {
      toast.error("Name, email, phone & password are all required");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      toast.error("Enter a valid email address");
      return;
    }
    setBusy(true);
    try {
      await shopSignup({ data: { name: form.name, email: form.email, phone: form.phone, password: form.password } });
      setOpenSuccess(true);
    } catch (err: any) {
      toast.error(err?.message || "Sign up failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-section-soft px-4 py-16">
      <div className="mx-auto max-w-md rounded-3xl border border-border/60 bg-card p-8 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-primary">Hearify</Link>
          <button onClick={() => history.back()} className="text-xs text-muted-foreground hover:text-primary">← Back</button>
        </div>

        <h1 className="mt-6 text-2xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-muted-foreground">A verification link will be sent to your email after registration.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field label="Full name *" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
          <Field label="Email *" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
          <Field label="Phone * (e.g. +8801XXXXXXXXX)" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
          <PasswordField label="Password * (min 6 chars)" value={form.password} onChange={(v) => setForm({ ...form, password: v })} show={showPw} onToggle={() => setShowPw((s) => !s)} />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[image:var(--gradient-primary)] px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition-transform hover:scale-[1.02] disabled:opacity-50"
          >
            {busy ? "Creating..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Already have an account? <Link to="/login" className="text-primary hover:underline">Login</Link>
        </p>
      </div>

      <Dialog open={openSuccess} onOpenChange={(o) => { if (!o) nav({ to: "/login" }); setOpenSuccess(o); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registration complete 🎉</DialogTitle>
            <DialogDescription>
              Please verify your email address. A verification link has been sent to <span className="font-semibold text-foreground">{form.email}</span>. After verifying, you can log in.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              onClick={() => { setOpenSuccess(false); nav({ to: "/login" }); }}
              className="w-full rounded-full bg-[image:var(--gradient-primary)] px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)]"
            >
              Continue to Login
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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