"use client";

/**
 * Harvest Assistant chat UI (plan 10) — the browser side of
 * POST /api/ai/assistant.
 *
 * Contract with the backend:
 *  - request  { message } (1–2000 chars, mirrored client-side below),
 *  - response { success: true, reply },
 *  - errors   { success: false, message } surfaced verbatim via Sonner —
 *    the server already maps quota (429), misconfiguration (503) and
 *    provider outages (502) to friendly, jargon-free text.
 *
 * The Gemini key never touches this file: the request goes through
 * src/lib/api.ts to our own Express API (R5).
 *
 * Auth: the endpoint requires verifyToken + verifyUser, so anonymous
 * visitors get an honest "sign in first" panel with the return path
 * preserved (?redirect=/ai).
 */
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors the server's requireString(..., { max: 2000 }) cap. */
const MAX_MESSAGE = 2000;

/**
 * Client-side safety net for this conversation only. The server bounds each
 * Gemini attempt (10s) and retries up to 3 times (~31s worst case), so 40s
 * guarantees this promise always settles — the thinking dots can never hang
 * forever even if the server itself becomes unreachable mid-request.
 */
const REQUEST_TIMEOUT_MS = 40_000;

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
}

/** Shown before the first question — real topics, no fabricated data. */
const SUGGESTIONS = [
  "What batches are open in Dhaka right now?",
  "Which crops are available this season?",
  "How do pre-orders and delivery work?",
] as const;

let nextId = 1; // stable keys for the message list

export function AssistantChat() {
  const { status: authStatus } = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view (user bubble or the thinking bubble).
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, sending]);

  const trimmed = draft.trim();
  const canSend = trimmed.length > 0 && trimmed.length <= MAX_MESSAGE && !sending;

  async function send(text: string) {
    if (sending) return;
    const body = text.trim();
    if (!body) return;
    if (body.length > MAX_MESSAGE) {
      toast.error(`Please keep your message under ${MAX_MESSAGE} characters.`);
      return;
    }

    setSending(true);
    setDraft("");
    setMessages((prev) => [
      ...prev,
      { id: nextId++, role: "user", text: body },
    ]);

    try {
      const data = await api.post<{ reply: string }>(
        "/ai/assistant",
        { message: body },
        { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }
      );
      setMessages((prev) => [
        ...prev,
        { id: nextId++, role: "assistant", text: data.reply },
      ]);
    } catch (err) {
      // The user's question stays visible so they can resend it; the
      // server's own friendly message explains what happened.
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Could not reach the assistant. Please try again."
      );
      if (err instanceof ApiError && err.status === 401) {
        toast.info("Please sign in again to keep chatting.");
      }
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (canSend) void send(trimmed);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends; Shift+Enter keeps the newline.
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) void send(trimmed);
    }
  }

  /* ---------------------------- auth states ---------------------------- */

  if (authStatus === "loading") {
    return (
      <div
        aria-busy
        className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-sm"
      >
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-11 w-full rounded-lg" />
      </div>
    );
  }

  if (authStatus === "anonymous") {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-2xl border border-border bg-surface px-6 py-12 text-center shadow-sm">
        <span
          aria-hidden
          className="grid size-16 place-items-center rounded-2xl bg-muted text-3xl"
        >
          🌾
        </span>
        <h2 className="text-2xl font-semibold tracking-tight text-heading">
          Sign in to chat with the Harvest Assistant
        </h2>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          The assistant answers questions about real crops, open batches,
          prices and delivery — it needs your account so we can keep the
          free tier fair (10 questions per minute).
        </p>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Button
            href={`/login?redirect=${encodeURIComponent("/ai")}`}
            variant="primary"
            size="md"
          >
            Sign in
          </Button>
          <Button href="/register" variant="outline" size="md">
            Create account
          </Button>
        </div>
      </div>
    );
  }

  /* ------------------------------ chat -------------------------------- */

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
        <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Harvest Assistant
        </p>
        <p className="text-xs text-muted-foreground">
          Live marketplace data · 10 questions/min
        </p>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        aria-live="polite"
        className="flex max-h-[min(60vh,560px)] min-h-64 flex-col gap-3 overflow-y-auto pr-1"
      >
        {messages.length === 0 && !sending && (
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <span
              aria-hidden
              className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-2xl"
            >
              🤖
            </span>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Ask about open harvest batches, crops, districts, prices,
              ordering or delivery. Answers come from this platform&apos;s
              live data — never invented listings.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void send(s)}
                  className="rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={
              m.role === "user"
                ? "self-end max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground sm:max-w-[70%]"
                : "self-start max-w-[90%] rounded-2xl rounded-bl-sm border border-border bg-background px-4 py-2.5 text-sm leading-relaxed text-heading sm:max-w-[75%]"
            }
          >
            <p className="whitespace-pre-wrap break-words">{m.text}</p>
          </div>
        ))}

        {sending && (
          <div
            aria-label="Assistant is thinking"
            className="self-start rounded-2xl rounded-bl-sm border border-border bg-background px-4 py-3"
          >
            <span className="flex items-center gap-1.5" aria-hidden>
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="size-1.5 animate-bounce rounded-full bg-muted-foreground/70"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </span>
          </div>
        )}
      </div>

      {/* Composer */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <div className="flex items-end gap-2">
          <label htmlFor="ai-message" className="sr-only">
            Ask the Harvest Assistant
          </label>
          <textarea
            id="ai-message"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={2}
            maxLength={MAX_MESSAGE}
            placeholder="Ask about crops, batches, prices or delivery…"
            className="min-h-11 flex-1 resize-none rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-heading placeholder:text-muted-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 focus:ring-offset-background disabled:opacity-60"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={!canSend}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary-hover px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:bg-primary disabled:pointer-events-none disabled:opacity-50"
          >
            {sending ? "…" : "Send"}
          </button>
        </div>
        <p className="flex justify-between gap-3 text-xs text-muted-foreground">
          <span>Enter to send · Shift+Enter for a new line</span>
          {draft.length > MAX_MESSAGE - 200 && (
            <span
              className={draft.length > MAX_MESSAGE ? "text-danger" : undefined}
            >
              {draft.length}/{MAX_MESSAGE}
            </span>
          )}
        </p>
      </form>
    </div>
  );
}
