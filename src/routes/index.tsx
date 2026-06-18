import { createFileRoute } from "@tanstack/react-router";
import heroImg from "@/assets/hero-bangles.jpg";
import p1 from "@/assets/product-1.jpg";
import p2 from "@/assets/product-2.jpg";
import p3 from "@/assets/product-3.jpg";
import p4 from "@/assets/product-4.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "শখের সাজঘর — সুন্দর হাতের জন্য সুন্দর চুড়ি" },
      { name: "description", content: "বিয়ে, ঈদ, পূজা কিংবা সাধারণ দিনের জন্য হাতে বাছাই করা চুড়ির কালেকশন। সারা বাংলাদেশে হোম ডেলিভারি।" },
      { property: "og:title", content: "শখের সাজঘর" },
      { property: "og:description", content: "হাতে বাছাই করা চুড়ির কালেকশন।" },
    ],
  }),
  component: Index,
});

const products = [
  { name: "নীল রেশমি চুড়ি", price: 350, img: p1 },
  { name: "আকাশী কুন্দন চুড়ি", price: 480, img: p2 },
  { name: "ব্রাইডাল ব্লু সেট", price: 950, img: p3 },
  { name: "পাউডার ব্লু স্টোন চুড়ি", price: 420, img: p4 },
];

function Index() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <a href="#" className="text-2xl font-bold text-primary">
            শখের সাজঘর
          </a>
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#collection" className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary">
              কালেকশন
            </a>
            <a href="#reels" className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary">
              রিলস
            </a>
          </nav>
          <button className="rounded-full bg-[image:var(--gradient-primary)] px-5 py-2 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition-transform hover:scale-105">
            Login / Register
          </button>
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
              সুন্দর হাতের জন্য
              <br />
              <span className="bg-[image:var(--gradient-primary)] bg-clip-text text-transparent">
                সুন্দর চুড়ি
              </span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
              বিয়ে, ঈদ, পূজা কিংবা সাধারণ দিনের জন্য — আমাদের হাতে বাছাই করা চুড়ির কালেকশন থেকে আপনার পছন্দেরটি বেছে নিন। সারা বাংলাদেশে হোম ডেলিভারি।
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#collection"
                className="rounded-full bg-[image:var(--gradient-primary)] px-7 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition-transform hover:scale-105"
              >
                কালেকশন দেখুন
              </a>
              <a href="#" aria-label="Facebook" className="grid h-11 w-11 place-items-center rounded-full bg-primary/90 text-primary-foreground shadow-[var(--shadow-soft)] transition-transform hover:scale-105">
                <FacebookIcon />
              </a>
              <a href="#" aria-label="WhatsApp" className="grid h-11 w-11 place-items-center rounded-full bg-primary-glow text-primary-foreground shadow-[var(--shadow-soft)] transition-transform hover:scale-105">
                <WhatsAppIcon />
              </a>
              <a href="#" aria-label="Email" className="grid h-11 w-11 place-items-center rounded-full bg-accent text-accent-foreground shadow-[var(--shadow-soft)] transition-transform hover:scale-105">
                <MailIcon />
              </a>
            </div>
            <div className="mt-10 flex gap-10">
              <Stat value="৫০০+" label="হ্যাপি কাস্টমার" />
              <Stat value="৫০+" label="ইউনিক ডিজাইন" />
              <Stat value="৪.৯★" label="রেটিং" />
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-[image:var(--gradient-primary)] opacity-20 blur-2xl" />
            <img
              src={heroImg}
              alt="হাতে সুন্দর নীল চুড়ি"
              width={1280}
              height={960}
              className="relative aspect-[4/3] w-full rounded-3xl object-cover shadow-[var(--shadow-soft)]"
            />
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
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[p1, p2, p4].map((src, i) => (
              <div key={i} className="group relative aspect-[9/14] overflow-hidden rounded-3xl bg-card shadow-[var(--shadow-card)]">
                <img src={src} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 grid place-items-center bg-gradient-to-t from-foreground/40 via-transparent to-transparent">
                  <div className="grid h-16 w-16 place-items-center rounded-full bg-background/90 text-primary shadow-[var(--shadow-soft)] transition-transform group-hover:scale-110">
                    <PlayIcon />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Just For You */}
      <section id="collection" className="py-20">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="mb-10 flex items-center gap-3 text-3xl font-bold text-foreground">
            <span>❤️</span> Just For You
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <article
                key={p.name}
                className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-[var(--shadow-card)] transition-transform hover:-translate-y-1"
              >
                <img src={p.img} alt={p.name} loading="lazy" width={800} height={800} className="aspect-square w-full object-cover" />
                <div className="p-5">
                  <h3 className="text-base font-semibold text-card-foreground">{p.name}</h3>
                  <p className="mt-2 text-xl font-bold text-primary">৳{p.price}</p>
                  <button className="mt-4 w-full rounded-full border border-primary/40 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">
                    View Details
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="border-t border-border/60"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div className="mx-auto max-w-7xl px-6 py-16 text-center">
          <h2 className="text-4xl font-bold text-primary">শখের সাজঘর</h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
            ভালোবাসার ছোঁয়ায় হাতে তৈরি প্রতিটি চুড়ি — আপনার সাজে যোগ করুক রঙ, আনন্দ আর নিজের মতো করে সুন্দর হয়ে ওঠার গল্প।
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <a href="#" aria-label="Facebook" className="grid h-10 w-10 place-items-center rounded-full bg-card text-primary shadow-[var(--shadow-card)] transition-transform hover:scale-110">
              <FacebookIcon />
            </a>
            <a href="#" aria-label="WhatsApp" className="grid h-10 w-10 place-items-center rounded-full bg-card text-primary shadow-[var(--shadow-card)] transition-transform hover:scale-110">
              <WhatsAppIcon />
            </a>
            <a href="#" aria-label="Email" className="grid h-10 w-10 place-items-center rounded-full bg-card text-primary shadow-[var(--shadow-card)] transition-transform hover:scale-110">
              <MailIcon />
            </a>
          </div>
          <p className="mt-10 text-xs text-muted-foreground">© ২০২৬ শখের সাজঘর</p>
        </div>
      </footer>
    </div>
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
function PlayIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}
