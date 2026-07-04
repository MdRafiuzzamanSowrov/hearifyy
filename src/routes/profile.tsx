import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getShopUser, setShopUser, type ShopUser } from "@/lib/shop";
import { getMyOrders, updateShopAvatar, updateShopProfile } from "@/lib/profile.functions";
import { toast } from "sonner";
import { StorageImage } from "@/components/StorageImage";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "My Profile — Hearify" }, { name: "robots", content: "noindex" }] }),
  component: ProfilePage,
});

const STATUS_STEPS = ["pending", "confirmed", "shipped", "delivered"] as const;

function ProfilePage() {
  const nav = useNavigate();
  const qc = useQueryClient();
  const [user, setUser] = useState<ShopUser | null>(null);
  const [ready, setReady] = useState(false);
  const updateProfile = useServerFn(updateShopProfile);
  const updateAvatar = useServerFn(updateShopAvatar);
  const fetchOrders = useServerFn(getMyOrders);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const u = getShopUser();
    if (!u) {
      nav({ to: "/login" });
      return;
    }
    setUser(u);
    setReady(true);
  }, [nav]);

  const ordersQ = useQuery({
    queryKey: ["my-orders", user?.id],
    queryFn: () => fetchOrders({ data: { userId: user!.id } }),
    enabled: !!user,
  });

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  useEffect(() => {
    if (user) setForm({ name: user.name, email: user.email, phone: user.phone });
  }, [user]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (!form.name || !form.email || !form.phone) return toast.error("Name, email & phone required");
    try {
      const row = await updateProfile({ data: { userId: user.id, ...form } });
      const next: ShopUser = { id: row.id, name: row.name, email: row.email, phone: row.phone, avatar_url: row.avatar_url };
      setShopUser(next);
      setUser(next);
      setEditing(false);
      toast.success("Profile updated");
    } catch (err: any) { toast.error(err?.message ?? "Update failed"); }
  }

  async function onPickAvatar(file: File) {
    if (!user) return;
    if (file.size > 600_000) return toast.error("Image too large (max 600KB)");
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const row = await updateAvatar({ data: { userId: user.id, dataUrl: String(reader.result) } });
        const next: ShopUser = { id: row.id, name: row.name, email: row.email, phone: row.phone, avatar_url: row.avatar_url };
        setShopUser(next);
        setUser(next);
        toast.success("Photo updated");
      } catch (err: any) { toast.error(err?.message ?? "Upload failed"); }
    };
    reader.readAsDataURL(file);
  }

  function logout() {
    setShopUser(null);
    qc.clear();
    nav({ to: "/" });
  }

  if (!ready || !user) return <div className="grid min-h-screen place-items-center text-muted-foreground">Loading...</div>;

  const initials = user.name.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="min-h-screen bg-section-soft">
      <header className="border-b border-border/60 bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <button onClick={() => history.back()} className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent">← Back</button>
            <Link to="/" className="text-2xl font-bold text-primary">Hearify</Link>
          </div>
          <button onClick={logout} className="text-sm text-muted-foreground hover:text-foreground">Logout</button>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-6 px-6 py-8 md:grid-cols-[320px,1fr]">
        {/* Profile card */}
        <aside className="h-fit rounded-2xl border border-border/60 bg-card p-6 shadow-[var(--shadow-card)]">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt={user.name} className="h-28 w-28 rounded-full object-cover ring-4 ring-primary/20" />
              ) : (
                <div className="grid h-28 w-28 place-items-center rounded-full bg-[image:var(--gradient-primary)] text-3xl font-bold text-primary-foreground">{initials || "?"}</div>
              )}
              <button
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1 -right-1 grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground shadow-md hover:scale-105"
                aria-label="Change photo"
              >📷</button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && onPickAvatar(e.target.files[0])} />
            </div>
            <h2 className="mt-4 text-lg font-bold">{user.name}</h2>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <p className="text-sm text-muted-foreground">📞 {user.phone}</p>
          </div>

          {!editing ? (
            <button onClick={() => setEditing(true)} className="mt-6 w-full rounded-full border border-primary/40 px-5 py-2 text-sm font-semibold text-primary hover:bg-primary/5">
              Edit Profile
            </button>
          ) : (
            <form onSubmit={saveProfile} className="mt-6 space-y-3">
              <Field label="Full name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
              <Field label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
              <Field label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
              <div className="flex gap-2">
                <button type="button" onClick={() => setEditing(false)} className="flex-1 rounded-full border border-border px-4 py-2 text-sm">Cancel</button>
                <button className="flex-1 rounded-full bg-[image:var(--gradient-primary)] px-4 py-2 text-sm font-semibold text-primary-foreground">Save</button>
              </div>
            </form>
          )}
        </aside>

        {/* Orders */}
        <section>
          <div className="mb-4 flex items-baseline justify-between">
            <h1 className="text-2xl font-bold">My Orders</h1>
            <span className="text-sm text-muted-foreground">{ordersQ.data?.length ?? 0} total</span>
          </div>

          {ordersQ.isLoading && <p className="text-muted-foreground">Loading orders...</p>}
          {ordersQ.data && ordersQ.data.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">
              No orders yet. <Link to="/" className="text-primary hover:underline">Start shopping</Link>
            </div>
          )}

          <div className="space-y-4">
            {(ordersQ.data ?? []).map((o: any) => {
              const items = (o.items as Array<{ name: string; qty: number; price: number; image?: string }>) ?? [];
              const stepIdx = STATUS_STEPS.indexOf(o.status as any);
              const cancelled = o.status === "cancelled";
              return (
                <article key={o.id} className="rounded-2xl border border-border/60 bg-card p-5 shadow-[var(--shadow-card)]">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Order #{o.id.slice(0, 8)}</p>
                      <p className="font-bold text-primary">৳{o.total}</p>
                      <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${cancelled ? "bg-red-100 text-red-800" : o.status === "delivered" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-900"}`}>{o.status}</span>
                  </div>

                  {/* Delivery tracker */}
                  {!cancelled && (
                    <div className="mt-5">
                      <div className="flex items-center">
                        {STATUS_STEPS.map((s, i) => {
                          const done = i <= stepIdx;
                          return (
                            <div key={s} className="flex flex-1 items-center last:flex-none">
                              <div className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{i + 1}</div>
                              {i < STATUS_STEPS.length - 1 && (
                                <div className={`mx-1 h-1 flex-1 rounded ${i < stepIdx ? "bg-primary" : "bg-muted"}`} />
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <div className="mt-1 flex justify-between text-[10px] uppercase tracking-wide text-muted-foreground">
                        {STATUS_STEPS.map((s) => <span key={s}>{s}</span>)}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 space-y-2 border-t border-border pt-3">
                    {items.map((it, i) => (
                      <div key={i} className="flex items-center gap-3 text-sm">
                        {it.image && <StorageImage path={it.image} alt={it.name} className="h-10 w-10 rounded object-cover" fallbackClassName="h-10 w-10 rounded" />}
                        <span className="flex-1">{it.name} <span className="text-muted-foreground">× {it.qty}</span></span>
                        <span className="font-semibold">৳{it.price * it.qty}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">📍 {o.address}</p>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30" />
    </label>
  );
}