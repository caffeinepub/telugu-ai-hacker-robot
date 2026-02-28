import { Mic, MicOff, Send, Trash2 } from "lucide-react";
import { useState } from "react";

interface ControlBarProps {
  isRecording: boolean;
  isProcessing: boolean;
  onMicToggle: () => void;
  onClear: () => void;
  onSendText: (text: string) => void;
  micError: string | null;
}

export function ControlBar({
  isRecording,
  isProcessing,
  onMicToggle,
  onClear,
  onSendText,
  micError,
}: ControlBarProps) {
  const [textInput, setTextInput] = useState("");

  function handleSend() {
    if (!textInput.trim() || isProcessing) return;
    onSendText(textInput.trim());
    setTextInput("");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div
      className="flex flex-col gap-2 p-3 border-t terminal-border"
      style={{
        borderTopColor: "oklch(0.25 0.08 142)",
        background: "oklch(0.05 0.01 142)",
      }}
    >
      {/* Mic error message */}
      {micError && (
        <div
          className="font-mono text-xs text-center py-1 px-2 border"
          style={{
            color: "oklch(0.65 0.25 22)",
            borderColor: "oklch(0.4 0.2 22)",
            background: "oklch(0.07 0.05 22)",
            textShadow: "0 0 6px oklch(0.65 0.25 22 / 0.5)",
          }}
        >
          ⚠ {micError}
        </div>
      )}

      {/* Main controls row */}
      <div className="flex items-center gap-3">
        {/* Mic button */}
        <button
          type="button"
          className={`mic-button flex-shrink-0 ${isRecording ? "recording" : ""}`}
          onClick={onMicToggle}
          disabled={isProcessing}
          title={isRecording ? "Stop Recording" : "Start Recording (Telugu)"}
          style={{
            opacity: isProcessing ? 0.5 : 1,
            cursor: isProcessing ? "not-allowed" : "pointer",
          }}
        >
          {isRecording ? (
            <MicOff
              size={24}
              style={{
                color: "oklch(0.65 0.25 22)",
                filter: "drop-shadow(0 0 6px oklch(0.65 0.25 22 / 0.8))",
              }}
            />
          ) : (
            <Mic
              size={24}
              style={{
                color: "oklch(0.85 0.22 142)",
                filter: "drop-shadow(0 0 6px oklch(0.85 0.22 142 / 0.8))",
              }}
            />
          )}
        </button>

        {/* Recording label */}
        {isRecording && (
          <div
            className="font-mono text-xs status-flash"
            style={{
              color: "oklch(0.65 0.25 22)",
              textShadow: "0 0 8px oklch(0.65 0.25 22 / 0.6)",
              letterSpacing: "0.1em",
            }}
          >
            ● REC
          </div>
        )}

        {/* Text input */}
        <div className="flex-1 flex items-center gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="TYPE COMMAND... (FALLBACK)"
            disabled={isProcessing}
            className="flex-1 font-mono text-xs px-3 py-2 outline-none"
            style={{
              background: "oklch(0.06 0.02 142)",
              border: "1px solid oklch(0.25 0.08 142)",
              color: "oklch(0.85 0.22 142)",
              caretColor: "oklch(0.95 0.25 142)",
            }}
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!textInput.trim() || isProcessing}
            className="flex items-center justify-center p-2 border font-mono text-xs"
            style={{
              background:
                textInput.trim() && !isProcessing
                  ? "oklch(0.1 0.06 142)"
                  : "oklch(0.06 0.02 142)",
              borderColor:
                textInput.trim() && !isProcessing
                  ? "oklch(0.55 0.18 142)"
                  : "oklch(0.2 0.06 142)",
              color:
                textInput.trim() && !isProcessing
                  ? "oklch(0.85 0.22 142)"
                  : "oklch(0.3 0.08 142)",
              cursor:
                textInput.trim() && !isProcessing ? "pointer" : "not-allowed",
              transition: "all 0.2s",
            }}
          >
            <Send size={14} />
          </button>
        </div>

        {/* Clear button */}
        <button
          type="button"
          onClick={onClear}
          disabled={isProcessing}
          className="flex items-center gap-1 px-2 py-2 border font-mono text-xs"
          title="Clear Conversation"
          style={{
            background: "oklch(0.06 0.02 22)",
            borderColor: "oklch(0.25 0.1 22)",
            color: "oklch(0.55 0.2 22)",
            cursor: isProcessing ? "not-allowed" : "pointer",
            opacity: isProcessing ? 0.5 : 1,
            transition: "all 0.2s",
          }}
          onMouseEnter={(e) => {
            if (!isProcessing) {
              e.currentTarget.style.background = "oklch(0.08 0.04 22)";
              e.currentTarget.style.borderColor = "oklch(0.45 0.2 22)";
              e.currentTarget.style.color = "oklch(0.7 0.25 22)";
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "oklch(0.06 0.02 22)";
            e.currentTarget.style.borderColor = "oklch(0.25 0.1 22)";
            e.currentTarget.style.color = "oklch(0.55 0.2 22)";
          }}
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Language hint */}
      <div
        className="font-mono text-xs text-center"
        style={{ color: "oklch(0.3 0.08 142)" }}
      >
        VOICE INPUT: తెలుగు (te-IN) &#47;&#47; SPEECH OUTPUT: తెలుగు ENABLED
      </div>
    </div>
  );
}
