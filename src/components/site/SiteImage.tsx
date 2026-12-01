import { useState, type ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/** Image with a neutral placeholder background and a visible notice if the file fails to load. */
export function SiteImage({ className, src, alt, fetchPriority, ...rest }: ImgHTMLAttributes<HTMLImageElement> & { fetchPriority?: "high" | "low" | "auto" }) {
  const [failed, setFailed] = useState(false);
  if (!src) return <div className={cn("site-image image-unavailable", className)} aria-hidden="true" />;
  if (failed) {
    return (
      <div role="img" aria-label={alt} className={cn("site-image image-unavailable", className)}>
        Image unavailable
      </div>
    );
  }
  // React 18 only knows the lowercase DOM attribute name.
  const priority = fetchPriority ? ({ fetchpriority: fetchPriority } as Record<string, string>) : {};
  return <img src={src} alt={alt ?? ""} className={cn("site-image", className)} onError={() => setFailed(true)} {...priority} {...rest} />;
}
