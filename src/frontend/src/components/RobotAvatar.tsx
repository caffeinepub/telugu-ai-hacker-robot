import { useEffect, useRef, useState } from "react";

type AvatarState = "standby" | "listening" | "processing" | "speaking";

interface RobotAvatarProps {
  state: AvatarState;
}

// Phoneme-like mouth shapes for realistic lip animation
const MOUTH_SHAPES = [
  // closed
  {
    upper: "M 18 50 Q 50 47 82 50",
    lower: "M 18 50 Q 50 53 82 50",
    open: "M 20 50 Q 50 50 80 50",
  },
  // slightly open - ee/ih
  {
    upper: "M 18 48 Q 50 44 82 48",
    lower: "M 18 52 Q 50 57 82 52",
    open: "M 21 48 Q 50 57 79 48",
  },
  // medium open - ah
  {
    upper: "M 18 46 Q 50 41 82 46",
    lower: "M 18 54 Q 50 67 82 54",
    open: "M 22 46 Q 50 67 78 46",
  },
  // wide open - aa
  {
    upper: "M 18 45 Q 50 39 82 45",
    lower: "M 18 55 Q 50 72 82 55",
    open: "M 22 45 Q 50 72 78 45",
  },
  // rounded - oo/oh
  {
    upper: "M 25 47 Q 50 43 75 47",
    lower: "M 25 53 Q 50 62 75 53",
    open: "M 26 47 Q 50 62 74 47",
  },
  // small open - uh
  {
    upper: "M 20 49 Q 50 45 80 49",
    lower: "M 20 51 Q 50 59 80 51",
    open: "M 21 49 Q 50 59 79 49",
  },
];

