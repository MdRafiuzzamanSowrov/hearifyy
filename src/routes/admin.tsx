import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { StorageImage, StorageVideo } from "@/components/StorageImage";
import { ADMIN_EMAIL, claimFirstAdmin, ensureConfiguredAdmin, seedAdminAccount } from "@/lib/admin.functions";
import { toast } from "sonner";
import type { Session } from "@supabase/supabase-js";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Hearify" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const seed = useServerFn(seedAdminAccount);

  useEffect(() => {
    // Ensure the hardcoded admin account exists. Idempotent.
    seed({ data: undefined as never }).catch(() => {});
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, [seed]);

  if (!ready) return <div className="grid min-h-screen place-items-center text-muted-foreground">Loading...</div>;
  if (!session) return <AdminLogin />;
  return <AdminDashboard session={session} />;
}

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    let { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error && email.trim().toLowerCase() === "rafiuzzamansourov@gmail.com") {
      // Self-heal: ensure the hardcoded admin account exists, then retry once.
      try {
        const { seedAdminAccount } = await import("@/lib/admin.functions");
        await (seedAdminAccount as any)({ data: undefined });
        const retry = await supabase.auth.signInWithPassword({ email, password });
        error = retry.error;
      } catch (e) { /* ignore — error toast below */ }
    }
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Signed in");
  }

  return (
    <div className="grid min-h-screen place-items-center bg-section-soft px-4">
      <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-card p-8 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-primary">Hearify</Link>
          <button onClick={() => history.back()} className="text-xs text-muted-foreground hover:text-primary">← Back</button>
        </div>
        <h1 className="mt-6 text-xl font-bold">Admin Login</h1>
        <p className="mt-1 text-xs text-muted-foreground">Restricted area — admin access only.</p>
        <form onSubmit={submit} className="mt-4 space-y-3">
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" />
          <button disabled={busy} className="w-full rounded-full bg-[image:var(--gradient-primary)] px-6 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            {busy ? "..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

function AdminDashboard({ session }: { session: Session }) {
  const [tab, setTab] = useState<"products" | "reels" | "orders" | "customers">("products");
  const claim = useServerFn(claimFirstAdmin);
  const ensureAdmin = useServerFn(ensureConfiguredAdmin);

  const roleQ = useQuery({
    queryKey: ["my-role", session.user.id],
    queryFn: async () => {
      if (session.user.email?.trim().toLowerCase() === ADMIN_EMAIL) {
        await ensureAdmin({ data: undefined as never }).catch(() => {});
      }
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", session.user.id);
      return data ?? [];
    },
  });

  const isAdmin = session.user.email?.trim().toLowerCase() === ADMIN_EMAIL || (roleQ.data ?? []).some((r) => r.role === "admin");

  async function logout() {
    await supabase.auth.signOut();
  }

  if (roleQ.isLoading) return <div className="grid min-h-screen place-items-center text-muted-foreground">Loading...</div>;

  if (!isAdmin) {
    return (
      <div className="grid min-h-screen place-items-center bg-section-soft px-4">
        <div className="max-w-md rounded-3xl border border-border/60 bg-card p-8 text-center shadow-[var(--shadow-card)]">
          <h1 className="text-xl font-bold">Not an admin</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Signed in as <b>{session.user.email}</b>. If no admin exists yet, click below to claim the role.
          </p>
          <button
            onClick={async () => {
              try {
                await claim({ data: undefined as never });
                toast.success("You are now admin!");
                roleQ.refetch();
              } catch (e: any) {
                toast.error(e.message ?? "Failed");
              }
            }}
            className="mt-4 w-full rounded-full bg-[image:var(--gradient-primary)] px-5 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            Claim admin role
          </button>
          <button onClick={logout} className="mt-2 w-full rounded-full border border-border px-5 py-2 text-sm">Log out</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/60 bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-baseline gap-2">
            <Link to="/" className="text-2xl font-bold text-primary">Hearify</Link>
            <span className="text-sm text-muted-foreground">• Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" className="text-sm text-primary hover:underline">View Shop</Link>
            <button onClick={logout} className="text-sm text-muted-foreground hover:text-foreground">Logout</button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 px-6">
          {(["products", "reels", "orders", "customers"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`relative px-4 py-3 text-sm font-medium capitalize ${tab === t ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              {t}
              {tab === t && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded bg-primary" />}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {tab === "products" && <ProductsTab />}
        {tab === "reels" && <ReelsTab />}
        {tab === "orders" && <OrdersTab />}
        {tab === "customers" && <CustomersTab />}
      </main>
    </div>
  );
}

/* ---------------- Products ---------------- */
function ProductsTab() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const [form, setForm] = useState({ name: "", price: "", stock: "", description: "", category: "" });
  const [busy, setBusy] = useState(false);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name) return toast.error("Name required");
    setBusy(true);
    const { error } = await supabase.from("products").insert({
      name: form.name,
      price: Number(form.price) || 0,
      stock: Number(form.stock) || 0,
      description: form.description || null,
      category: form.category || null,
      images: [],
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    setForm({ name: "", price: "", stock: "", description: "", category: "" });

    toast.success("Product added");
    qc.invalidateQueries({ queryKey: ["admin-products"] });
  }

  async function del(id: string) {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin-products"] });
  }

  async function uploadImage(productId: string, file: File, currentImages: string[]) {
    const path = `products/${productId}/${Date.now()}-${file.name}`;
    const { error: upErr } = await supabase.storage.from("shop-media").upload(path, file);
    if (upErr) return toast.error(upErr.message);
    const { error } = await supabase.from("products").update({ images: [...currentImages, path] }).eq("id", productId);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin-products"] });
  }

  async function removeImage(productId: string, currentImages: string[], idx: number) {
    const path = currentImages[idx];
    await supabase.storage.from("shop-media").remove([path]);
    const next = currentImages.filter((_, i) => i !== idx);
    await supabase.from("products").update({ images: next }).eq("id", productId);
    qc.invalidateQueries({ queryKey: ["admin-products"] });
  }

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-lg font-bold">Add New Product</h2>
        <form onSubmit={add} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
          <input placeholder="Price (৳)" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={inputCls} />
          <input placeholder="Stock" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className={inputCls} />
          <input placeholder="Category (e.g. Wireless, Earbuds)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls} />

          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${inputCls} sm:col-span-2`} rows={2} />
          <button disabled={busy} className="rounded-full bg-[image:var(--gradient-primary)] px-6 py-2.5 text-sm font-semibold text-primary-foreground sm:col-span-2 disabled:opacity-50">
            {busy ? "Adding..." : "Add Product"}
          </button>
        </form>
      </Card>

      {(q.data ?? []).map((p) => {
        const imgs = (p.images as string[]) ?? [];
        return (
          <Card key={p.id}>
            <ProductEditor product={p} onDelete={() => del(p.id)} />
            <div className="mt-4">
              <p className="text-xs font-medium text-muted-foreground">Images ({imgs.length}/6)</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {imgs.map((path, i) => (
                  <div key={i} className="relative">
                    <StorageImage path={path} alt="" className="h-20 w-20 rounded-lg object-cover" fallbackClassName="h-20 w-20 rounded-lg" />
                    <button onClick={() => removeImage(p.id, imgs, i)} className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-destructive text-xs text-destructive-foreground">×</button>
                  </div>
                ))}
                {imgs.length < 6 && (
                  <label className="grid h-20 w-20 cursor-pointer place-items-center rounded-lg border-2 border-dashed border-primary/40 text-2xl text-primary hover:bg-primary/5">
                    +
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadImage(p.id, e.target.files[0], imgs)} />
                  </label>
                )}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function ProductEditor({ product, onDelete }: { product: any; onDelete: () => void }) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: product.name,
    price: String(product.price),
    stock: String(product.stock),
    description: product.description ?? "",
    category: product.category ?? "",
  });
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!form.name) return toast.error("Name required");
    setBusy(true);
    const { error } = await supabase.from("products").update({
      name: form.name,
      price: Number(form.price) || 0,
      stock: Number(form.stock) || 0,
      description: form.description || null,
      category: form.category || null,

    }).eq("id", product.id);
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Product updated");
    setEditing(false);
    qc.invalidateQueries({ queryKey: ["admin-products"] });
  }

  if (!editing) {
    return (
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-bold">{product.name}</h3>
          <p className="text-sm font-semibold text-primary">৳{product.price} · Stock: {product.stock}{product.category ? ` · ${product.category}` : ""}</p>
          {product.description && <p className="mt-1 text-xs text-muted-foreground">{product.description}</p>}
        </div>
        <div className="flex flex-col items-end gap-1">
          <button onClick={() => setEditing(true)} className="text-sm text-primary hover:underline">Edit</button>
          <button onClick={onDelete} className="text-sm text-destructive hover:underline">Delete</button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" className={inputCls} />
      <input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Price" type="number" className={inputCls} />
      <input value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="Stock" type="number" className={inputCls} />
      <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Category" className={inputCls} />

      <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" rows={2} className={`${inputCls} sm:col-span-2`} />
      <div className="flex gap-2 sm:col-span-2">
        <button onClick={save} disabled={busy} className="rounded-full bg-[image:var(--gradient-primary)] px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
          {busy ? "Saving..." : "Save changes"}
        </button>
        <button onClick={() => setEditing(false)} className="rounded-full border border-border px-5 py-2 text-sm">Cancel</button>
      </div>
    </div>
  );
}

/* ---------------- Reels ---------------- */
function ReelsTab() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin-reels"],
    queryFn: async () => {
      const { data, error } = await supabase.from("reels").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);

  async function add(file: File) {
    setBusy(true);
    const path = `reels/${Date.now()}-${file.name}`;
    const { error: upErr } = await supabase.storage.from("shop-media").upload(path, file);
    if (upErr) { setBusy(false); return toast.error(upErr.message); }
    const media_type = file.type.startsWith("video") ? "video" : "image";
    const { error } = await supabase.from("reels").insert({ title: title || null, media_url: path, media_type });
    setBusy(false);
    if (error) return toast.error(error.message);
    setTitle("");
    toast.success("Reel added");
    qc.invalidateQueries({ queryKey: ["admin-reels"] });
  }

  async function del(id: string, path: string) {
    if (!confirm("Delete this reel?")) return;
    await supabase.storage.from("shop-media").remove([path]);
    await supabase.from("reels").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-reels"] });
  }

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-lg font-bold">Add Reel</h2>
        <div className="mt-4 space-y-3">
          <input placeholder="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
          <label className="block">
            <span className="text-sm font-medium">Upload image or video</span>
            <input type="file" accept="image/*,video/*" disabled={busy} onChange={(e) => e.target.files?.[0] && add(e.target.files[0])} className="mt-1 block w-full text-sm" />
          </label>
          {busy && <p className="text-xs text-muted-foreground">Uploading...</p>}
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(q.data ?? []).map((r) => (
          <Card key={r.id} className="p-3">
            <div className="aspect-[9/14] overflow-hidden rounded-lg bg-muted">
              {r.media_type === "video" ? (
                <StorageVideo path={r.media_url} controls className="h-full w-full object-cover" />
              ) : (
                <StorageImage path={r.media_url} alt="" className="h-full w-full object-cover" fallbackClassName="h-full w-full" />
              )}
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm font-medium">{r.title || "Untitled"}</span>
              <button onClick={() => del(r.id, r.media_url)} className="text-xs text-destructive hover:underline">Delete</button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Orders ---------------- */
function OrdersTab() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const [openId, setOpenId] = useState<string | null>(null);

  async function updateStatus(id: string, status: string) {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin-orders"] });
  }
  async function del(id: string) {
    if (!confirm("Delete this order?")) return;
    await supabase.from("orders").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-orders"] });
  }

  return (
    <div className="space-y-3">
      {(q.data ?? []).length === 0 && <p className="text-muted-foreground">No orders yet.</p>}
      {(q.data ?? []).map((o) => {
        const items = (o.items as Array<{ id: string; name: string; price: number; qty: number; image?: string }>) ?? [];
        const isOpen = openId === o.id;
        return (
          <Card key={o.id} className="p-0">
            <button onClick={() => setOpenId(isOpen ? null : o.id)} className="flex w-full items-center justify-between p-5 text-left">
              <div>
                <p className="font-bold">{o.customer_name} <span className="text-primary">· ৳{o.total}</span></p>
                <p className="text-xs text-muted-foreground">📞 {o.phone} · {new Date(o.created_at).toLocaleString()}</p>
              </div>
              <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-900">{o.status}</span>
            </button>
            {isOpen && (
              <div className="border-t border-border px-5 py-4">
                <div className="grid gap-2 text-sm sm:grid-cols-2">
                  <p><b>Name:</b> {o.customer_name}</p>
                  <p><b>Phone:</b> <a href={`tel:${o.phone}`} className="text-primary underline">{o.phone}</a></p>
                  <p className="sm:col-span-2"><b>Address:</b> {o.address}</p>
                  {o.note && <p className="sm:col-span-2"><b>Note:</b> {o.note}</p>}
                </div>
                <p className="mt-4 font-bold">Items</p>
                <ul className="mt-2 space-y-2">
                  {items.map((it, i) => (
                    <li key={i} className="flex items-center gap-3 rounded-lg border border-border p-2">
                      {it.image && <StorageImage path={it.image} alt={it.name} className="h-12 w-12 rounded object-cover" fallbackClassName="h-12 w-12 rounded" />}
                      <div className="flex-1">
                        <p className="text-sm font-medium">{it.name}</p>
                        <p className="text-xs text-muted-foreground">৳{it.price} × {it.qty}</p>
                      </div>
                      <p className="font-semibold">৳{it.price * it.qty}</p>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <a href={`https://wa.me/${o.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="rounded-full bg-green-500 px-4 py-2 text-sm font-semibold text-white">WhatsApp</a>
                  <a href={`tel:${o.phone}`} className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Call</a>
                  <select value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm">
                    <option value="pending">pending</option>
                    <option value="confirmed">confirmed</option>
                    <option value="shipped">shipped</option>
                    <option value="delivered">delivered</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                  <button onClick={() => del(o.id)} className="ml-auto text-sm text-destructive hover:underline">Delete</button>
                </div>
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}

/* ---------------- Customers ---------------- */
function CustomersTab() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin-customers"],
    queryFn: async () => {
      const { data, error } = await supabase.from("shop_users").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const [reveal, setReveal] = useState<Record<string, boolean>>({});

  async function del(id: string) {
    if (!confirm("Delete this customer?")) return;
    const { error } = await supabase.from("shop_users").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin-customers"] });
  }

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-yellow-300 bg-yellow-50 p-3 text-xs text-yellow-900">
        ⚠️ Passwords are stored in plain text per your request. Anyone with admin access (or a DB leak) can read them.
      </div>
      {(q.data ?? []).length === 0 && <p className="text-muted-foreground">No customers yet.</p>}
      {(q.data ?? []).map((c) => (
        <Card key={c.id}>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="font-bold">{c.name}</p>
              <p className="text-sm text-muted-foreground">{c.email} {c.phone && `· ${c.phone}`}</p>
              <p className="mt-2 text-sm">
                <b>Password:</b>{" "}
                <span className="rounded bg-muted px-2 py-0.5 font-mono">
                  {reveal[c.id] ? c.password : "••••••••"}
                </span>
                <button onClick={() => setReveal((r) => ({ ...r, [c.id]: !r[c.id] }))} className="ml-2 text-xs text-primary hover:underline">
                  {reveal[c.id] ? "Hide" : "Show"}
                </button>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Joined: {new Date(c.created_at).toLocaleString()}</p>
            </div>
            <button onClick={() => del(c.id)} className="text-sm text-destructive hover:underline">Delete</button>
          </div>
        </Card>
      ))}
    </div>
  );
}

/* ---------------- helpers ---------------- */
const inputCls = "w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30";
function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-border/60 bg-card p-5 shadow-[var(--shadow-card)] ${className}`}>{children}</div>;
}