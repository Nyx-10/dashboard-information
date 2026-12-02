/**
 * Utiliti pembantu untuk menyokong 1 atau lebih gambar bagi setiap laporan/pengumuman.
 * Serasi ke belakang (backward-compatible) dengan rekod lama yang menyimpan 1 URL biasa
 * dalam kolum `items.image` (TEXT) di Supabase.
 */

export function parseItemImages(imageField) {
  if (!imageField) return [];

  if (Array.isArray(imageField)) {
    return imageField
      .map((url) => (typeof url === "string" ? url.trim() : ""))
      .filter(Boolean);
  }

  if (typeof imageField === "string") {
    const trimmed = imageField.trim();
    if (!trimmed) return [];

    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed
            .map((url) => (typeof url === "string" ? url.trim() : ""))
            .filter(Boolean);
        }
      } catch {
        // Jika bukan JSON sah, layan sebagai satu URL biasa
      }
    }

    return [trimmed];
  }

  return [];
}

export function getPrimaryItemImage(imageField) {
  const images = parseItemImages(imageField);
  return images.length > 0 ? images[0] : null;
}

export function serializeItemImages(urls) {
  if (!Array.isArray(urls)) return null;
  const clean = urls
    .map((url) => (typeof url === "string" ? url.trim() : ""))
    .filter(Boolean);

  if (clean.length === 0) return null;
  if (clean.length === 1) return clean[0];
  return JSON.stringify(clean);
}
