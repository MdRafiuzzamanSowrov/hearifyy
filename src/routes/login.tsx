import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { setShopUser } from "@/lib/shop";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [{ title: "Login — Hearify" }, { name: "description", content: "Login to your Hearify customer account." }],
  }),
  component: LoginPage,
});

function LoginPage() {
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error("Email & password are required");
      return;
    }
    setBusy(true);
    const { data, error } = await supabase
      .from("shop_users")
      .select("id, name, email, phone, password")
      .eq("email", form.email)
      .maybeSingle();
    setBusy(false);
    if (error) return toast.error(error.message);
    if (!data || data.password !== form.password) return toast.error("Invalid email or password");
    setShopUser({ id: data.id, name: data.name, email: data.email, phone: data.phone });
    toast.success(`Welcome back, ${data.name.split(" ")[0]}!`);
    nav({ to: "/" });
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
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none ring-primary/30 focus:ring-2"
            />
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