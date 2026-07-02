import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { setShopUser } from "@/lib/shop";
import { ADMIN_EMAIL, ensureConfiguredAdmin, seedAdminAccount } from "@/lib/admin.functions";
import { shopLogin } from "@/lib/shop-auth.functions";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [{ title: "Login — Hearify" }, { name: "description", content: "Login to your Hearify customer account." }],
  }),
  component: LoginPage,
});

function LoginPage() {
  const nav = useNavigate();
  const seedAdmin = useServerFn(seedAdminAccount);
  const ensureAdmin = useServerFn(ensureConfiguredAdmin);
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error("Email & password are required");
      return;
    }
    setBusy(true);
    try {
      if (form.email.trim().toLowerCase() === ADMIN_EMAIL) {
        await seedAdmin({ data: undefined as never });
        const { error } = await supabase.auth.signInWithPassword({
          email: form.email.trim(),
          password: form.password,
        });
        if (error) throw error;
        await ensureAdmin({ data: undefined as never });
        setShopUser(null);
        toast.success("Admin logged in");
        nav({ to: "/" });
        return;
      }

      const data = await shopLogin({ data: { email: form.email, password: form.password } });
      setShopUser({ id: data.id, name: data.name, email: data.email, phone: data.phone, avatar_url: data.avatar_url });
      toast.success(`Welcome back, ${data.name.split(" ")[0]}!`);
      nav({ to: "/" });
    } catch (err: any) {
      toast.error(err?.message || "Login failed");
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
        <h1 className="mt-6 text-2xl font-bold">Welcome back</h1>
        <p className="mt-1 text-sm text-muted-foreground">Login to track orders & checkout faster.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-foreground">Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none ring-primary/30 focus:ring-2"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-foreground">Password</span>
            <div className="relative mt-1">
              <input
                type={showPw ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 pr-11 text-sm outline-none ring-primary/30 focus:ring-2"
              />
              <button type="button" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-primary">
                {showPw ? "🙈" : "👁️"}
              </button>
            </div>
          </label>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[image:var(--gradient-primary)] px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition-transform hover:scale-[1.02] disabled:opacity-50"
          >
            {busy ? "Logging in..." : "Login"}
          </button>
        </form>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          New here? <Link to="/signup" className="text-primary hover:underline">Create an account</Link>
        </p>
      </div>
    </div>
  );
}