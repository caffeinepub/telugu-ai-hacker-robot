import { Toaster } from "@/components/ui/sonner";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ControlBar } from "./components/ControlBar";
import { MatrixRain } from "./components/MatrixRain";
import { MessagePanel } from "./components/MessagePanel";
import { RobotAvatar } from "./components/RobotAvatar";
import { StatusBar } from "./components/StatusBar";
import {
  useAddUserMessage,
  useClearConversation,
  useGetMessages,
} from "./hooks/useQueries";

type AvatarState = "standby" | "listening" | "processing" | "speaking";

// Web Speech API type declarations
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: ((event: Event) => void) | null;
  onend: ((event: Event) => void) | null;
  onerror: ((event: Event & { error: string }) => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition: new () => SpeechRecognitionInstance;
  }
}

function GlitchTitle() {
  return (
    <div className="relative">
      <h1
        className="font-mono font-bold tracking-widest text-center select-none"
        style={{
          fontSize: "clamp(0.7rem, 2vw, 1rem)",
          color: "oklch(0.92 0.25 142)",
          textShadow:
            "0 0 8px oklch(0.92 0.25 142 / 0.9), 0 0 20px oklch(0.85 0.22 142 / 0.6), 0 0 40px oklch(0.85 0.22 142 / 0.3)",
          letterSpacing: "0.2em",
        }}
        data-text="CYBER AI // BOT v1.0"
      >
        CYBER AI &#47;&#47; BOT v1.0
        <span
          className="blink"
          style={{ color: "oklch(0.95 0.25 142)", marginLeft: "4px" }}
        >
          _
        </span>
      </h1>
      <div
        className="font-mono text-center mt-0.5"
        style={{
          fontSize: "0.6rem",
          color: "oklch(0.45 0.12 142)",
          letterSpacing: "0.25em",
        }}
      >
        SECURE CHANNEL ESTABLISHED &#47;&#47; CYBER INTELLIGENCE MODULE ACTIVE
      </div>
    </div>
  );
}

