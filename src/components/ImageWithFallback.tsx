"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ImageOff } from "lucide-react";

const FALLBACK =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'><rect width='100%' height='100%' fill='#EFEDE7'/><text x='50%' y='50%' fill='#A88A5A' font-family='Georgia,serif' font-size='28' text-anchor='middle'>VLOCK STUDIO</text></svg>`
  );

/**
 * Image with graceful fallback + soft loading state.
 */
export function ImageWithFallback({
  src,
  alt,
  className,
  fill,
  sizes,
  priority,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const actual = !src || failed ? FALLBACK : src;

  return (
    <div className={cn("relative overflow-hidden bg-surface-deep", className)}>
      {!loaded && !failed && <div className="absolute inset-0 animate-pulse bg-surface-deep" aria-hidden />}
      <Image
        src={actual}
        alt={alt || "VLOCK STUDIO"}
        className={cn(
          "h-full w-full object-cover transition-[opacity,transform] duration-700",
          loaded ? "opacity-100" : "opacity-0"
        )}
        fill={fill}
        width={fill ? undefined : 1200}
        height={fill ? undefined : 800}
        sizes={sizes}
        priority={priority}
        unoptimized={!!src && src.startsWith("data:")}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
      />
      {failed && (
        <span className="absolute inset-0 flex items-center justify-center text-ink-faint" aria-hidden>
          <ImageOff className="h-6 w-6" />
        </span>
      )}
    </div>
  );
}
