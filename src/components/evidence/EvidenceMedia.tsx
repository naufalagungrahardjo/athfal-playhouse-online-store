import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

const PREFIX = "teacher-evidence:";

/** Stored value for a private evidence file: a path reference, never a long-lived link. */
export const evidenceRef = (path: string) => `${PREFIX}${path}`;

/** Object path inside the teacher-evidence bucket, from a stored reference or a legacy signed link. */
export const evidencePath = (value: string | null | undefined): string | null => {
  if (!value) return null;
  if (value.startsWith(PREFIX)) return value.slice(PREFIX.length);
  const marker = "/teacher-evidence/";
  const idx = value.indexOf(marker);
  if (idx === -1) return null;
  let path = value.slice(idx + marker.length);
  const q = path.indexOf("?");
  if (q !== -1) path = path.slice(0, q);
  try { return decodeURIComponent(path); } catch { return path; }
};

/** Resolves a stored evidence value to a short-lived (1 hour) link; external links (e.g. Drive) pass through. */
export function useEvidenceUrl(value: string | null | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    const path = evidencePath(value);
    if (!value) { setUrl(null); return; }
    if (!path) { setUrl(value); return; }
    setUrl(null);
    supabase.storage.from("teacher-evidence").createSignedUrl(path, 3600).then(({ data }) => {
      if (!cancelled) setUrl(data?.signedUrl ?? null);
    });
    return () => { cancelled = true; };
  }, [value]);
  return url;
}

export function EvidenceImg({ value, ...rest }: { value: string | null | undefined } & Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src">) {
  const url = useEvidenceUrl(value);
  if (!url) return null;
  return <img src={url} {...rest} />;
}

export function EvidenceLink({ value, children, className }: { value: string | null | undefined; children: ReactNode; className?: string }) {
  const url = useEvidenceUrl(value);
  return (
    <a href={url ?? undefined} target="_blank" rel="noopener noreferrer" className={className} aria-disabled={!url}>
      {children}
    </a>
  );
}
