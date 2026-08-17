import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * VLOCK STUDIO brand lockup. Light variant (charcoal ink on transparent)
 * is used on light surfaces; dark variant for dark contexts.
 */
export function Logo({
  variant = "light",
  height = 40,
  href = "/",
  className,
  withByline = true,
}: {
  variant?: "light" | "dark";
  height?: number;
  href?: string;
  className?: string;
  withByline?: boolean;
}) {
  const src = variant === "light" ? "/logos/vlock-logo.png" : "/logos/vlock-logo-dark.jpg";
  const width = Math.round((height * 1392) / 398);
  const img = (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <Image
        src={src}
        alt="VLOCK STUDIO by RC"
        width={width}
        height={height}
        style={{ width: "auto", height, objectFit: "contain" }}
        priority
        unoptimized
      />
      {withByline && (
        <span
          className={cn(
            "hidden border-l pl-3 text-[10px] font-semibold uppercase tracking-[0.3em] sm:inline",
            variant === "light" ? "border-line text-ink-faint" : "border-white/20 text-white/60"
          )}
        >
          by RC
        </span>
      )}
    </span>
  );

  if (href === "/") return <Link href="/" aria-label="VLOCK STUDIO home">{img}</Link>;
  return <Link href={href} aria-label="VLOCK STUDIO home">{img}</Link>;
}
