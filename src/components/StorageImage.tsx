import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type Props = React.ImgHTMLAttributes<HTMLImageElement> & {
  path?: string | null;
  fallbackClassName?: string;
};

// In-memory cache for signed URLs so repeated renders don't refetch.
const urlCache = new Map<string, { url: string; expires: number }>();
const inflight = new Map<string, Promise<string>>();
const TTL_MS = 55 * 60 * 1000; // 55 minutes (signed URL is 1h)

function getSignedUrl(path: string): Promise<string> {
  const cached = urlCache.get(path);
  if (cached && cached.expires > Date.now()) return Promise.resolve(cached.url);
  const existing = inflight.get(path);
  if (existing) return existing;
  const p = supabase.storage
    .from("shop-media")
    .createSignedUrl(path, 3600)
    .then(({ data }) => {
      const url = data?.signedUrl ?? "";
      if (url) urlCache.set(path, { url, expires: Date.now() + TTL_MS });
      inflight.delete(path);
      return url;
    })
    .catch(() => {
      inflight.delete(path);
      return "";
    });
  inflight.set(path, p);
  return p;
}

// Resolves a Supabase Storage path to a signed URL (bucket is private).
// Accepts data: / http(s) URLs unchanged.
export function StorageImage({ path, alt = "", className, fallbackClassName, ...rest }: Props) {
  const initial = path && !path.startsWith("http") && !path.startsWith("data:") && !path.startsWith("blob:")
    ? (urlCache.get(path)?.url ?? "")
    : (path ?? "");
  const [src, setSrc] = useState<string>(initial);
  useEffect(() => {
    let alive = true;
    if (!path) { setSrc(""); return; }
    if (path.startsWith("http") || path.startsWith("data:") || path.startsWith("blob:")) {
      setSrc(path);
      return;
    }
    getSignedUrl(path).then((url) => {
      if (alive && url) setSrc(url);
    });
    return () => {
      alive = false;
    };
  }, [path]);

  if (!src) {
    return (
      <div className={`grid place-items-center bg-muted text-xs text-muted-foreground ${fallbackClassName ?? className ?? ""}`}>
        No image
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={className} {...rest} />;
}

export function StorageVideo({ path, className, ...rest }: React.VideoHTMLAttributes<HTMLVideoElement> & { path?: string | null }) {
  const initial = path && !path.startsWith("http") ? (urlCache.get(path)?.url ?? "") : (path ?? "");
  const [src, setSrc] = useState<string>(initial);
  useEffect(() => {
    let alive = true;
    if (!path) return;
    if (path.startsWith("http")) { setSrc(path); return; }
    getSignedUrl(path).then((url) => { if (alive && url) setSrc(url); });
    return () => { alive = false; };
  }, [path]);
  if (!src) return <div className={`grid place-items-center bg-muted text-xs text-muted-foreground ${className ?? ""}`}>Loading...</div>;
  return <video src={src} className={className} {...rest} />;
}