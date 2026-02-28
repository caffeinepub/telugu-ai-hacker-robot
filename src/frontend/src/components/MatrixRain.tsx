import { useEffect, useRef } from "react";

const TELUGU_CHARS = [
  "అ",
  "ఆ",
  "ఇ",
  "ఈ",
  "ఉ",
  "ఊ",
  "ఎ",
  "ఏ",
  "ఐ",
  "ఒ",
  "ఓ",
  "ఔ",
  "క",
  "ఖ",
  "గ",
  "ఘ",
  "చ",
  "ఛ",
  "జ",
  "ఞ",
  "ట",
  "ఠ",
  "డ",
  "ఢ",
  "త",
  "థ",
  "ద",
  "ధ",
  "న",
  "ప",
  "ఫ",
  "బ",
  "భ",
  "మ",
  "య",
  "ర",
  "ల",
  "వ",
  "శ",
  "ష",
  "స",
  "హ",
  "ళ",
  "క్ష",
  "ఱ",
  "ె",
  "ే",
  "ి",
  "0",
  "1",
  "0",
  "1",
  "0",
  "1",
];

interface Drop {
  x: number;
  y: number;
  speed: number;
  chars: string[];
  length: number;
  brightness: number;
}

export function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let drops: Drop[] = [];

    const FONT_SIZE = 14;
    const COLS_PER_DROP = FONT_SIZE + 2;

    function initDrops() {
      if (!canvas) return;
      const numDrops = Math.floor(canvas.width / COLS_PER_DROP);
      drops = Array.from({ length: numDrops }, (_, i) => ({
        x: i * COLS_PER_DROP,
        y: Math.random() * -canvas.height,
        speed: 0.8 + Math.random() * 1.8,
        chars: Array.from(
          { length: 20 + Math.floor(Math.random() * 20) },
          () => TELUGU_CHARS[Math.floor(Math.random() * TELUGU_CHARS.length)],
        ),
        length: 10 + Math.floor(Math.random() * 25),
        brightness: 0.4 + Math.random() * 0.6,
      }));
    }

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initDrops();
    }

    function draw() {
      if (!canvas || !ctx) return;

      // Fade trail
      ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${FONT_SIZE}px "JetBrains Mono", monospace`;

      for (const drop of drops) {
        drop.y += drop.speed;

        // Randomize chars occasionally
        if (Math.random() < 0.02) {
          const idx = Math.floor(Math.random() * drop.chars.length);
          drop.chars[idx] =
            TELUGU_CHARS[Math.floor(Math.random() * TELUGU_CHARS.length)];
        }

        for (let j = 0; j < drop.length; j++) {
          const charY = drop.y - j * FONT_SIZE;
          if (charY < 0 || charY > canvas.height) continue;

          const charIdx =
            Math.floor(drop.y / FONT_SIZE + j) % drop.chars.length;
          const char = drop.chars[charIdx];

          // Lead char is bright white-green
          if (j === 0) {
            ctx.fillStyle = `rgba(180, 255, 180, ${drop.brightness})`;
          } else {
            // Fade out older chars
            const fade = (1 - j / drop.length) * drop.brightness * 0.6;
            ctx.fillStyle = `rgba(0, ${Math.floor(140 + 80 * (1 - j / drop.length))}, ${Math.floor(50 * (1 - j / drop.length))}, ${fade})`;
          }

          ctx.fillText(char, drop.x, charY);
        }

        // Reset when off screen
        if (drop.y - drop.length * FONT_SIZE > canvas.height) {
          drop.y = -drop.length * FONT_SIZE;
          drop.speed = 0.8 + Math.random() * 1.8;
          drop.brightness = 0.4 + Math.random() * 0.6;
        }
      }

      animId = requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 opacity-60"
      style={{ pointerEvents: "none" }}
    />
  );
}
