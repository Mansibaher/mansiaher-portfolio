"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { answer } from "@/data/chatKnowledge";

/** Fired by the dot (WalkingGuide) to open or close the chat. */
export const CHAT_TOGGLE = "chat-toggle";

const SUGGESTIONS = ["What has Mansi built?", "What's Mansi's backend experience?", "How can I reach Mansi?"];

export function Chat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const toggle = () => setOpen((o) => !o);
    window.addEventListener(CHAT_TOGGLE, toggle);
    return () => window.removeEventListener(CHAT_TOGGLE, toggle);
  }, []);

  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    log.current?.scrollTo(0, log.current.scrollHeight);
  }, [messages]);

  const ask = (question: string) => {
    const q = question.trim();
    if (!q) return;
    setMessages((m) => [...m, { role: "user", content: q }, { role: "assistant", content: answer(q) }]);
    setDraft("");
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(draft);
  };

  if (!open) return null;
  return (
    <section className="c-chat" role="dialog" aria-label="Ask about Mansi" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <header className="c-chat__head">
        <p>
          <strong>Ask about Mansi</strong>
          <span>Automatic answers about projects, experience and skills.</span>
        </p>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close chat">
          ×
        </button>
      </header>
      <div ref={log} className="c-chat__log" aria-live="polite">
        {!messages.length && (
          <div className="c-chat__start">
            <p>Hi! I can answer questions about Mansi&apos;s projects, experience and skills.</p>
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => ask(s)}>
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <p key={i} className={`c-chat__msg is-${m.role}`}>
            {m.content}
          </p>
        ))}
      </div>
      <form className="c-chat__form" onSubmit={submit}>
        <input ref={input} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={500} placeholder="Type a question" aria-label="Your question" />
        <button type="submit" disabled={!draft.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}
