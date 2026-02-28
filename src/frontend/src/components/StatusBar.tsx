type AvatarState = "standby" | "listening" | "processing" | "speaking";

interface StatusBarProps {
  state: AvatarState;
  interimText?: string;
}

const STATUS_CONFIG = {
  standby: {
    label: "STANDBY",
    color: "oklch(0.55 0.15 142)",
    glow: "oklch(0.55 0.15 142 / 0.4)",
    flash: false,
  },
  listening: {
    label: "LISTENING...",
    color: "oklch(0.85 0.22 142)",
    glow: "oklch(0.85 0.22 142 / 0.6)",
    flash: true,
  },
  processing: {
    label: "PROCESSING...",
    color: "oklch(0.75 0.2 142)",
    glow: "oklch(0.75 0.2 142 / 0.5)",
    flash: true,
  },
  speaking: {
    label: "SPEAKING...",
    color: "oklch(0.95 0.25 142)",
    glow: "oklch(0.95 0.25 142 / 0.7)",
    flash: false,
  },
};

export function StatusBar({ state, interimText }: StatusBarProps) {
  const config = STATUS_CONFIG[state];

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex items-center gap-2">
        {/* Status indicator dot */}
        <div
          className="w-2 h-2 rounded-full"
          style={{
            background: config.color,
            boxShadow: `0 0 6px ${config.glow}, 0 0 12px ${config.glow}`,
            animation: config.flash ? "blink 0.6s step-end infinite" : "none",
          }}
        />

        {/* Status text */}
        <div
          className={`font-mono text-xs tracking-widest ${config.flash ? "status-flash" : ""}`}
          style={{
            color: config.color,
            textShadow: `0 0 8px ${config.glow}`,
            letterSpacing: "0.15em",
          }}
        >
          [ {config.label} ]
        </div>

        {/* Status indicator dot */}
        <div
          className="w-2 h-2 rounded-full"
          style={{
            background: config.color,
            boxShadow: `0 0 6px ${config.glow}, 0 0 12px ${config.glow}`,
            animation: config.flash
              ? "blink 0.6s step-end 0.3s infinite"
              : "none",
          }}
        />
      </div>

      {/* Interim text display */}
      {interimText && state === "listening" && (
        <div
          className="font-mono text-xs max-w-xs text-center px-3 py-1 border"
          style={{
            color: "oklch(0.75 0.18 142)",
            borderColor: "oklch(0.35 0.12 142)",
            background: "oklch(0.06 0.02 142)",
            textShadow: "0 0 4px oklch(0.75 0.18 142 / 0.5)",
          }}
        >
          &gt; {interimText}
          <span className="blink">_</span>
        </div>
      )}
    </div>
  );
}
