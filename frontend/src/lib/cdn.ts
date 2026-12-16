/**
 * Inserts Cloudinary responsive transforms ("f_auto,q_auto,w_<width>") after
 * "/upload/" for Cloudinary URLs. Leaves non-Cloudinary URLs unchanged.
 */
export function cdn(url: string, width: number): string {
  if (!url) return url;
  const marker = "/upload/";
  const idx = url.indexOf(marker);
  if (idx === -1 || !url.includes("cloudinary.com")) {
    return url;
  }
  const before = url.slice(0, idx + marker.length);
  const after = url.slice(idx + marker.length);
  const cleanedAfter = after.replace(/^f_auto,q_auto,w_\d+\//, "");
  return `${before}f_auto,q_auto,w_${Math.round(width)}/${cleanedAfter}`;
}
