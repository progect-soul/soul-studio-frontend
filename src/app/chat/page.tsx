"use client";
import { useEffect, useRef, useState } from "react";
import type { ChatMessage } from "@/lib/types";
import { readStream } from "@/lib/stream";
import { AIInputWithLoading } from "@/components/ui/ai-input-with-loading";

// Simple UUID generator (or install uuid package)
function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [locale, setLocale] = useState<"ar"|"en">("ar");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function handleSubmit(inputValue: string) {
    if (!inputValue.trim() || busy) return;
    setBusy(true);
    setError(null);

    const userMsg: ChatMessage = { id: uuid(), role: "user", content: inputValue };
    setMessages(m => [...m, userMsg]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMsg], locale }),
      });

      // Assistant placeholder
      const assistant: ChatMessage = { id: uuid(), role: "assistant", content: "" };
      setMessages(m => [...m, assistant]);

      const contentType = res.headers.get("content-type") || "";

      if (!res.ok) {
        const detail = await res.text();
        throw new Error(detail || "Request failed");
      }

      if (res.body && !contentType.includes("application/json")) {
        const reader = res.body.getReader();
        for await (const chunk of readStream(reader)) {
          assistant.content += chunk;
          setMessages(m => [...m.slice(0, -1), assistant]);
        }
      } else {
        // Fallback to non-streaming JSON
        const data = await res.json();
        assistant.content = data?.reply ?? "";
        setMessages(m => [...m.slice(0, -1), assistant]);
      }
    } catch (e: any) {
      const msg = e?.message || "Something went wrong";
      setError(msg);
      const errAssistant: ChatMessage = { id: uuid(), role: "assistant", content: `Error: ${msg}` };
      setMessages(m => [...m, errAssistant]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col" dir={locale === "ar" ? "rtl" : "ltr"}>
      <header className="border-b sticky top-0 bg-white/80 backdrop-blur p-3 flex items-center gap-3">
        <h1 className="font-semibold">Soul Studio Chat</h1>
        <div className="ml-auto flex items-center gap-2">
          <label className="text-sm">{locale === "ar" ? "العربية" : "English"}</label>
          <button onClick={()=>setLocale(locale==="ar"?"en":"ar")} className="px-3 py-1 rounded border">
            {locale === "ar" ? "EN" : "AR"}
          </button>
        </div>
      </header>

      <section className="flex-1 max-w-3xl w-full mx-auto p-4 space-y-2">
        {messages.map((m) => (
          <div key={m.id} className={m.role === "user" ? "text-right" : "text-left"}>
            <span className={`inline-block px-4 py-2 rounded-2xl shadow ${m.role === "user" ? "bg-gray-900 text-white" : "bg-gray-100"}`}>
              {m.content || (busy && m.role === "assistant" ? "…" : null)}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </section>

      {error && (
        <div className="max-w-3xl w-full mx-auto px-4 pb-2 text-red-600 text-sm">{error}</div>
      )}

      <footer className="border-t p-3">
        <div className="max-w-3xl mx-auto">
          <AIInputWithLoading
            placeholder={locale === "ar" ? "اكتب رسالتك…" : "Type your message…"}
            onSubmit={handleSubmit}
            isLoading={busy}
          />
        </div>
      </footer>
    </main>
  );
}