import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { setShopUser } from "@/lib/shop";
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
  const [busy, setBusy] = useState(false);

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
    setBusy(true);
    try {
      const data = await shopSignup({ data: { name: form.name, email: form.email, phone: form.phone, password: form.password } });
      setShopUser({ id: data.id, name: data.name, email: data.email, phone: data.phone, avatar_url: data.avatar_url });
      toast.success("Account created");
      nav({ to: "/" });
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
        <p className="mt-1 text-sm text-muted-foreground">Faster checkout & order tracking.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field label="Full name *" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
          <Field label="Email *" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
          <Field label="Phone *" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
          <Field label="Password * (min 6 chars)" type="password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[image:var(--gradient-primary)] px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition-transform hover:scale-[1.02] disabled:opacity-50"
          >
            {busy ? "Creating..." : "Sign Up"}
          </button>
        </form>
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