export function RobotAvatar({ state }: RobotAvatarProps) {
  const isListening = state === "listening";
  const isSpeaking = state === "speaking";
  const isProcessing = state === "processing";

  const [mouthShapeIdx, setMouthShapeIdx] = useState(0);
  const animFrameRef = useRef<number | null>(null);
  const lastChangeRef = useRef<number>(0);

  // Animate mouth shape changes when speaking
  useEffect(() => {
    if (!isSpeaking) {
      setMouthShapeIdx(0);
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      return;
    }

    const intervals = [80, 100, 120, 90, 110, 85, 130, 95];
    let intervalIdx = 0;

    const animate = (timestamp: number) => {
      const elapsed = timestamp - lastChangeRef.current;
      const currentInterval = intervals[intervalIdx % intervals.length];

      if (elapsed >= currentInterval) {
        lastChangeRef.current = timestamp;
        intervalIdx++;
        // Pick next shape with some randomness - prefer varied shapes
        setMouthShapeIdx((prev) => {
          const next =
            (prev + 1 + Math.floor(Math.random() * 3)) % MOUTH_SHAPES.length;
          return next;
        });
      }

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
  }, [isSpeaking]);

  const mouth = MOUTH_SHAPES[mouthShapeIdx];

  return (
    <div className="relative flex items-center justify-center">
      {/* Listening rings */}
      {isListening && (
        <div className="listening-rings absolute inset-0 flex items-center justify-center">
          <div
            className="ring absolute"
            style={{ width: "120%", height: "120%" }}
          />
          <div
            className="ring absolute"
            style={{ width: "150%", height: "150%" }}
          />
          <div
            className="ring absolute"
            style={{ width: "180%", height: "180%" }}
          />
        </div>
      )}

      {/* Speaking energy rings */}
      {isSpeaking && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="absolute rounded-sm border border-neon-green"
              style={{
                width: `${115 + i * 12}%`,
                height: `${115 + i * 12}%`,
                opacity: 0,
                animation: `listening-ring ${1.2 + i * 0.3}s ease-out ${i * 0.4}s infinite`,
                borderColor: `oklch(0.85 0.22 142 / ${0.6 - i * 0.15})`,
              }}
            />
          ))}
        </div>
      )}

      {/* Outer bob wrapper for body movement */}
      <div
        className={isSpeaking ? "avatar-speaking-bob" : ""}
        style={{ display: "inline-block" }}
      >
        {/* Inner sway wrapper */}
        <div
          className={isSpeaking ? "avatar-speaking-sway" : ""}
          style={{ display: "inline-block" }}
        >
          {/* Avatar container */}
          <div
            className={`relative z-10 overflow-hidden border-2 ${
              isSpeaking
                ? "border-neon-bright avatar-glow-throb"
                : isListening
                  ? "border-neon-green neon-pulse"
                  : isProcessing
                    ? "border-neon-dim"
                    : "border-terminal-border"
            }`}
            style={{
              width: "180px",
              height: "225px",
              borderRadius: "4px",
              boxShadow: isSpeaking
                ? undefined
                : isListening
                  ? "0 0 20px oklch(0.85 0.22 142 / 0.6), 0 0 50px oklch(0.85 0.22 142 / 0.3)"
                  : "0 0 10px oklch(0.85 0.22 142 / 0.2)",
              transition: "border-color 0.3s",
            }}
          >
            <img
              src="/assets/uploads/Screenshot-2026-02-28-210444-1.png"
              alt="Hacker Robot AI"
              className={`w-full h-full object-cover ${isSpeaking ? "avatar-speaking-pulse" : ""}`}
              style={{
                filter: isListening
                  ? "brightness(1.05) contrast(1.05)"
                  : !isSpeaking
                    ? "brightness(0.9) contrast(1.0)"
                    : undefined,
              }}
            />

            {/* Lip movement SVG overlay - positioned at lower face area */}
            {isSpeaking && (
              <div
                className="absolute pointer-events-none"
                style={{
                  bottom: "22%",
                  left: "10%",
                  right: "10%",
                  height: "18%",
                }}
              >
                <svg
                  viewBox="0 0 100 100"
                  className="w-full h-full"
                  style={{ overflow: "visible" }}
                  role="img"
                  aria-label="Lip movement animation"
                >
                  {/* Dark mouth interior */}
                  <path
                    d={mouth.open}
                    fill="oklch(0.05 0 0)"
                    stroke="none"
                    style={{ transition: "d 0.08s ease-in-out" }}
                  />
                  {/* Upper lip */}
                  <path
                    d={mouth.upper}
                    fill="none"
                    stroke="oklch(0.6 0.18 10)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    style={{
                      transition: "d 0.08s ease-in-out",
                      filter: "drop-shadow(0 0 3px oklch(0.85 0.22 142 / 0.6))",
                    }}
                  />
                  {/* Lower lip */}
                  <path
                    d={mouth.lower}
                    fill="none"
                    stroke="oklch(0.5 0.14 10)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    style={{
                      transition: "d 0.08s ease-in-out",
                      filter: "drop-shadow(0 0 3px oklch(0.85 0.22 142 / 0.6))",
                    }}
                  />
                  {/* Neon green glow on lips when speaking */}
                  <path
                    d={mouth.upper}
                    fill="none"
                    stroke="oklch(0.85 0.22 142)"
                    strokeWidth="1"
                    strokeLinecap="round"
                    style={{
                      transition: "d 0.08s ease-in-out",
                      opacity: 0.5,
                    }}
                  />
                  <path
                    d={mouth.lower}
                    fill="none"
                    stroke="oklch(0.85 0.22 142)"
                    strokeWidth="1"
                    strokeLinecap="round"
                    style={{
                      transition: "d 0.08s ease-in-out",
                      opacity: 0.5,
                    }}
                  />
                </svg>
              </div>
            )}

            {/* Speaking overlay */}
            {isSpeaking && (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(to bottom, transparent 50%, oklch(0.85 0.22 142 / 0.08) 100%)",
                  animation: "blink 0.5s step-end infinite",
                }}
              />
            )}

            {/* Processing overlay */}
            {isProcessing && (
              <div
                className="absolute inset-0 pointer-events-none flex items-center justify-center"
                style={{
                  background: "oklch(0 0 0 / 0.4)",
                }}
              >
                <div className="neon-text font-mono text-xs tracking-widest text-center">
                  <div className="status-flash">PROCESSING</div>
                  <div className="flex gap-1 justify-center mt-1">
                    {[0, 1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="w-1 h-1 rounded-full bg-neon-green"
                        style={{
                          animation: `blink 0.8s step-end ${i * 0.2}s infinite`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        {/* end sway wrapper */}
      </div>
      {/* end bob wrapper */}

      {/* Corner decorations */}
      <div
        className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-neon-green"
        style={{ margin: "-2px" }}
      />
      <div
        className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-neon-green"
        style={{ margin: "-2px" }}
      />
      <div
        className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-neon-green"
        style={{ margin: "-2px" }}
      />
      <div
        className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-neon-green"
        style={{ margin: "-2px" }}
      />
    </div>
  );
}
