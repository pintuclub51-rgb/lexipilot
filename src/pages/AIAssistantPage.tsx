import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import DashboardLayout from "@/components/DashboardLayout";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Bot, Send, FileText, MessageSquare, Scale, Loader2 } from "lucide-react";

type Msg = { role: "user" | "assistant"; content: string };

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/legal-ai`;

const suggestions = [
  { icon: FileText, label: "Draft Legal Notice", desc: "Generate a legal notice for non-payment or breach", action: "draft_notice" },
  { icon: MessageSquare, label: "GST Reply Template", desc: "Create a reply to GST department notice", action: "gst_reply" },
  { icon: Scale, label: "Summarize Case Notes", desc: "Get an AI summary of case proceedings", action: "summarize" },
];

async function streamChat({ messages, action, onDelta, onDone, onError }: {
  messages: Msg[]; action?: string; onDelta: (t: string) => void; onDone: () => void; onError: (e: string) => void;
}) {
  const resp = await fetch(CHAT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
    body: JSON.stringify({ messages, action }),
  });

  if (!resp.ok) {
    const errData = await resp.json().catch(() => ({ error: "Request failed" }));
    onError(errData.error || "Request failed");
    return;
  }

  if (!resp.body) { onError("No response body"); return; }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });

    let idx: number;
    while ((idx = buf.indexOf("\n")) !== -1) {
      let line = buf.slice(0, idx);
      buf = buf.slice(idx + 1);
      if (line.endsWith("\r")) line = line.slice(0, -1);
      if (!line.startsWith("data: ")) continue;
      const json = line.slice(6).trim();
      if (json === "[DONE]") { onDone(); return; }
      try {
        const parsed = JSON.parse(json);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) onDelta(content);
      } catch { /* partial */ }
    }
  }
  onDone();
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentAction, setCurrentAction] = useState<string | undefined>();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = async (text: string, action?: string) => {
    if (!text.trim()) return;
    const userMsg: Msg = { role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    let soFar = "";
    const upsert = (chunk: string) => {
      soFar += chunk;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") {
          return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: soFar } : m);
        }
        return [...prev, { role: "assistant", content: soFar }];
      });
    };

    try {
      await streamChat({
        messages: newMessages,
        action: action || currentAction,
        onDelta: upsert,
        onDone: () => setIsLoading(false),
        onError: (e) => {
          setMessages((prev) => [...prev, { role: "assistant", content: `⚠️ Error: ${e}` }]);
          setIsLoading(false);
        },
      });
    } catch {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <PageHeader title="AI Legal Assistant" description="Draft legal notices, generate GST replies, and summarize cases with AI." />

      {messages.length === 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {suggestions.map((s) => (
            <button
              key={s.label}
              className="stat-card text-left flex items-start gap-3 hover:border-primary/30"
              onClick={() => {
                setCurrentAction(s.action);
                send(s.desc, s.action);
              }}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <s.icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{s.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.desc}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      <div className="bg-card border border-border rounded-lg overflow-hidden max-w-3xl" style={{ boxShadow: "var(--shadow-card)" }}>
        <div className="h-[400px] overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Bot className="h-7 w-7" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground">SoluGrow AI</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Draft notices, generate compliance replies, or summarize case notes instantly.
                </p>
              </div>
            </div>
          ) : (
            messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-lg px-4 py-2.5 text-sm ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                }`}>
                  {m.role === "assistant" ? (
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                  ) : m.content}
                </div>
              </div>
            ))
          )}
          {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-lg px-4 py-2.5">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
        <div className="border-t border-border p-4 flex gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
            placeholder="Ask the AI assistant anything..."
            className="flex-1 bg-muted/50 rounded-lg px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground border-0 outline-none focus:ring-2 focus:ring-primary/20"
            disabled={isLoading}
          />
          <Button size="sm" disabled={!input.trim() || isLoading} onClick={() => send(input)}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
