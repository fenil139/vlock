"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageSquare, Plus, Send } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Skeleton, EmptyState } from "@/components/ui/Feedback";
import { formatDateTime } from "@/lib/utils";

type Convo = { id: string; subject: string; clientName?: string | null; projectTitle?: string | null; updatedAt?: string | Date | null };
type Msg = { id: string; body: string; senderId: string; senderName?: string | null; senderRole?: string | null; createdAt?: string | Date | null };

export default function AdminMessagesPage() {
  const { toast } = useToast();
  const [convos, setConvos] = useState<Convo[] | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [thread, setThread] = useState<Msg[] | null>(null);
  const [draft, setDraft] = useState("");
  const [clients, setClients] = useState<Array<{ id: string; name: string }>>([]);
  const [projects, setProjects] = useState<Array<{ id: string; title: string }>>([]);
  const [newOpen, setNewOpen] = useState(false);
  const [newForm, setNewForm] = useState({ clientId: "", projectId: "", subject: "", body: "" });
  const [busy, setBusy] = useState(false);

  const loadConvos = useCallback(async () => {
    const res = await fetch("/api/admin/messages", { cache: "no-store" });
    const data = await res.json();
    setConvos(data.conversations ?? []);
  }, []);

  useEffect(() => {
    loadConvos();
    Promise.all([
      fetch("/api/admin/clients").then((r) => r.json()),
      fetch("/api/admin/projects?pageSize=100").then((r) => r.json()),
    ]).then(([c, p]) => {
      setClients(c.clients ?? []);
      setProjects(p.projects ?? []);
    });
  }, [loadConvos]);

  const openThread = useCallback(async (id: string) => {
    setActive(id);
    const res = await fetch(`/api/admin/messages/${id}`, { cache: "no-store" });
    const data = await res.json();
    setThread(data.messages ?? []);
  }, []);

  const send = async () => {
    if (!active || !draft.trim()) return;
    const res = await fetch(`/api/admin/messages/${active}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: draft.trim() }),
    });
    if (res.ok) {
      setDraft("");
      openThread(active);
      loadConvos();
    } else {
      toast("error", "Could not send message.");
    }
  };

  const startConvo = async () => {
    if (!newForm.clientId) return toast("error", "Select a client.");
    if (newForm.subject.trim().length < 2) return toast("error", "Enter a subject.");
    if (newForm.body.trim().length < 1) return toast("error", "Write a message.");
    setBusy(true);
    const res = await fetch("/api/admin/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newForm, projectId: newForm.projectId || null }),
    });
    setBusy(false);
    if (res.ok) {
      const data = await res.json();
      toast("success", "Conversation started.");
      setNewOpen(false);
      setNewForm({ clientId: "", projectId: "", subject: "", body: "" });
      loadConvos();
      openThread(data.conversation.id);
    } else {
      toast("error", "Could not start conversation.");
    }
  };

  return (
    <div className="p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Studio Inbox</p>
          <h1 className="serif-display text-4xl text-ink">Messages</h1>
          <p className="mt-2 text-sm text-ink-muted">Secure direct messaging with clients. Each client only sees their own conversations.</p>
        </div>
        <Button onClick={() => setNewOpen(true)}><Plus className="h-4 w-4" aria-hidden /> New Conversation</Button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card overflow-hidden rounded-lg lg:col-span-1">
          <div className="border-b border-line px-4 py-3 text-xs font-semibold uppercase tracking-wider text-ink-faint">Conversations</div>
          {!convos && <div className="space-y-2 p-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>}
          {convos && convos.length === 0 && (
            <div className="p-4"><EmptyState title="No conversations yet" description="Start one to message a client." /></div>
          )}
          {convos && convos.length > 0 && (
            <ul className="max-h-[62vh] divide-y divide-line-soft overflow-y-auto">
              {convos.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => openThread(c.id)}
                    className={`w-full px-4 py-3 text-left transition-colors ${active === c.id ? "bg-accent-wash/60" : "hover:bg-surface-muted"}`}
                  >
                    <p className="truncate text-sm font-semibold text-ink">{c.subject}</p>
                    <p className="truncate text-xs text-ink-faint">
                      {c.clientName ?? "Client"} {c.projectTitle ? `· ${c.projectTitle}` : ""}
                    </p>
                    {c.updatedAt && <p className="mt-1 text-[10px] text-ink-faint">{formatDateTime(c.updatedAt)}</p>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card flex flex-col rounded-lg lg:col-span-2">
          {!active ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 py-20 text-center">
              <MessageSquare className="h-8 w-8 text-ink-faint" aria-hidden />
              <p className="text-sm text-ink-muted">Select a conversation to view messages.</p>
            </div>
          ) : (
            <>
              <div className="border-b border-line px-5 py-4">
                <p className="text-sm font-semibold text-ink">{convos?.find((c) => c.id === active)?.subject}</p>
              </div>
              <div className="flex-1 space-y-4 overflow-y-auto p-5" style={{ maxHeight: "52vh" }}>
                {!thread && <Skeleton className="h-40 w-full" />}
                {thread?.map((m) => {
                  const staff = m.senderRole !== "CLIENT";
                  return (
                    <div key={m.id} className={`flex ${staff ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[78%] rounded-lg px-4 py-3 ${staff ? "bg-ink text-background" : "border border-line bg-surface-muted"}`}>
                        <p className={`mb-1 text-[10px] font-semibold uppercase tracking-wider ${staff ? "text-background/60" : "text-ink-faint"}`}>
                          {staff ? "VLOCK STUDIO" : m.senderName ?? "Client"}
                        </p>
                        <p className="whitespace-pre-line text-sm leading-relaxed">{m.body}</p>
                        <p className={`mt-1.5 text-[10px] ${staff ? "text-background/50" : "text-ink-faint"}`}>{formatDateTime(m.createdAt)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="border-t border-line p-4">
                <div className="flex gap-3">
                  <Textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Reply to the client…"
                    className="min-h-[60px]"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        send();
                      }
                    }}
                  />
                  <Button onClick={send} disabled={!draft.trim()} aria-label="Send message" className="self-end">
                    <Send className="h-4 w-4" aria-hidden />
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="New Conversation" size="md">
        <div className="space-y-4">
          <Field label="Client" required>
            <Select value={newForm.clientId} onChange={(e) => setNewForm((f) => ({ ...f, clientId: e.target.value }))}>
              <option value="">Select client…</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="Project">
            <Select value={newForm.projectId} onChange={(e) => setNewForm((f) => ({ ...f, projectId: e.target.value }))}>
              <option value="">No project</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </Select>
          </Field>
          <Field label="Subject" required>
            <Input value={newForm.subject} onChange={(e) => setNewForm((f) => ({ ...f, subject: e.target.value }))} placeholder="Stone selection" />
          </Field>
          <Field label="First Message" required>
            <Textarea value={newForm.body} onChange={(e) => setNewForm((f) => ({ ...f, body: e.target.value }))} placeholder="Write your opening message…" />
          </Field>
          <div className="flex justify-end gap-3 border-t border-line pt-4">
            <Button variant="ghost" onClick={() => setNewOpen(false)}>Cancel</Button>
            <Button onClick={startConvo} loading={busy} disabled={busy}>{busy ? "Starting…" : "Start Conversation"}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
