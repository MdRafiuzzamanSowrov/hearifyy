import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { clearCart, getCart, getShopUser, setCart, type CartItem } from "@/lib/shop";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { StorageImage } from "@/components/StorageImage";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [{ title: "Cart — Hearify" }, { name: "description", content: "Review your cart and checkout." }],
  }),
  component: CartPage,
});

function CartPage() {
  const nav = useNavigate();
  const [items, setItems] = useState<CartItem[]>([]);
  const [form, setForm] = useState({ name: "", phone: "", address: "", note: "" });
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(false);

  useEffect(() => {
    setItems(getCart());
    const u = getShopUser();
    if (u) setForm((f) => ({ ...f, name: u.name, phone: u.phone ?? "" }));
  }, []);

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  function updateQty(id: string, qty: number) {
    if (qty <= 0) {
      const next = items.filter((i) => i.id !== id);
      setItems(next);
      setCart(next);
      return;
    }
    const next = items.map((i) => (i.id === id ? { ...i, qty } : i));
    setItems(next);
    setCart(next);
  }

  async function checkout(e: React.FormEvent) {
    e.preventDefault();
    if (!items.length) return toast.error("Cart is empty");
    if (!form.name || !form.phone || !form.address) return toast.error("Name, phone, address required");
    setBusy(true);
    const u = getShopUser();
    const { error } = await supabase.from("orders").insert({
      shop_user_id: u?.id ?? null,
      customer_name: form.name,
      phone: form.phone,
      address: form.address,
      note: form.note || null,
      items: items as unknown as never,
      total,
      status: "pending",
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    clearCart();
    setItems([]);
    setPlaced(true);
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/60 px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => history.back()} className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground">← Back</button>
            <Link to="/" className="text-2xl font-bold text-primary">Hearify</Link>
          </div>
          <Link to="/" className="text-sm text-muted-foreground hover:text-primary">Continue shopping</Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-8 px-6 py-10 md:grid-cols-[1fr,400px]">
        <div>
          <h1 className="mb-6 text-2xl font-bold">Your Cart</h1>
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
              Your cart is empty. <Link to="/" className="text-primary hover:underline">Browse products</Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 rounded-2xl border border-border/60 bg-card p-4">
                  <StorageImage path={i.image} alt={i.name} className="h-16 w-16 rounded-lg object-cover" fallbackClassName="h-16 w-16 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{i.name}</p>
                    <p className="text-sm text-primary">৳{i.price}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQty(i.id, i.qty - 1)} className="h-8 w-8 rounded-full border border-border">−</button>
                    <span className="w-6 text-center text-sm">{i.qty}</span>
                    <button onClick={() => updateQty(i.id, i.qty + 1)} className="h-8 w-8 rounded-full border border-border">+</button>
                  </div>
                  <div className="w-20 text-right font-semibold">৳{i.price * i.qty}</div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="h-fit rounded-2xl border border-border/60 bg-card p-6 shadow-[var(--shadow-card)]">
          <h2 className="mb-4 text-lg font-bold">Checkout</h2>
          <form onSubmit={checkout} className="space-y-3">
            <Input label="Full name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
            <Input label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
            <Input label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} />
            <label className="block">
              <span className="text-sm font-medium">Note (optional)</span>
              <textarea
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                rows={2}
                className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>
            <div className="rounded-xl border border-border/60 bg-background/60 p-3 text-sm">
              <p className="mb-1 flex items-center gap-2 font-semibold">🚚 Shipping Charges</p>
              <div className="flex items-center justify-between text-muted-foreground"><span>Inside Dhaka</span><span className="font-semibold text-primary">৳60</span></div>
              <div className="flex items-center justify-between text-muted-foreground"><span>Outside Dhaka</span><span className="font-semibold text-primary">৳120</span></div>
              <p className="mt-1 text-xs text-muted-foreground">Delivery fee is collected on delivery.</p>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-3">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-bold text-primary">৳{total}</span>
            </div>
            <button
              type="submit"
              disabled={busy || !items.length}
              className="w-full rounded-full bg-[image:var(--gradient-primary)] px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] disabled:opacity-50"
            >
              {busy ? "Placing..." : "Place Order"}
            </button>
          </form>
        </aside>
      </div>

      <Dialog open={placed} onOpenChange={(o) => { if (!o) nav({ to: "/" }); setPlaced(o); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Order placed successfully 🎉</DialogTitle>
            <DialogDescription>
              Thanks for your order! Our team will contact you shortly to confirm delivery. You can track its status in your Profile.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col gap-2 sm:flex-row">
            <button onClick={() => { setPlaced(false); nav({ to: "/profile" }); }} className="w-full rounded-full border border-primary/40 px-6 py-3 text-sm font-semibold text-primary hover:bg-primary/10">
              View My Orders
            </button>
            <button onClick={() => { setPlaced(false); nav({ to: "/" }); }} className="w-full rounded-full bg-[image:var(--gradient-primary)] px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)]">
              Continue Shopping
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Input({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
      />
    </label>
  );
}