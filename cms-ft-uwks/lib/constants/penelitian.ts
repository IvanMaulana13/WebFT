export const JURNAL_SEMINAR_JENIS = [
  "axial",
  "melek_it",
  "peniti_bangsa",
  "seminar",
] as const;

export type JurnalSeminarJenis = (typeof JURNAL_SEMINAR_JENIS)[number];

export const JURNAL_SEMINAR_LABELS: Record<JurnalSeminarJenis, string> = {
  axial: "Axial",
  melek_it: "Melek IT",
  peniti_bangsa: "Peniti Bangsa",
  seminar: "Seminar Ilmiah",
};

/**
 * Ekstrak ID video YouTube dari berbagai format URL (watch?v=, youtu.be/, shorts/, embed/).
 */
export function extractYouTubeId(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtu.be") {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname === "/watch") {
        return parsed.searchParams.get("v");
      }
      const match = parsed.pathname.match(/^\/(embed|shorts|live)\/([^/?]+)/);
      if (match) return match[2];
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Kembalikan URL thumbnail YouTube jika valid, atau null untuk provider lain (mis. Vimeo).
 */
export function getYouTubeThumbnailUrl(url: string | null | undefined): string | null {
  const id = extractYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

/**
 * Konversi URL YouTube/Vimeo menjadi URL iframe embed yang aman.
 * Hanya mengizinkan domain youtube.com, youtu.be, dan vimeo.com.
 */
export function getVideoEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) return null;
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtu.be") {
      const ytId = extractYouTubeId(url);
      return ytId ? `https://www.youtube.com/embed/${ytId}` : null;
    }

    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const match = parsed.pathname.match(/\/(?:video\/)?(\d+)/);
      return match ? `https://player.vimeo.com/video/${match[1]}` : null;
    }
  } catch {
    return null;
  }
  return null;
}
