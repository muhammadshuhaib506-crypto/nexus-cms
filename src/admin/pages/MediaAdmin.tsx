import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Copy, Replace, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import type { Media } from "@/lib/types";
import { errorMessage, formatBytes } from "@/lib/utils";
import { ConfirmModal, Empty, ErrorBox, Field, Loading, Modal, PageHeader, Spinner, TextInput } from "../ui";
import { useMediaLibrary, useUploader } from "../ImagePicker";
import { deleteMedia, mediaUsage, replaceMedia } from "../media";

export default function MediaAdmin() {
  const qc = useQueryClient();
  const { data: media = [], isLoading, error } = useMediaLibrary();
  const { upload, busy } = useUploader();
  const [q, setQ] = useState("");
  const [active, setActive] = useState<Media | null>(null);
  const [alt, setAlt] = useState("");
  const [usage, setUsage] = useState<number | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const [working, setWorking] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);

  const visible = media.filter((m) => !q || m.filename.toLowerCase().includes(q.toLowerCase()) || m.alt.toLowerCase().includes(q.toLowerCase()));
  const refresh = () => {
    qc.invalidateQueries();
  };

  async function open(m: Media) {
    setActive(m);
    setAlt(m.alt);
    setUsage(null);
    mediaUsage(m.url).then(setUsage).catch(() => setUsage(null));
  }

  async function saveAlt() {
    if (!active) return;
    const { error } = await supabase.from("media").update({ alt: alt.trim() }).eq("id", active.id);
    if (error) return toast.error(error.message);
    toast.success("Description saved");
    qc.invalidateQueries({ queryKey: ["admin", "media"] });
  }

  async function doReplace(file: File) {
    if (!active) return;
    setWorking(true);
    try {
      const { media: fresh, updated } = await replaceMedia(active, file);
      toast.success(`Image replaced${updated ? ` in ${updated} place${updated > 1 ? "s" : ""}` : ""}`);
      setActive(fresh);
      refresh();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setWorking(false);
    }
  }

  async function doDelete() {
    if (!active) return;
    setWorking(true);
    try {
      await deleteMedia(active);
      toast.success("Image deleted");
      setConfirmDel(false);
      setActive(null);
      refresh();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setWorking(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Media library"
        description="Upload, preview, replace and delete images. Drag files onto this page to upload. Replacing an image updates it everywhere on the website."
        actions={
          <button type="button" className="btn btn-primary" onClick={() => fileRef.current?.click()} disabled={busy}>
            {busy ? <Spinner /> : <Upload className="h-4 w-4" />} Upload images
          </button>
        }
      />
      <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { const f = Array.from(e.target.files ?? []); e.target.value = ""; if (f.length) upload(f); }} />
      <input ref={replaceRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) doReplace(f); }} />
      <input className="admin-input mb-4 max-w-xs" placeholder="Search by name or description…" value={q} onChange={(e) => setQ(e.target.value)} />
      <ErrorBox error={error} />
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files.length) upload(e.dataTransfer.files); }}
        className={dragOver ? "rounded-lg outline-2 outline-offset-4 outline-dashed outline-earth" : undefined}
      >
        {isLoading ? (
          <Loading />
        ) : visible.length === 0 ? (
          <Empty>No images found.</Empty>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {visible.map((m) => (
              <button key={m.id} type="button" onClick={() => open(m)} className="admin-card group overflow-hidden text-left hover:border-earth">
                <div className="aspect-square bg-secondary">
                  <img src={m.url} alt={m.alt || m.filename} className="h-full w-full object-cover" loading="lazy" />
                </div>
                <div className="p-2">
                  <p className="truncate text-xs font-medium">{m.filename}</p>
                  <p className="text-[0.65rem] text-muted-foreground">{formatBytes(m.size_bytes)}{!m.storage_path && " · original site image"}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title="Image details"
        wide
        footer={
          <>
            <button type="button" className="btn btn-danger mr-auto" onClick={() => setConfirmDel(true)} disabled={working}><Trash2 className="h-4 w-4" /> Delete</button>
            <button type="button" className="btn btn-outline" onClick={() => replaceRef.current?.click()} disabled={working}>{working ? <Spinner /> : <Replace className="h-4 w-4" />} Replace image</button>
            <button type="button" className="btn btn-primary" onClick={saveAlt}>Save description</button>
          </>
        }
      >
        {active && (
          <div className="grid gap-6 md:grid-cols-5">
            <div className="md:col-span-3">
              <img src={active.url} alt={active.alt} className="max-h-[60vh] w-full rounded bg-secondary object-contain" />
            </div>
            <div className="space-y-4 text-sm md:col-span-2">
              <div><span className="admin-label">File</span>{active.filename}</div>
              <div><span className="admin-label">Size</span>{formatBytes(active.size_bytes)} · {active.mime_type}</div>
              <div><span className="admin-label">Uploaded</span>{new Date(active.created_at).toLocaleString("en-IN")}</div>
              <div><span className="admin-label">Used on website</span>{usage === null ? "Checking…" : usage === 0 ? "Not used" : `${usage} place${usage > 1 ? "s" : ""}`}</div>
              <Field label="Description (alt text)" hint="Describes the image for search engines and screen readers.">
                <TextInput value={alt} onChange={setAlt} />
              </Field>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { navigator.clipboard?.writeText(new URL(active.url, window.location.origin).href); toast.success("Link copied"); }}>
                <Copy className="h-3.5 w-3.5" /> Copy link
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={confirmDel}
        title="Delete image?"
        busy={working}
        onClose={() => setConfirmDel(false)}
        onConfirm={doDelete}
        message={
          usage ? (
            <><strong className="text-destructive">This image is used in {usage} place{usage > 1 ? "s" : ""} on the website.</strong> Deleting it will leave those spots without an image. Consider “Replace image” instead.</>
          ) : (
            <>The image will be permanently removed.</>
          )
        }
      />
    </div>
  );
}
