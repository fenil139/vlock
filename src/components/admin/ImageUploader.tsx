"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

/**
 * Upload → preview → replace → remove. Returns the stored URL via onChange.
 */
export function ImageUploader({
  value,
  onChange,
  label = "Image",
  aspect = "aspect-[16/9]",
}: {
  value?: string | null;
  onChange: (url: string | null) => void;
  label?: string;
  aspect?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const upload = async (file: File) => {
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    form.append("kind", "image");
    try {
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      onChange(data.file.url);
      toast("success", "Image uploaded.");
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        aria-label={`Upload ${label}`}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) upload(f);
          e.target.value = "";
        }}
      />
      <div
        className={`relative ${aspect} w-full cursor-pointer overflow-hidden rounded-sm border border-dashed border-line bg-surface-muted transition-colors hover:border-accent`}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        aria-label={`Upload ${label}`}
      >
        {value ? (
          <>
            <Image src={value} alt={label} fill className="object-cover" unoptimized />
            <span className="absolute inset-0 flex items-center justify-center gap-2 bg-ink/50 text-xs font-medium text-background opacity-0 transition-opacity hover:opacity-100">
              <ImagePlus className="h-4 w-4" aria-hidden /> Replace
            </span>
          </>
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs text-ink-faint">
            {uploading ? <Loader2 className="h-5 w-5 animate-spin text-accent" aria-hidden /> : <ImagePlus className="h-5 w-5 text-accent" aria-hidden />}
            {uploading ? "Uploading…" : `Upload ${label}`}
          </span>
        )}
      </div>
      {value && (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-danger hover:underline"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden /> Remove image
        </button>
      )}
    </div>
  );
}
