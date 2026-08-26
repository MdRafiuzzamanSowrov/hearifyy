import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import heroImg from "@/assets/hero-headphones.jpg";
import heroSlide2 from "@/assets/hero-slide-2.jpg";
import heroSlide3 from "@/assets/hero-slide-3.jpg";
import heroSlide4 from "@/assets/hero-slide-4.jpg";
import heroSlide5 from "@/assets/hero-slide-5.jpg";
import { supabase } from "@/integrations/supabase/client";
import { ADMIN_EMAIL, ensureConfiguredAdmin } from "@/lib/admin.functions";
import { addToCart, getCart, getShopUser, setShopUser, type ShopUser } from "@/lib/shop";
import { StorageImage, StorageVideo } from "@/components/StorageImage";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import type { CarouselApi } from "@/components/ui/carousel";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Hearify — Premium Headphones for Every Beat" },
      { name: "description", content: "Discover premium wireless headphones, noise-canceling earbuds, and gaming headsets. Free delivery across the country." },
      { property: "og:title", content: "Hearify" },
      { property: "og:description", content: "Premium headphones and audio gear for every moment." },
    ],
  }),
  component: Index,
});

function Index() {
  const nav = useNavigate();
  const [user, setUser] = useState<ShopUser | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const ensureAdmin = useServerFn(ensureConfiguredAdmin);
  const heroSlides = [heroImg, heroSlide2, heroSlide3, heroSlide4, heroSlide5];
  const [slideIdx, setSlideIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSlideIdx((i) => (i + 1) % heroSlides.length), 3500);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    setUser(getShopUser());
    setCartCount(getCart().reduce((s, i) => s + i.qty, 0));
    const onUser = () => setUser(getShopUser());
    const onCart = () => setCartCount(getCart().reduce((s, i) => s + i.qty, 0));
    window.addEventListener("user:update", onUser);
    window.addEventListener("cart:update", onCart);

    const checkAdmin = async () => {
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) { setIsAdmin(false); return; }
      if (sess.session.user.email?.trim().toLowerCase() === ADMIN_EMAIL) {
        setIsAdmin(true);
        ensureAdmin({ data: undefined as never }).catch(() => {});
        return;
      }
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", sess.session.user.id).eq("role", "admin").maybeSingle();
      setIsAdmin(!!data);
    };
    checkAdmin();
    const { data: sub } = supabase.auth.onAuthStateChange(() => checkAdmin());
    return () => {
      window.removeEventListener("user:update", onUser);
      window.removeEventListener("cart:update", onCart);
      sub.subscription.unsubscribe();
    };
  }, [ensureAdmin]);

  const products = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const reels = useQuery({
    queryKey: ["reels"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reels")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(6);
      if (error) throw error;
      return data;
    },
  });

  const allProducts = products.data ?? [];

  const categories = useMemo(() => {
    const map = new Map<string, { name: string; count: number; image: string }>();
    for (const p of allProducts) {
      const name = ((p as any).category ?? "").trim();
      if (!name) continue;
      const img = ((p.images as string[]) ?? [])[0] ?? "";
      const found = map.get(name.toLowerCase());
      if (found) {
        found.count += 1;
        if (!found.image) found.image = img;
      } else {
        map.set(name.toLowerCase(), { name, count: 1, image: img });
      }
    }
    return [...map.values()];
  }, [allProducts]);

  const [stripRowA, stripRowB] = useMemo(() => {
    const shuffle = (arr: typeof allProducts) => {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    return [shuffle(allProducts), shuffle(allProducts)];
  }, [allProducts]);


  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-2xl font-bold text-primary">
            Hearify
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#collection" className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary">
              Collection
            </a>
            <a href="#reels" className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary">
              Reels
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              to="/cart"
              className="relative rounded-full border border-primary/40 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/10"
            >
              Cart{cartCount > 0 && <span className="ml-1 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">{cartCount}</span>}
            </Link>
            {user || isAdmin ? (
              <>
                {user && (
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 rounded-full border border-primary/40 px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary/10"
                  >
                    {user.avatar_url ? (
                      <img src={user.avatar_url} alt="" className="h-7 w-7 rounded-full object-cover" />
                    ) : (
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-[image:var(--gradient-primary)] text-xs font-bold text-primary-foreground">
                        {user.name.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase()}
                      </span>
                    )}
                    <span className="hidden sm:inline">{user.name.split(" ")[0]}</span>
                  </Link>
                )}
                {isAdmin && (
                  <Link to="/admin" className="rounded-full border border-primary/40 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/10">
                    Admin Panel
                  </Link>
                )}
                <button
                  onClick={async () => {
                    setShopUser(null);
                    await supabase.auth.signOut();
                    setIsAdmin(false);
                    toast.success("Logged out");
                  }}
                  className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-accent"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full border border-primary/40 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/10"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="rounded-full bg-[image:var(--gradient-primary)] px-5 py-2 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition-transform hover:scale-105"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section
        className="relative overflow-hidden"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
          <div>
            <h1 className="text-5xl font-bold leading-tight text-foreground md:text-6xl">
              Sound That
              <br />
              <span className="bg-[image:var(--gradient-primary)] bg-clip-text text-transparent">
                Moves You
              </span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
              From deep bass to crystal-clear highs — explore our curated collection of premium headphones and earbuds. Perfect for music, gaming, and everyday life. Free delivery nationwide.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#collection"
                className="rounded-full bg-[image:var(--gradient-primary)] px-7 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition-transform hover:scale-105"
              >
                Shop Collection
              </a>
              <a href="https://www.facebook.com/profile.php?id=61590664724632" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid h-11 w-11 place-items-center rounded-full bg-primary/90 text-primary-foreground shadow-[var(--shadow-soft)] transition-transform hover:scale-105">
                <FacebookIcon />
              </a>
              <a href="https://wa.me/8801345354387" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid h-11 w-11 place-items-center rounded-full bg-primary-glow text-primary-foreground shadow-[var(--shadow-soft)] transition-transform hover:scale-105">
                <WhatsAppIcon />
              </a>
              <a href="https://vm.tiktok.com/ZS9j7hjdSeQF7-ewMfc/" target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="grid h-11 w-11 place-items-center rounded-full bg-foreground text-background shadow-[var(--shadow-soft)] transition-transform hover:scale-105">
                <TikTokIcon />
              </a>
              <a href="mailto:rafiuzzamansourov@gmail.com" aria-label="Email" className="grid h-11 w-11 place-items-center rounded-full bg-accent text-accent-foreground shadow-[var(--shadow-soft)] transition-transform hover:scale-105">
                <MailIcon />
              </a>
            </div>
            <div className="mt-10 flex gap-10">
              <Stat value="500+" label="Happy Customers" />
              <Stat value="50+" label="Unique Designs" />
              <Stat value="4.9★" label="Rating" />
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-[image:var(--gradient-primary)] opacity-20 blur-2xl" />
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl shadow-[var(--shadow-soft)]">
              {heroSlides.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt="Premium headphones"
                  width={1280}
                  height={960}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${i === slideIdx ? "opacity-100" : "opacity-0"}`}
                />
              ))}
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
                {heroSlides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setSlideIdx(i)}
                    aria-label={`Slide ${i + 1}`}
                    className={`h-2 rounded-full transition-all ${i === slideIdx ? "w-6 bg-primary" : "w-2 bg-white/70"}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="py-12">
        <div className="mx-auto grid max-w-7xl gap-6 px-6 lg:grid-cols-[260px_1fr]">
          <aside className="h-fit overflow-hidden rounded-2xl border border-border/60 bg-card shadow-[var(--shadow-card)]">
            <div className="border-b border-border/60 bg-primary/10 px-5 py-3 text-sm font-bold uppercase tracking-wide text-primary">
              ☰ Shop by Category
            </div>
            <ul className="divide-y divide-border/50">
              {categories.length === 0 && (
                <li className="px-5 py-4 text-sm text-muted-foreground">No categories found</li>
              )}
              {categories.map((c) => (
                <li key={c.name}>
                  <a href="#collection" className="flex items-center justify-between px-5 py-3 text-sm font-medium text-foreground/80 hover:bg-primary/5 hover:text-primary">
                    <span>{c.name}</span>
                    <span className="text-xs text-muted-foreground">{c.count}</span>
                  </a>
                </li>
              ))}
            </ul>
          </aside>
          <div className="min-w-0">
            <div className="hearify-marquee overflow-hidden rounded-2xl">
              <div className="hearify-marquee-track gap-4" style={{ animationDuration: "38s" }}>
                {[...categories, ...categories].map((c, i) => (
                  <a
                    key={`${c.name}-${i}`}
                    href="#collection"
                    className="relative h-44 w-56 shrink-0 overflow-hidden rounded-2xl shadow-[var(--shadow-card)]"
                  >
                    <StorageImage path={c.image} alt={c.name} className="h-full w-full object-cover" fallbackClassName="h-full w-full" />
                    <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-md bg-foreground/70 px-3 py-1 text-xs font-bold uppercase tracking-wide text-background">
                      {c.name}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Moving product strips */}
      <section className="space-y-4 pb-6">
        <ProductStrip products={stripRowA} duration={55} />
        <ProductStrip products={stripRowB} duration={32} />
      </section>

      {/* Just For You */}

      <section id="collection" className="py-20">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="mb-10 flex items-center gap-3 text-3xl font-bold text-foreground">
            <span>❤️</span> Just For You
          </h2>
          {products.isLoading && <p className="text-muted-foreground">Loading...</p>}
          {products.data && products.data.length === 0 && (
            <p className="text-muted-foreground">No products yet. Add some from the admin panel.</p>
          )}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {(products.data ?? []).map((p) => {
              const images = (p.images as string[]) ?? [];
              const imgPath = images[0] ?? "";
              return (
                <article
                  key={p.id}
                  className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-[var(--shadow-card)] transition-transform hover:-translate-y-1"
                >
                  <Link to="/product/$id" params={{ id: p.id }} className="block">
                    <StorageImage path={imgPath} alt={p.name} loading="lazy" className="aspect-square w-full object-cover" fallbackClassName="aspect-square w-full" />
                  </Link>
                  <div className="p-5">
                    <Link to="/product/$id" params={{ id: p.id }} className="text-base font-semibold text-card-foreground hover:text-primary">{p.name}</Link>
                    {p.description && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{p.description}</p>}
                    <p className="mt-2 text-xl font-bold text-primary">৳{p.price}</p>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        disabled={p.stock <= 0}
                        onClick={() => {
                          addToCart({ id: p.id, name: p.name, price: Number(p.price), image: imgPath });
                          toast.success("Added to cart");
                        }}
                        className="rounded-full border border-primary/40 px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {p.stock > 0 ? "Add to Cart" : "Out of stock"}
                      </button>
                      <Link
                        to="/product/$id"
                        params={{ id: p.id }}
                        className="grid place-items-center rounded-full border border-border px-3 py-2 text-xs font-semibold text-foreground hover:bg-accent"
                      >
                        View Details
                      </Link>
                      <button
                        disabled={p.stock <= 0}
                        onClick={() => {
                          addToCart({ id: p.id, name: p.name, price: Number(p.price), image: imgPath });
                          nav({ to: "/cart" });
                        }}
                        className="col-span-2 rounded-full bg-[image:var(--gradient-primary)] px-3 py-2 text-xs font-semibold text-primary-foreground shadow-[var(--shadow-soft)] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Reels */}
      <section id="reels" className="bg-section-soft py-20">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="mb-10 flex items-center gap-3 text-3xl font-bold text-foreground">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[image:var(--gradient-primary)] text-primary-foreground">▦</span>
            Watch Our Reels
          </h2>
          {reels.data && reels.data.length === 0 ? (
            <p className="text-muted-foreground">No reels yet. Add some from the admin panel.</p>
          ) : (
            <ReelsCarousel reels={reels.data ?? []} />
          )}
        </div>
      </section>

      {/* Footer */}
      <footer
        className="border-t border-border/60"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div className="mx-auto max-w-7xl px-6 py-16 text-center">
          <h2 className="text-4xl font-bold text-primary">Hearify</h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Every beat matters. We bring you premium audio gear crafted for those who truly listen — because great sound transforms every moment into something unforgettable.
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <a href="https://www.facebook.com/profile.php?id=61590664724632" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid h-10 w-10 place-items-center rounded-full bg-card text-primary shadow-[var(--shadow-card)] transition-transform hover:scale-110">
              <FacebookIcon />
            </a>
            <a href="https://wa.me/8801345354387" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid h-10 w-10 place-items-center rounded-full bg-card text-primary shadow-[var(--shadow-card)] transition-transform hover:scale-110">
              <WhatsAppIcon />
            </a>
            <a href="https://vm.tiktok.com/ZS9j7hjdSeQF7-ewMfc/" target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="grid h-10 w-10 place-items-center rounded-full bg-card text-primary shadow-[var(--shadow-card)] transition-transform hover:scale-110">
              <TikTokIcon />
            </a>
            <a href="mailto:rafiuzzamansourov@gmail.com" aria-label="Email" className="grid h-10 w-10 place-items-center rounded-full bg-card text-primary shadow-[var(--shadow-card)] transition-transform hover:scale-110">
              <MailIcon />
            </a>
          </div>
          <p className="mt-10 text-xs text-muted-foreground">
            <a href="https://cybernetixavenue.lovable.app/" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
              Developed by Cybernetix_Avenue
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

type Reel = {
  id: string;
  title: string | null;
  media_url: string;
  media_type: string;
};

function ReelsCarousel({ reels }: { reels: Reel[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(Math.floor(reels.length / 2));

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    api.on("select", onSelect);
    onSelect();
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <Carousel
      setApi={setApi}
      opts={{ align: "center", loop: true, startIndex: Math.floor(reels.length / 2) }}
      className="px-12"
    >
      <CarouselContent className="-ml-4 items-center py-6">
        {reels.map((r, i) => {
          const active = i === current;
          return (
            <CarouselItem
              key={r.id}
              className="pl-4 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5"
            >
              <div
                onClick={() => api?.scrollTo(i)}
                className={`group relative aspect-[9/16] cursor-pointer overflow-hidden rounded-3xl bg-card shadow-[var(--shadow-card)] transition-all duration-500 ${
                  active
                    ? "z-10 scale-110 opacity-100 shadow-[var(--shadow-soft)]"
                    : "scale-90 opacity-50 hover:opacity-75"
                }`}
              >
                {r.media_type === "video" ? (
                  <StorageVideo
                    path={r.media_url}
                    controls={active}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <StorageImage
                    path={r.media_url}
                    alt={r.title ?? ""}
                    loading="lazy"
                    className="h-full w-full object-cover"
                    fallbackClassName="h-full w-full"
                  />
                )}
                {r.media_type === "video" && (
                  <div
                    className={`pointer-events-none absolute inset-0 grid place-items-center transition-opacity ${
                      active ? "opacity-0 group-hover:opacity-100" : "opacity-100"
                    }`}
                  >
                    <span className="grid h-16 w-16 place-items-center rounded-full bg-white/80 text-primary shadow-[var(--shadow-soft)]">
                      <PlayIcon />
                    </span>
                  </div>
                )}
                {r.title && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-foreground/70 to-transparent p-4 text-sm font-semibold text-background">
                    {r.title}
                  </div>
                )}
              </div>
            </CarouselItem>
          );
        })}
      </CarouselContent>
      <CarouselPrevious className="left-0 h-11 w-11 rounded-full border-none bg-card text-primary shadow-[var(--shadow-soft)] hover:bg-card/90" />
      <CarouselNext className="right-0 h-11 w-11 rounded-full border-none bg-card text-primary shadow-[var(--shadow-soft)] hover:bg-card/90" />
    </Carousel>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="text-2xl font-bold text-primary">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M13.5 21v-8h2.7l.4-3.2h-3.1V7.7c0-.9.3-1.6 1.6-1.6h1.7V3.2C16.5 3.1 15.5 3 14.4 3c-2.3 0-3.9 1.4-3.9 4v2.8H7.8V13h2.7v8h3z" />
    </svg>
  );
}
function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20 12a8 8 0 0 1-12 6.9L4 20l1.2-3.9A8 8 0 1 1 20 12zm-8-6.4A6.4 6.4 0 0 0 6.5 15l.2.4-.7 2.3 2.3-.7.4.2A6.4 6.4 0 1 0 12 5.6zm3.6 8.2c-.2-.1-1.2-.6-1.4-.7-.2-.1-.3-.1-.5.1l-.6.7c-.1.1-.2.2-.4.1a5 5 0 0 1-2.5-2.2c-.2-.3 0-.3.2-.5l.3-.4c.1-.1.1-.2.2-.3 0-.1 0-.3 0-.4l-.7-1.5c-.2-.4-.4-.3-.5-.3h-.4c-.2 0-.4.1-.5.2-.2.2-.7.7-.7 1.7s.7 2 .8 2.1c.1.1 1.4 2.1 3.4 3 1.2.5 1.7.5 2.3.5.4 0 1.2-.5 1.3-1 .2-.5.2-.9.1-1z" />
    </svg>
  );
}
function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}
function TikTokIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M16.5 3a5.5 5.5 0 0 0 4.5 4.5v3a8.5 8.5 0 0 1-4.5-1.3v6.6a6.2 6.2 0 1 1-6.2-6.2c.33 0 .65.03.97.08v3.13a3.1 3.1 0 1 0 2.15 2.95V3h3.08z" />
    </svg>
  );
}
function PlayIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function ProductStrip({ products, duration }: { products: any[]; duration: number }) {
  if (!products.length) return null;
  const items = products.length < 4 ? [...products, ...products, ...products] : products;
  return (
    <div className="hearify-marquee overflow-hidden">
      <div className="hearify-marquee-track" style={{ animationDuration: `${duration}s` }}>
        {[...items, ...items].map((p, i) => {
          const img = ((p.images as string[]) ?? [])[0] ?? "";
          return (
            <Link
              key={`${p.id}-${i}`}
              to="/product/$id"
              params={{ id: p.id }}
              className="mr-4 flex w-72 shrink-0 items-center gap-3 overflow-hidden rounded-2xl border border-border/60 bg-card p-3 shadow-[var(--shadow-card)]"
            >
              <StorageImage path={img} alt={p.name} className="h-20 w-20 shrink-0 rounded-xl object-cover" fallbackClassName="h-20 w-20 shrink-0 rounded-xl" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-card-foreground">{p.name}</p>
                <p className="mt-1 text-base font-bold text-primary">৳{p.price}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
