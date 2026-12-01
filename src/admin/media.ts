import { supabase, MEDIA_BUCKET } from "@/lib/supabase";
import type { Media } from "@/lib/types";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "image/x-icon", "image/vnd.microsoft.icon", "image/avif"];

export function validateImage(file: File): string | null {
  if (!ALLOWED.includes(file.type)) return `${file.name}: unsupported file type (${file.type || "unknown"}). Use JPG, PNG, WebP, AVIF, GIF, SVG or ICO.`;
  if (file.size > MAX_UPLOAD_BYTES) return `${file.name}: file is larger than 10 MB.`;
  return null;
}

function safeName(name: string) {
  const dot = name.lastIndexOf(".");
  const base = (dot > 0 ? name.slice(0, dot) : name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "image";
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "") : "jpg";
  return `${base}.${ext}`;
}

/** Uploads an image to Supabase Storage and registers it in the media library. */
export async function uploadImage(file: File, alt = ""): Promise<Media> {
  const invalid = validateImage(file);
  if (invalid) throw new Error(invalid);
  const now = new Date();
  const path = `uploads/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${crypto.randomUUID().slice(0, 8)}-${safeName(file.name)}`;
  const { error: upErr } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type });
  if (upErr) throw new Error(`Upload failed: ${upErr.message}`);
  const { data: pub } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  const { data, error } = await supabase
    .from("media")
    .insert({ url: pub.publicUrl, storage_path: path, filename: file.name, alt, mime_type: file.type, size_bytes: file.size })
    .select()
    .single();
  if (error) {
    await supabase.storage.from(MEDIA_BUCKET).remove([path]);
    throw new Error(`Could not save image record: ${error.message}`);
  }
  return data as Media;
}

export async function deleteMedia(m: Media) {
  if (m.storage_path) {
    const { error } = await supabase.storage.from(MEDIA_BUCKET).remove([m.storage_path]);
    if (error) throw new Error(`Could not delete file: ${error.message}`);
  }
  const { error } = await supabase.from("media").delete().eq("id", m.id);
  if (error) throw new Error(error.message);
}

export async function mediaUsage(url: string): Promise<number> {
  const { data, error } = await supabase.rpc("media_usage", { target_url: url });
  if (error) throw new Error(error.message);
  return Number(data ?? 0);
}

export async function replaceMedia(old: Media, file: File): Promise<{ media: Media; updated: number }> {
  const fresh = await uploadImage(file, old.alt);
  const { data, error } = await supabase.rpc("replace_media_url", { old_url: old.url, new_url: fresh.url });
  if (error) throw new Error(error.message);
  // Retire the old entry (and its stored file) now that nothing points at it.
  await deleteMedia(old).catch(() => undefined);
  return { media: fresh, updated: Number(data ?? 0) };
}
