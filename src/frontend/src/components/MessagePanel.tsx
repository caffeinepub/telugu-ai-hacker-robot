import { ScrollArea } from "@/components/ui/scroll-area";
import { useEffect, useRef } from "react";
import { type Message, Sender } from "../backend.d";

interface MessagePanelProps {
  messages: Message[];
  isLoading: boolean;
}

function formatTime(timestamp: bigint): string {
  const ms = Number(timestamp / 1_000_000n);
  const d = new Date(ms);
  return d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

interface MessageBubbleProps {
  message: Message;
  isNew: boolean;
}

function MessageBubble({ message, isNew }: MessageBubbleProps) {
  const isUser = message.sender === Sender.user;

  return (
    <div
      className={`flex flex-col gap-0.5 ${isUser ? "items-end" : "items-start"}`}
    >
      {/* Prefix label */}
      <div
        className="font-mono text-xs"
        style={{ color: "oklch(0.45 0.12 142)" }}
      >
        {isUser ? "USER // " : "ROBOT // "}
        <span style={{ color: "oklch(0.35 0.1 142)", fontSize: "0.65rem" }}>
          {formatTime(message.timestamp)}
        </span>
      </div>

      {/* Message content */}
      <div
        className={`${isUser ? "message-bubble-user" : "message-bubble-ai"} ${
          isNew ? "glitch-appear" : ""
        }`}
      >
        {isUser ? (
          <span style={{ color: "oklch(0.75 0.18 142)" }}>&gt; </span>
        ) : (
          <span style={{ color: "oklch(0.95 0.25 142)" }}>&gt; </span>
        )}
        {message.content}
      </div>
    </div>
  );
}

export function MessagePanel({ messages, isLoading }: MessagePanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef(0);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    prevCountRef.current = messages.length;
  }, [messages.length]);

  const sortedMessages = [...messages].sort((a, b) =>
    Number(a.timestamp - b.timestamp),
  );

  return (
    <div
      className="flex flex-col h-full terminal-border"
      style={{ background: "oklch(0.05 0.01 142)" }}
    >
      {/* Panel header */}
      <div
        className="flex items-center justify-between px-3 py-1.5 border-b font-mono text-xs"
        style={{
          borderColor: "oklch(0.25 0.08 142)",
          background: "oklch(0.06 0.02 142)",
          color: "oklch(0.45 0.12 142)",
        }}
      >
        <span>CONVERSATION LOG</span>
        <span style={{ color: "oklch(0.35 0.1 142)" }}>
          {messages.length} MSG
        </span>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-3 py-2">
        {isLoading ? (
          <div className="flex items-center justify-center h-16 gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  background: "oklch(0.55 0.15 142)",
                  animation: `blink 0.8s step-end ${i * 0.2}s infinite`,
                }}
              />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center h-24 font-mono text-xs gap-2"
            style={{ color: "oklch(0.35 0.1 142)" }}
          >
            <div>NO TRANSMISSIONS LOGGED</div>
            <div style={{ color: "oklch(0.25 0.08 142)" }}>
              PRESS MIC TO INITIATE CONTACT
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {sortedMessages.map((msg, idx) => (
              <MessageBubble
                key={msg.id.toString()}
                message={msg}
                isNew={idx >= prevCountRef.current}
              />
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </ScrollArea>
    </div>
  );
}
