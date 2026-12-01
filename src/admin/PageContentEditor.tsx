import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ExternalLink, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { errorMessage } from "@/lib/utils";
import { ErrorBox, Field, Loading, PageHeader, Spinner, TextArea, TextInput, Toggle } from "./ui";
import { ImageField, MediaPickerModal } from "./ImagePicker";
import type { PField, PageSchema } from "./pageSchemas";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Obj = Record<string, any>;

export function usePageRow(key: string) {
  return useQuery({
    queryKey: ["admin", "page_content", key],
    queryFn: async () => {
      const { data, error } = await supabase.from("page_content").select("content").eq("key", key).maybeSingle();
      if (error) throw new Error(error.message);
      return (data?.content ?? {}) as Obj;
    },
  });
}

export function useSavePage(key: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (content: Obj) => {
      const { error } = await supabase.from("page_content").upsert({ key, content }, { onConflict: "key" });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Changes published");
      qc.invalidateQueries({ queryKey: ["page_content"] });
      qc.invalidateQueries({ queryKey: ["admin", "page_content", key] });
      qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
}

export function PageContentEditor({ schema, embedded }: { schema: PageSchema; embedded?: boolean }) {
  const { data, isLoading, error } = usePageRow(schema.key);
  const save = useSavePage(schema.key);
  const [draft, setDraft] = useState<Obj | null>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (data) {
      setDraft(structuredClone(data));
      setDirty(false);
    }
  }, [data]);

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const update = (k: string, v: any) => {
    setDraft((d) => ({ ...(d ?? {}), [k]: v }));
    setDirty(true);
  };

  const actions = (
    <>
      <a href={schema.publicPath} target="_blank" rel="noreferrer" className="btn btn-outline">
        <ExternalLink className="h-4 w-4" /> View page
      </a>
      <button type="button" className="btn btn-primary" disabled={!dirty || save.isPending} onClick={() => draft && save.mutate(draft, { onSuccess: () => setDirty(false) })}>
        {save.isPending && <Spinner />} {dirty ? "Save & publish" : "Saved"}
      </button>
    </>
  );

  return (
    <div>
      {embedded ? <div className="mb-4 flex flex-wrap justify-end gap-2">{actions}</div> : <PageHeader title={schema.title} description={schema.description} actions={actions} />}
      <ErrorBox error={error} />
      {isLoading || !draft ? (
        <Loading />
      ) : (
        <div className="space-y-6">
          {schema.sections.map((sec) => (
            <section key={sec.title} className="admin-card p-5 md:p-6">
              <h2 className="mb-5 font-display text-2xl">{sec.title}</h2>
              <div className="space-y-5">
                {sec.fields.map((f) => (
                  <PFieldEditor key={f.key} field={f} value={draft[f.key]} onChange={(v) => update(f.key, v)} />
                ))}
              </div>
            </section>
          ))}
          {dirty && (
            <div className="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-lg border border-earth/40 bg-background/95 p-3 shadow-lg backdrop-blur">
              <span className="text-sm text-muted-foreground">You have unsaved changes.</span>
              <button type="button" className="btn btn-primary" disabled={save.isPending} onClick={() => save.mutate(draft, { onSuccess: () => setDirty(false) })}>
                {save.isPending && <Spinner />} Save & publish
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function PFieldEditor({ field, value, onChange }: { field: PField; value: any; onChange: (v: any) => void }) {
  switch (field.type) {
    case "text":
      return <Field label={field.label} hint={field.hint}><TextInput value={value} onChange={onChange} /></Field>;
    case "textarea":
      return <Field label={field.label} hint={field.hint}><TextArea value={value} onChange={onChange} rows={field.rows ?? 4} /></Field>;
    case "image":
      return <Field label={field.label} hint={field.hint}><ImageField value={value} onChange={onChange} /></Field>;
    case "toggle":
      return <Toggle checked={value !== false} onChange={onChange} label={field.label} />;
    case "group":
      return (
        <fieldset className="rounded border border-border p-4">
          <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-earth">{field.label}</legend>
          {field.hint && <p className="mb-3 text-xs text-muted-foreground">{field.hint}</p>}
          <div className="space-y-4">
            {field.fields.map((sf) => (
              <PFieldEditor key={sf.key} field={sf} value={(value ?? {})[sf.key]} onChange={(v) => onChange({ ...(value ?? {}), [sf.key]: v })} />
            ))}
          </div>
        </fieldset>
      );
    case "stringlist":
      return <StringList label={field.label} hint={field.hint} value={value ?? []} onChange={onChange} />;
    case "images":
      return <ImageList label={field.label} hint={field.hint} value={value ?? []} onChange={onChange} />;
    case "objlist":
      return <ObjList field={field} value={value ?? []} onChange={onChange} />;
  }
}

function moveItem<T>(arr: T[], i: number, dir: -1 | 1): T[] {
  const next = [...arr];
  const [x] = next.splice(i, 1);
  next.splice(i + dir, 0, x);
  return next;
}

function ReorderButtons({ i, n, onMove }: { i: number; n: number; onMove: (dir: -1 | 1) => void }) {
  return (
    <span className="flex shrink-0">
      <button type="button" className="btn btn-ghost p-1" disabled={i === 0} onClick={() => onMove(-1)} aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
      <button type="button" className="btn btn-ghost p-1" disabled={i === n - 1} onClick={() => onMove(1)} aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
    </span>
  );
}

function StringList({ label, hint, value, onChange }: { label: string; hint?: string; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <Field label={label} hint={hint}>
      <div className="space-y-2">
        {value.map((s, i) => (
          <div key={i} className="flex items-center gap-1">
            <ReorderButtons i={i} n={value.length} onMove={(d) => onChange(moveItem(value, i, d))} />
            <input className="admin-input" value={s} onChange={(e) => onChange(value.map((x, k) => (k === i ? e.target.value : x)))} />
            <button type="button" className="btn btn-ghost btn-sm text-destructive" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        <button type="button" className="btn btn-outline btn-sm" onClick={() => onChange([...value, ""])}><Plus className="h-3.5 w-3.5" /> Add</button>
      </div>
    </Field>
  );
}

function ImageList({ label, hint, value, onChange }: { label: string; hint?: string; value: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Field label={label} hint={hint}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {value.map((u, i) => (
          <div key={u + i} className="group relative aspect-[4/3] overflow-hidden rounded border border-border bg-secondary">
            <img src={u} alt="" className="h-full w-full object-cover" />
            <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 text-[0.65rem] text-white">{i + 1}</span>
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/55 p-0.5 text-white">
              <span className="flex">
                <button type="button" className="p-1 disabled:opacity-40" disabled={i === 0} onClick={() => onChange(moveItem(value, i, -1))} aria-label="Move left"><ArrowUp className="h-3.5 w-3.5 -rotate-90" /></button>
                <button type="button" className="p-1 disabled:opacity-40" disabled={i === value.length - 1} onClick={() => onChange(moveItem(value, i, 1))} aria-label="Move right"><ArrowDown className="h-3.5 w-3.5 -rotate-90" /></button>
              </span>
              <button type="button" className="p-1" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Remove"><X className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => setOpen(true)} className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded border border-dashed border-border text-xs text-muted-foreground hover:border-earth hover:text-earth">
          <ImagePlus className="h-5 w-5" /> Add images
        </button>
      </div>
      <MediaPickerModal open={open} multiple onClose={() => setOpen(false)} onPick={(urls) => onChange([...value, ...urls])} />
    </Field>
  );
}

function ObjList({ field, value, onChange }: { field: Extract<PField, { type: "objlist" }>; value: Obj[]; onChange: (v: Obj[]) => void }) {
  return (
    <Field label={field.label} hint={field.hint}>
      <div className="space-y-3">
        {value.map((item, i) => (
          <div key={i} className="rounded border border-border bg-secondary/40 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{field.itemLabel} {i + 1}</span>
              <span className="flex items-center">
                <ReorderButtons i={i} n={value.length} onMove={(d) => onChange(moveItem(value, i, d))} />
                <button type="button" className="btn btn-ghost btn-sm text-destructive" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
              </span>
            </div>
            <div className="space-y-3">
              {field.fields.map((sf) => (
                <PFieldEditor key={sf.key} field={sf} value={item[sf.key]} onChange={(v) => onChange(value.map((x, k) => (k === i ? { ...x, [sf.key]: v } : x)))} />
              ))}
            </div>
          </div>
        ))}
        <button type="button" className="btn btn-outline btn-sm" onClick={() => onChange([...value, {}])}><Plus className="h-3.5 w-3.5" /> Add {field.itemLabel.toLowerCase()}</button>
      </div>
    </Field>
  );
}
