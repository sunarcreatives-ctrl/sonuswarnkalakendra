import type { SupabaseClient } from "@supabase/supabase-js";

export const BUCKET = "jewellery";
export const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

// Shrinks big phone photos to max 1400px and converts to WebP (keeps quality, saves free storage).
async function compress(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Image convert nahi ho payi."))), "image/webp", 0.86)
  );
}

export async function uploadImage(sb: SupabaseClient, file: File, folder: string): Promise<string> {
  if (!ALLOWED.includes(file.type)) throw new Error("Sirf JPG, PNG ya WebP photo chalegi.");
  if (file.size > 20 * 1024 * 1024) throw new Error("Photo 20 MB se chhoti honi chahiye.");
  const blob = await compress(file);
  const path = `${folder}/${crypto.randomUUID()}.webp`;
  const { error } = await sb.storage.from(BUCKET).upload(path, blob, {
    contentType: "image/webp",
    cacheControl: "31536000",
  });
  if (error) throw error;
  return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

// Best-effort delete of an old image from storage.
export async function removeImage(sb: SupabaseClient, url?: string | null) {
  if (!url) return;
  const marker = `/object/public/${BUCKET}/`;
  const i = url.indexOf(marker);
  if (i === -1) return;
  const path = decodeURIComponent(url.slice(i + marker.length));
  await sb.storage.from(BUCKET).remove([path]);
}

export function errText(e: any): string {
  return e?.message || "Kuch gadbad ho gayi. Dobara try karo.";
}
