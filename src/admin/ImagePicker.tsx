import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Upload, X, Check } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import type { Media } from "@/lib/types";
import { cn, errorMessage } from "@/lib/utils";
import { Modal, Spinner } from "./ui";
import { uploadImage } from "./media";

export function useMediaLibrary() {
  return useQuery({
    queryKey: ["admin", "media"],
    queryFn: async () => {
      const { data, error } = await supabase.from("media").select("*").order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data as Media[];
    },
  });
}

/** Uploads one or many files, with toast feedback. Returns the successful uploads. */
export function useUploader() {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  async function upload(files: FileList | File[]): Promise<Media[]> {
    const list = Array.from(files);
    if (!list.length) return [];
    setBusy(true);
    const done: Media[] = [];
    for (const f of list) {
      try {
        done.push(await uploadImage(f));
      } catch (e) {
        toast.error(errorMessage(e));
      }
    }
    setBusy(false);
    if (done.length) {
      toast.success(`${done.length} image${done.length > 1 ? "s" : ""} uploaded`);
      qc.invalidateQueries({ queryKey: ["admin", "media"] });
    }
    return done;
  }
  return { upload, busy };
}

/** Modal to pick one (or several) images from the library, or upload new ones. */
export function MediaPickerModal({ open, onClose, onPick, multiple }: { open: boolean; onClose: () => void; onPick: (urls: string[]) => void; multiple?: boolean }) {
  const { data: media = [], isLoading } = useMediaLibrary();
  const { upload, busy } = useUploader();
  const [selected, setSelected] = useState<string[]>([]);
  const [filter, setFilter] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const visible = media.filter((m) => !filter || m.filename.toLowerCase().includes(filter.toLowerCase()) || m.alt.toLowerCase().includes(filter.toLowerCase()));

  function toggle(url: string) {
    if (!multiple) {
      onPick([url]);
      onClose();
      return;
    }
    setSelected((s) => (s.includes(url) ? s.filter((u) => u !== url) : [...s, url]));
  }

  async function onFiles(files: File[]) {
    if (!files.length) return;
    const done = await upload(files);
    if (!done.length) return;
    if (!multiple) {
      onPick([done[0].url]);
      onClose();
    } else setSelected((s) => [...s, ...done.map((d) => d.url)]);
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        setSelected([]);
        onClose();
      }}
      title={multiple ? "Choose images" : "Choose an image"}
      wide
      footer={
        multiple ? (
          <>
            <span className="mr-auto self-center text-xs text-muted-foreground">{selected.length} selected</span>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!selected.length}
              onClick={() => {
                onPick(selected);
                setSelected([]);
                onClose();
              }}
            >
              Add {selected.length || ""} image{selected.length === 1 ? "" : "s"}
            </button>
          </>
        ) : undefined
      }
    >
      <div className="mb-4 flex flex-wrap gap-2">
        <input className="admin-input max-w-xs" placeholder="Search images…" value={filter} onChange={(e) => setFilter(e.target.value)} />
        <button type="button" className="btn btn-primary" onClick={() => fileRef.current?.click()} disabled={busy}>
          {busy ? <Spinner /> : <Upload className="h-4 w-4" />} Upload new
        </button>
        <input ref={fileRef} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          onFiles(files);
        }} />
      </div>
      {isLoading ? (
        <div className="py-10 text-center text-sm text-muted-foreground"><Spinner className="mx-auto" /></div>
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
          {visible.map((m) => {
            const isSel = selected.includes(m.url);
            return (
              <button key={m.id} type="button" onClick={() => toggle(m.url)} className={cn("group relative aspect-square overflow-hidden rounded border-2 bg-secondary", isSel ? "border-earth" : "border-transparent hover:border-border")} title={m.filename}>
                <img src={m.url} alt={m.alt || m.filename} className="h-full w-full object-cover" loading="lazy" />
                {isSel && (
                  <span className="absolute right-1 top-1 rounded-full bg-earth p-0.5 text-white"><Check className="h-3.5 w-3.5" /></span>
                )}
                <span className="absolute inset-x-0 bottom-0 truncate bg-black/55 px-1.5 py-0.5 text-left text-[0.65rem] text-white opacity-0 transition-opacity group-hover:opacity-100">{m.filename}</span>
              </button>
            );
          })}
        </div>
      )}
    </Modal>
  );
}

/** Single image field: preview + choose / upload / remove. */
export function ImageField({ value, onChange, aspect = "aspect-[16/10]", allowClear = true }: { value: string | null | undefined; onChange: (url: string | null) => void; aspect?: string; allowClear?: boolean }) {
  const [open, setOpen] = useState(false);
  const { upload, busy } = useUploader();
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <div>
      <div className={cn("relative w-full max-w-sm overflow-hidden rounded border border-border bg-secondary", aspect)}>
        {value ? (
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">No image</div>
        )}
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70"><Spinner /></div>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpen(true)}>
          <ImagePlus className="h-3.5 w-3.5" /> Choose from library
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()} disabled={busy}>
          <Upload className="h-3.5 w-3.5" /> Upload
        </button>
        {allowClear && value && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange(null)}>
            <X className="h-3.5 w-3.5" /> Remove
          </button>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => {
        const f = Array.from(e.target.files ?? []);
        e.target.value = "";
        if (!f.length) return;
        const [m] = await upload(f);
        if (m) onChange(m.url);
      }} />
      <MediaPickerModal open={open} onClose={() => setOpen(false)} onPick={(urls) => onChange(urls[0] ?? null)} />
    </div>
  );
}
