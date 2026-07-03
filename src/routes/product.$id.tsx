import { createFileRoute, Link, useNavigate, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { addToCart } from "@/lib/shop";
import { StorageImage } from "@/components/StorageImage";
import { toast } from "sonner";

export const Route = createFileRoute("/product/$id")({
  head: () => ({ meta: [{ title: "Product — Hearify" }] }),
  component: ProductPage,
});

function ProductPage() {
  const { id } = useParams({ from: "/product/$id" });
  const nav = useNavigate();
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);

  const q = useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const others = useQuery({
    queryKey: ["products-others", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").neq("id", id).order("created_at", { ascending: false }).limit(4);
      if (error) throw error;
      return data ?? [];
    },
  });

  const p = q.data;
  const imagePaths = ((p?.images as string[]) ?? []);

  function handleAdd(navigate: boolean) {
    if (!p) return;
    addToCart({ id: p.id, name: p.name, price: Number(p.price), image: imagePaths[0] }, qty);
    if (navigate) {
      nav({ to: "/cart" });
    } else {
      toast.success("Added to cart");
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/60 bg-background/70 px-6 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => history.back()} className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground">← Back</button>
            <Link to="/" className="text-2xl font-bold text-primary">Hearify</Link>
          </div>
          <Link to="/cart" className="text-sm text-primary hover:underline">Go to cart</Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-10">
        {q.isLoading && <p className="text-muted-foreground">Loading...</p>}
        {!q.isLoading && !p && <p className="text-muted-foreground">Product not found.</p>}
        {p && (
          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <div className="aspect-square w-full overflow-hidden rounded-3xl bg-muted">
                <StorageImage path={imagePaths[activeImg]} alt={p.name} className="h-full w-full object-cover" fallbackClassName="h-full w-full" />
              </div>
              {imagePaths.length > 1 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {imagePaths.map((path, i) => (
                    <button key={i} onClick={() => setActiveImg(i)} className={`h-20 w-20 overflow-hidden rounded-xl border-2 ${i === activeImg ? "border-primary" : "border-transparent"}`}>
                      <StorageImage path={path} alt="" className="h-full w-full object-cover" fallbackClassName="h-full w-full" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h1 className="text-3xl font-bold text-foreground">{p.name}</h1>
              <p className="mt-4 text-4xl font-bold text-primary">৳{p.price}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {p.stock > 0 ? <span className="text-green-600">✓ In stock ({p.stock} available)</span> : <span className="text-destructive">Out of stock</span>}
              </p>
              {p.description && (
                <div className="mt-6 rounded-2xl border border-border/60 bg-card p-5">
                  <h2 className="mb-2 font-bold">Description</h2>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/80">{p.description}</p>
                </div>
              )}

              <div className="mt-6 flex items-center gap-3">
                <span className="text-sm font-medium">Quantity</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => setQty((n) => Math.max(1, n - 1))} className="h-9 w-9 rounded-full border border-border">−</button>
                  <span className="w-8 text-center">{qty}</span>
                  <button onClick={() => setQty((n) => Math.min(p.stock || 99, n + 1))} className="h-9 w-9 rounded-full border border-border">+</button>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  disabled={p.stock <= 0}
                  onClick={() => handleAdd(false)}
                  className="flex-1 rounded-full border-2 border-primary px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-50"
                >
                  Add to Cart
                </button>
                <button
                  disabled={p.stock <= 0}
                  onClick={() => handleAdd(true)}
                  className="flex-1 rounded-full bg-[image:var(--gradient-primary)] px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] disabled:opacity-50"
                >
                  Buy Now
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/8801345354387?text=${encodeURIComponent(`Hi, I'm interested in ${p.name}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[oklch(0.72_0.16_155)] px-5 py-3 text-sm font-semibold text-white shadow-[var(--shadow-soft)]"
                >
                  💬 WhatsApp
                </a>
                <a
                  href="https://www.facebook.com/profile.php?id=61590664724632"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary/15 px-5 py-3 text-sm font-semibold text-primary hover:bg-primary/25"
                >
                  📘 Facebook
                </a>
              </div>

              <div className="mt-6 rounded-2xl border border-border/60 bg-card p-5">
                <h3 className="flex items-center gap-2 font-bold text-foreground">👑 Premium Quality Guaranteed</h3>
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                  <li>Carefully Packaged with Care</li>
                  <li>100% Authentic Products</li>
                  <li>7-day easy return policy</li>
                </ul>
              </div>

              <div className="mt-4 rounded-2xl border border-border/60 bg-card p-5">
                <h3 className="flex items-center gap-2 font-bold text-foreground">🚚 Shipping Information</h3>
                <div className="mt-2 space-y-1 text-sm">
                  <div className="flex items-center justify-between"><span className="text-muted-foreground">Inside Dhaka</span><span className="font-semibold text-primary">৳70</span></div>
                  <div className="flex items-center justify-between"><span className="text-muted-foreground">Outside Dhaka</span><span className="font-semibold text-primary">৳150</span></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {others.data && others.data.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 flex items-center gap-3 text-2xl font-bold text-foreground">
              <span className="h-[3px] w-10 rounded-full bg-primary" />
              You May Also Love
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {others.data.map((op) => {
                const opImg = ((op.images as string[]) ?? [])[0] ?? "";
                return (
                  <Link
                    key={op.id}
                    to="/product/$id"
                    params={{ id: op.id }}
                    className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-[var(--shadow-card)] transition-transform hover:-translate-y-1"
                  >
                    <StorageImage path={opImg} alt={op.name} className="aspect-square w-full object-cover" fallbackClassName="aspect-square w-full" />
                    <div className="p-4">
                      <p className="truncate text-sm font-semibold text-card-foreground">{op.name}</p>
                      <p className="mt-1 text-lg font-bold text-primary">৳{op.price}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}