export default function App() {
  const [avatarState, setAvatarState] = useState<AvatarState>("standby");
  const [isRecording, setIsRecording] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [micError, setMicError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const isSpeakingRef = useRef(false);

  const { data: messages = [], isLoading } = useGetMessages(50n);
  const addMessageMutation = useAddUserMessage();
  const clearMutation = useClearConversation();

  // Initialize speech recognition
  useEffect(() => {
    const SpeechRecognitionClass =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      setMicError("VOICE INPUT UNAVAILABLE - USE TEXT INPUT");
      return;
    }

    const recognition = new SpeechRecognitionClass();
    recognition.lang = "te-IN";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsRecording(true);
      setAvatarState("listening");
      setInterimText("");
    };

    recognition.onend = () => {
      setIsRecording(false);
      setInterimText("");
      setAvatarState((prev) => (prev === "listening" ? "standby" : prev));
    };

    recognition.onerror = (event) => {
      const err = (event as Event & { error: string }).error;
      setIsRecording(false);
      setInterimText("");
      if (err === "not-allowed") {
        setMicError("MIC ACCESS DENIED - CHECK BROWSER PERMISSIONS");
        toast.error("Microphone access denied");
      } else if (err === "no-speech") {
        setAvatarState("standby");
      } else if (err !== "aborted") {
        setMicError(`VOICE ERROR: ${err.toUpperCase()}`);
      }
      setAvatarState((prev) => (prev === "listening" ? "standby" : prev));
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interim += result[0].transcript;
        }
      }

      if (interim) {
        setInterimText(interim);
      }

      if (finalTranscript.trim()) {
        setInterimText("");
        handleSendMessage(finalTranscript.trim());
      }
    };

    recognitionRef.current = recognition;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const speakText = useCallback((text: string) => {
    if (!window.speechSynthesis) return;

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "te-IN";
    utterance.rate = 0.9;
    utterance.pitch = 0.8;
    utterance.volume = 1.0;

    utterance.onstart = () => {
      isSpeakingRef.current = true;
      setAvatarState("speaking");
    };

    utterance.onend = () => {
      isSpeakingRef.current = false;
      setAvatarState("standby");
    };

    utterance.onerror = () => {
      isSpeakingRef.current = false;
      setAvatarState("standby");
    };

    // Small delay to let voices load
    setTimeout(() => {
      window.speechSynthesis.speak(utterance);
    }, 100);
  }, []);

  const handleSendMessage = useCallback(
    async (text: string) => {
      if (!text.trim()) return;

      setAvatarState("processing");

      try {
        const result = await addMessageMutation.mutateAsync(text);
        setAvatarState("speaking");
        speakText(result.aiMessage.content);
      } catch {
        setAvatarState("standby");
        toast.error("TRANSMISSION FAILED");
      }
    },
    [addMessageMutation, speakText],
  );

  const handleMicToggle = useCallback(() => {
    if (!recognitionRef.current) {
      setMicError("VOICE INPUT NOT SUPPORTED IN THIS BROWSER");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
      setAvatarState("standby");
      setInterimText("");
    } else {
      setMicError(null);
      try {
        recognitionRef.current.start();
      } catch {
        setMicError("FAILED TO START VOICE INPUT");
      }
    }
  }, [isRecording]);

  const handleClear = useCallback(async () => {
    try {
      await clearMutation.mutateAsync();
      window.speechSynthesis?.cancel();
      isSpeakingRef.current = false;
      setAvatarState("standby");
      toast.success("CONVERSATION CLEARED");
    } catch {
      toast.error("CLEAR FAILED");
    }
  }, [clearMutation]);

  const isProcessing = addMessageMutation.isPending || clearMutation.isPending;

  return (
    <div
      className="fixed inset-0 flex flex-col overflow-hidden font-mono"
      style={{ background: "oklch(0.04 0 0)" }}
    >
      {/* Matrix rain background */}
      <MatrixRain />

      {/* Scanline overlay */}
      <div className="scanline-overlay scanline-sweep" />

      {/* Main UI - positioned above canvas */}
      <div className="relative z-10 flex flex-col h-full">
        {/* Header */}
        <header
          className="flex-shrink-0 px-4 py-2 border-b"
          style={{
            background: "oklch(0.05 0.01 142 / 0.95)",
            borderBottomColor: "oklch(0.3 0.1 142)",
            backdropFilter: "blur(4px)",
          }}
        >
          <div className="flex items-center justify-between gap-4">
            {/* Left decorations */}
            <div
              className="font-mono text-xs hidden sm:block"
              style={{ color: "oklch(0.3 0.08 142)" }}
            >
              ▌▌▌ SYS:ONLINE
            </div>

            {/* Title center */}
            <div className="flex-1">
              <GlitchTitle />
            </div>

            {/* Right decorations */}
            <div
              className="font-mono text-xs hidden sm:block text-right"
              style={{ color: "oklch(0.3 0.08 142)" }}
            >
              v1.0.0 ▐▐▐
            </div>
          </div>
        </header>

        {/* Content area */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Left panel: Avatar + Status */}
          <div
            className="flex-shrink-0 flex flex-col items-center justify-center gap-3 p-4 border-b md:border-b-0 md:border-r"
            style={{
              background: "oklch(0.045 0.01 142 / 0.92)",
              borderColor: "oklch(0.25 0.08 142)",
              width: "100%",
              minHeight: "320px",
              backdropFilter: "blur(4px)",
            }}
          >
            {/* System info header */}
            <div
              className="font-mono text-xs w-full max-w-xs text-center"
              style={{ color: "oklch(0.35 0.1 142)" }}
            >
              UNIT: CYBER-BOT-001
            </div>

            {/* Robot avatar */}
            <RobotAvatar state={avatarState} />

            {/* Status bar */}
            <StatusBar state={avatarState} interimText={interimText} />

            {/* System metrics */}
            <div
              className="font-mono text-xs grid grid-cols-2 gap-x-4 gap-y-0.5 w-full max-w-xs"
              style={{ color: "oklch(0.35 0.1 142)" }}
            >
              <span>LANG:</span>
              <span style={{ color: "oklch(0.55 0.15 142)" }}>te-IN</span>
              <span>VOICE:</span>
              <span style={{ color: "oklch(0.55 0.15 142)" }}>PITCH:0.8</span>
              <span>MSG:</span>
              <span style={{ color: "oklch(0.55 0.15 142)" }}>
                {messages.length} LOG
              </span>
            </div>
          </div>

          {/* Right panel: Conversation + Controls */}
          <div
            className="flex-1 flex flex-col overflow-hidden"
            style={{
              background: "oklch(0.04 0.01 142 / 0.9)",
              backdropFilter: "blur(4px)",
            }}
          >
            {/* Message panel */}
            <div className="flex-1 overflow-hidden">
              <MessagePanel messages={messages} isLoading={isLoading} />
            </div>

            {/* Control bar */}
            <ControlBar
              isRecording={isRecording}
              isProcessing={isProcessing}
              onMicToggle={handleMicToggle}
              onClear={handleClear}
              onSendText={handleSendMessage}
              micError={micError}
            />
          </div>
        </div>

        {/* Footer */}
        <footer
          className="flex-shrink-0 px-4 py-1.5 border-t flex items-center justify-between"
          style={{
            background: "oklch(0.04 0.01 142 / 0.95)",
            borderTopColor: "oklch(0.2 0.06 142)",
          }}
        >
          <div
            className="font-mono text-xs"
            style={{ color: "oklch(0.28 0.07 142)" }}
          >
            {"© "}
            {new Date().getFullYear()} BUILT WITH{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "oklch(0.45 0.14 142)" }}
            >
              CAFFEINE.AI
            </a>
          </div>
          <div
            className="font-mono text-xs"
            style={{ color: "oklch(0.25 0.06 142)" }}
          >
            ALL SYSTEMS NOMINAL
          </div>
        </footer>
      </div>

      <Toaster
        theme="dark"
        toastOptions={{
          style: {
            background: "oklch(0.07 0.03 142)",
            border: "1px solid oklch(0.35 0.12 142)",
            color: "oklch(0.85 0.22 142)",
            fontFamily: "JetBrains Mono, monospace",
            fontSize: "0.75rem",
          },
        }}
      />
    </div>
  );
}
