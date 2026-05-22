/**
 * Slug utilities for external provider detail-page URLs.
 *
 * Requirements implemented:
 * - lowercase
 * - hyphens
 * - safe encoding for special characters (by removing them to produce a path slug)
 */

export function toSlug(title: string): string {
  const s = (title ?? "").toString().trim().toLowerCase();

  // Normalize common punctuation/symbols into spaces so they don't stick to words.
  const cleaned = s
    .replace(/[\u2019']/g, "") // apostrophes
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s-]/g, " ") // drop non supported chars
    .replace(/\s+/g, " ")
    .trim();

  // Hyphenate multi-word titles.
  return cleaned.replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-+/, "").replace(/-+$/, "");
}
