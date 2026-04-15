import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Send, Loader2, Database, Bot, User, Plus } from "lucide-react";
import Markdown from "react-markdown";
import { streamChat } from "@/lib/api";
import type { ChatMessage } from "@/types";

interface ToolEvent {
  type: "call" | "result";
  tool: string;
  data: unknown;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [threadId, setThreadId] = useState<string | undefined>();
  const [toolEvents, setToolEvents] = useState<ToolEvent[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(scrollToBottom, [messages, toolEvents, scrollToBottom]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || streaming) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setStreaming(true);
    setToolEvents([]);

    // Append empty assistant message for streaming tokens
    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    const controller = new AbortController();
    abortRef.current = controller;

    await streamChat(
      text,
      threadId,
      {
        onToken(content) {
          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last.role === "assistant") {
              updated[updated.length - 1] = { ...last, content: last.content + content };
            }
            return updated;
          });
        },
        onToolCall(tool, input) {
          setToolEvents((prev) => [...prev, { type: "call", tool, data: input }]);
        },
        onToolResult(tool, result) {
          setToolEvents((prev) => [...prev, { type: "result", tool, data: result }]);
        },
        onDone(tid) {
          setThreadId(tid);
          setStreaming(false);
          setToolEvents([]);
        },
        onError(error) {
          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last.role === "assistant" && !last.content) {
              updated[updated.length - 1] = { ...last, content: `Error: ${error}` };
            }
            return updated;
          });
          setStreaming(false);
        },
      },
      controller.signal,
    );
  };

  const handleNewChat = () => {
    if (streaming) {
      abortRef.current?.abort();
      setStreaming(false);
    }
    setMessages([]);
    setThreadId(undefined);
    setToolEvents([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5" />
          <span className="font-medium">AI 健身教練</span>
          {threadId && (
            <Badge variant="secondary" className="text-xs font-mono">
              {threadId.slice(0, 8)}
            </Badge>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={handleNewChat}>
          <Plus className="h-4 w-4 mr-1" />
          新對話
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-2">
            <Bot className="h-12 w-12" />
            <p className="text-lg">你好！我是你的 AI 健身教練</p>
            <p className="text-sm">問我任何關於訓練、體態或健身計畫的問題</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
            {msg.role === "assistant" && (
              <div className="shrink-0 h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                <Bot className="h-4 w-4" />
              </div>
            )}
            <Card
              className={`max-w-[75%] px-4 py-3 ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-card"
              }`}
            >
              {msg.role === "assistant" ? (
                <div className="prose prose-sm dark:prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                  <Markdown>{msg.content || "\u200B"}</Markdown>
                </div>
              ) : (
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              )}
            </Card>
            {msg.role === "user" && (
              <div className="shrink-0 h-8 w-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center">
                <User className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}

        {/* Tool call indicators */}
        {toolEvents.length > 0 && (
          <div className="flex gap-3">
            <div className="shrink-0 h-8 w-8" />
            <div className="space-y-1">
              {toolEvents.map((evt, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Database className="h-3 w-3" />
                  <span>
                    {evt.type === "call"
                      ? `查詢 ${evt.tool}...`
                      : `${evt.tool} 完成`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {streaming && toolEvents.length === 0 && messages[messages.length - 1]?.content === "" && (
          <div className="flex gap-3">
            <div className="shrink-0 h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
              <Bot className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              思考中...
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t p-4 shrink-0">
        <div className="flex gap-2 max-w-3xl mx-auto">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="輸入你的問題... (Enter 送出, Shift+Enter 換行)"
            rows={1}
            className="resize-none min-h-10 max-h-32"
            disabled={streaming}
          />
          <Button onClick={handleSend} disabled={!input.trim() || streaming} size="icon" className="shrink-0">
            {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
