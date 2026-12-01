import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Mail, Phone, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import type { Enquiry } from "@/lib/types";
import { errorMessage, telHref } from "@/lib/utils";
import { Badge, ConfirmModal, Empty, ErrorBox, Loading, PageHeader } from "../ui";

export default function EnquiriesAdmin() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<"all" | Enquiry["status"]>("all");
  const [open, setOpen] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Enquiry | null>(null);
  const { data = [], isLoading, error } = useQuery({
    queryKey: ["admin", "enquiries"],
    queryFn: async () => {
      const { data, error } = await supabase.from("enquiries").select("*").order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data as Enquiry[];
    },
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin", "enquiries"] });
    qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
  };
  const setStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Enquiry["status"] }) => {
      const { error } = await supabase.from("enquiries").update({ status }).eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: refresh,
    onError: (e) => toast.error(errorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("enquiries").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Enquiry deleted");
      setDeleting(null);
      refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const rows = data.filter((e) => filter === "all" || e.status === filter);
  const tone = { new: "blue", contacted: "amber", closed: "neutral" } as const;

  return (
    <div>
      <PageHeader title="Enquiries" description="Project enquiries submitted through the Contact page." />
      <div className="mb-4 flex gap-2">
        {(["all", "new", "contacted", "closed"] as const).map((f) => (
          <button key={f} type="button" onClick={() => setFilter(f)} className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-outline"}`}>
            {f[0].toUpperCase() + f.slice(1)} {f !== "all" && `(${data.filter((e) => e.status === f).length})`}
          </button>
        ))}
      </div>
      <ErrorBox error={error} />
      {isLoading ? (
        <Loading />
      ) : rows.length === 0 ? (
        <Empty>No enquiries here yet.</Empty>
      ) : (
        <ul className="space-y-3">
          {rows.map((e) => (
            <li key={e.id} className="admin-card">
              <button type="button" className="flex w-full flex-wrap items-center justify-between gap-2 p-4 text-left" onClick={() => setOpen(open === e.id ? null : e.id)}>
                <span>
                  <span className="block text-sm font-semibold">{e.full_name}</span>
                  <span className="text-xs text-muted-foreground">{e.project_type} · {e.project_location} · {new Date(e.created_at).toLocaleString("en-IN")}</span>
                </span>
                <Badge tone={tone[e.status]}>{e.status}</Badge>
              </button>
              {open === e.id && (
                <div className="space-y-4 border-t border-border p-4 text-sm">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <a className="flex items-center gap-2 text-earth hover:underline" href={`mailto:${e.email}`}><Mail className="h-4 w-4" />{e.email}</a>
                    <a className="flex items-center gap-2 text-earth hover:underline" href={telHref(e.phone)}><Phone className="h-4 w-4" />{e.phone}</a>
                    <span>Budget: {e.budget}{e.start_date && ` · Start: ${e.start_date}`}</span>
                  </div>
                  <p className="whitespace-pre-wrap rounded bg-secondary p-3 leading-relaxed">{e.brief}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted-foreground">Mark as:</span>
                    {(["new", "contacted", "closed"] as const).map((s) => (
                      <button key={s} type="button" disabled={e.status === s} className="btn btn-outline btn-sm" onClick={() => setStatus.mutate({ id: e.id, status: s })}>{s}</button>
                    ))}
                    <button type="button" className="btn btn-ghost btn-sm ml-auto text-destructive" onClick={() => setDeleting(e)}><Trash2 className="h-4 w-4" /> Delete</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <ConfirmModal open={Boolean(deleting)} title="Delete enquiry?" message={<>The enquiry from {deleting?.full_name} will be permanently deleted.</>} busy={remove.isPending} onClose={() => setDeleting(null)} onConfirm={() => deleting && remove.mutate(deleting.id)} />
    </div>
  );
}
