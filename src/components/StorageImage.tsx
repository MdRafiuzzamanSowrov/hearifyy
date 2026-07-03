import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type Props = React.ImgHTMLAttributes<HTMLImageElement> & {
  path?: string | null;
  fallbackClassName?: string;
};

// Resolves a Supabase Storage path to a signed URL (bucket is private).
// Accepts data: / http(s) URLs unchanged.
export function StorageImage({ path, alt = "", className, fallbackClassName, ...rest }: Props) {
  const [src, setSrc] = useState<string>("");
  useEffect(() => {
    let alive = true;
    if (!path) { setSrc(""); return; }
    if (path.startsWith("http") || path.startsWith("data:") || path.startsWith("blob:")) {
      setSrc(path);
      return;
    }
    supabase.storage
      .from("shop-media")
      .createSignedUrl(path, 3600)
      .then(({ data }) => {
        if (alive && data?.signedUrl) setSrc(data.signedUrl);
      })
      .catch(() => {});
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
  return <img src={src} alt={alt} className={className} {...rest} />;
}

export function StorageVideo({ path, className, ...rest }: React.VideoHTMLAttributes<HTMLVideoElement> & { path?: string | null }) {
  const [src, setSrc] = useState<string>("");
  useEffect(() => {
    let alive = true;
    if (!path) return;
    if (path.startsWith("http")) { setSrc(path); return; }
    supabase.storage.from("shop-media").createSignedUrl(path, 3600).then(({ data }) => {
      if (alive && data?.signedUrl) setSrc(data.signedUrl);
    });
    return () => { alive = false; };
  }, [path]);
  if (!src) return <div className={`grid place-items-center bg-muted text-xs text-muted-foreground ${className ?? ""}`}>Loading...</div>;
  return <video src={src} className={className} {...rest} />;
}