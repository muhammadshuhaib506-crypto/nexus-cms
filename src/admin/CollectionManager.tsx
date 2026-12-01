import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { cn, errorMessage } from "@/lib/utils";
import { ConfirmModal, Empty, ErrorBox, Field, Loading, Modal, PageHeader, Spinner, TextArea, TextInput, Toggle } from "./ui";
import { ImageField } from "./ImagePicker";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any> & { id: string; sort_order: number };

export type FieldDef = {
  key: string;
  label: string;
  type: "text" | "textarea" | "image" | "toggle" | "select";
  required?: boolean;
  hint?: string;
  rows?: number;
  options?: { value: string; label: string }[];
  maxLength?: number;
};

export type CollectionConfig = {
  table: string;
  title: string;
  description?: string;
  itemLabel: string;
  fields: FieldDef[];
  imageKey?: string;
  titleKey: string;
  subtitleKey?: string;
  activeKey?: string;
  filter?: { column: string; value: string };
  defaults?: Record<string, any>;
  hideHeader?: boolean;
};

export function invalidateTable(qc: ReturnType<typeof useQueryClient>, table: string) {
  qc.invalidateQueries({ queryKey: [table] });
  qc.invalidateQueries({ queryKey: ["admin", table] });
  qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
}

export function CollectionManager({ config }: { config: CollectionConfig }) {
  const qc = useQueryClient();
  const key = ["admin", config.table, config.filter?.value ?? "all"];
  const { data: rows = [], isLoading, error } = useQuery({
    queryKey: key,
    queryFn: async () => {
      let q = supabase.from(config.table).select("*").order("sort_order").order("created_at");
      if (config.filter) q = q.eq(config.filter.column, config.filter.value);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return data as Row[];
    },
  });
  const [editing, setEditing] = useState<Partial<Row> | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);

  const save = useMutation({
    mutationFn: async (row: Partial<Row>) => {
      for (const f of config.fields) {
        if (f.required && !String(row[f.key] ?? "").trim()) throw new Error(`${f.label} is required.`);
        if (f.maxLength && String(row[f.key] ?? "").length > f.maxLength) throw new Error(`${f.label} must be under ${f.maxLength} characters.`);
      }
      const payload: Record<string, any> = {};
      for (const f of config.fields) payload[f.key] = typeof row[f.key] === "string" ? row[f.key].trim() : row[f.key];
      if (row.id) {
        const { error } = await supabase.from(config.table).update(payload).eq("id", row.id);
        if (error) throw new Error(error.message);
      } else {
        const max = rows.reduce((m, r) => Math.max(m, r.sort_order), -1);
        const { error } = await supabase.from(config.table).insert({ ...config.defaults, ...(config.filter ? { [config.filter.column]: config.filter.value } : {}), ...payload, sort_order: max + 1 });
        if (error) throw new Error(error.message);
      }
    },
    onSuccess: () => {
      toast.success(`${config.itemLabel} saved`);
      setEditing(null);
      invalidateTable(qc, config.table);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const remove = useMutation({
    mutationFn: async (row: Row) => {
      const { error } = await supabase.from(config.table).delete().eq("id", row.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success(`${config.itemLabel} deleted`);
      setDeleting(null);
      invalidateTable(qc, config.table);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const patch = useMutation({
    mutationFn: async ({ id, values }: { id: string; values: Record<string, any> }) => {
      const { error } = await supabase.from(config.table).update(values).eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidateTable(qc, config.table),
    onError: (e) => toast.error(errorMessage(e)),
  });

  const move = useMutation({
    mutationFn: async ({ index, dir }: { index: number; dir: -1 | 1 }) => {
      const reordered = [...rows];
      const [item] = reordered.splice(index, 1);
      reordered.splice(index + dir, 0, item);
      await Promise.all(
        reordered.map((r, i) => (r.sort_order === i ? null : supabase.from(config.table).update({ sort_order: i }).eq("id", r.id))).filter(Boolean),
      );
    },
    onSuccess: () => invalidateTable(qc, config.table),
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <div>
      {!config.hideHeader && (
        <PageHeader
          title={config.title}
          description={config.description}
          actions={
            <button type="button" className="btn btn-primary" onClick={() => setEditing({ ...config.defaults })}>
              <Plus className="h-4 w-4" /> Add {config.itemLabel.toLowerCase()}
            </button>
          }
        />
      )}
      {config.hideHeader && (
        <div className="mb-3 flex justify-end">
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing({ ...config.defaults })}>
            <Plus className="h-4 w-4" /> Add {config.itemLabel.toLowerCase()}
          </button>
        </div>
      )}
      <ErrorBox error={error} />
      {isLoading ? (
        <Loading />
      ) : rows.length === 0 ? (
        <Empty>No {config.itemLabel.toLowerCase()}s yet.</Empty>
      ) : (
        <ul className="admin-card divide-y divide-border">
          {rows.map((r, i) => {
            const active = config.activeKey ? Boolean(r[config.activeKey]) : true;
            return (
              <li key={r.id} className={cn("flex items-center gap-3 p-3 sm:gap-4", !active && "opacity-55")}>
                <div className="flex flex-col">
                  <button type="button" className="btn btn-ghost p-1" disabled={i === 0 || move.isPending} onClick={() => move.mutate({ index: i, dir: -1 })} aria-label="Move up">
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" className="btn btn-ghost p-1" disabled={i === rows.length - 1 || move.isPending} onClick={() => move.mutate({ index: i, dir: 1 })} aria-label="Move down">
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
                {config.imageKey && (
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded bg-secondary">
                    {r[config.imageKey] && <img src={r[config.imageKey]} alt="" className="h-full w-full object-cover" loading="lazy" />}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{String(r[config.titleKey] ?? "").replace(/\n/g, " ") || "(untitled)"}</p>
                  {config.subtitleKey && <p className="line-clamp-1 text-xs text-muted-foreground">{r[config.subtitleKey]}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {config.activeKey && (
                    <button type="button" className="btn btn-ghost btn-sm" title={active ? "Visible — click to hide" : "Hidden — click to show"} onClick={() => patch.mutate({ id: r.id, values: { [config.activeKey!]: !active } })}>
                      {active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </button>
                  )}
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(r)} aria-label="Edit">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm text-destructive" onClick={() => setDeleting(r)} aria-label="Delete">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? `Edit ${config.itemLabel.toLowerCase()}` : `New ${config.itemLabel.toLowerCase()}`}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
            <button type="button" className="btn btn-primary" disabled={save.isPending} onClick={() => editing && save.mutate(editing)}>
              {save.isPending && <Spinner />} Save
            </button>
          </>
        }
      >
        {editing && (
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate(editing);
            }}
          >
            {config.fields.map((f) => (
              <FieldEditor key={f.key} def={f} value={editing[f.key]} onChange={(v) => setEditing((cur) => ({ ...cur!, [f.key]: v }))} />
            ))}
          </form>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(deleting)}
        title={`Delete ${config.itemLabel.toLowerCase()}?`}
        message={<>“{String(deleting?.[config.titleKey] ?? "").replace(/\n/g, " ")}” will be removed from the website. This cannot be undone.</>}
        busy={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting)}
      />
    </div>
  );
}

function FieldEditor({ def, value, onChange }: { def: FieldDef; value: any; onChange: (v: any) => void }) {
  const label = def.required ? `${def.label} *` : def.label;
  switch (def.type) {
    case "textarea":
      return <Field label={label} hint={def.hint}><TextArea value={value} onChange={onChange} rows={def.rows ?? 4} maxLength={def.maxLength} /></Field>;
    case "image":
      return <Field label={label} hint={def.hint}><ImageField value={value} onChange={onChange} /></Field>;
    case "toggle":
      return <Toggle checked={Boolean(value)} onChange={onChange} label={def.label} />;
    case "select":
      return (
        <Field label={label} hint={def.hint}>
          <select className="admin-input" value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
            {def.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </Field>
      );
    default:
      return <Field label={label} hint={def.hint}><TextInput value={value} onChange={onChange} maxLength={def.maxLength} /></Field>;
  }
}
