"use client";

import { useEffect, useRef, useState } from "react";

type Mode = "draw" | "type";

interface SignaturePadProps {
  height?: number;
  onComplete: (dataUrl: string) => void;
}

export default function SignaturePad({ height = 220, onComplete }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mode, setMode] = useState<Mode>("draw");
  const [typedValue, setTypedValue] = useState("");
  const [fontFamily, setFontFamily] = useState("'Lucida Handwriting', 'Brush Script MT', cursive");

  const CANVAS_BG = "#111315";
  const CANVAS_TEXT = "#f5f5f5";
  const CANVAS_PLACEHOLDER = "#5c5f63";

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const width = container.clientWidth;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(ratio, ratio);

    // Clear
    ctx.fillStyle = CANVAS_BG;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "#2a2a2b";
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
  }, [CANVAS_BG, height]);

  // Draw handlers
  const start = (x: number, y: number) => {
    if (mode !== "draw") return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const move = (x: number, y: number) => {
    if (!isDrawing || mode !== "draw") return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const end = () => setIsDrawing(false);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    // Repaint background
    ctx.fillStyle = CANVAS_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const renderTyped = () => {
    if (mode !== "type") return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    // Clear and render
    clear();
    ctx.fillStyle = typedValue ? CANVAS_TEXT : CANVAS_PLACEHOLDER;
    ctx.font = `48px ${fontFamily}`;
    ctx.textBaseline = "middle";
    const text = typedValue || "Type your signature";
    const metrics = ctx.measureText(text);
    const x = Math.max((canvas.width / (window.devicePixelRatio || 1) - metrics.width) / 2, 10);
    const y = (height as number) / 2;
    ctx.fillText(text, x, y);
  };

  useEffect(() => {
    if (mode === "type") renderTyped();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typedValue, fontFamily, mode]);

  const exportImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const data = canvas.toDataURL("image/png");
    onComplete(data);
  };

  return (
    <div className="rounded-xl border border-[#1F1F21] bg-[#0C0C0D] p-4 shadow-inner shadow-black/40">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex overflow-hidden rounded-full border border-[#2A2A2B] bg-[#151517]">
          <button
            type="button"
            className={`px-3 py-1.5 text-sm font-medium transition ${
              mode === "draw"
                ? "bg-theme-green text-black"
                : "text-neutral-300 hover:text-white"
            }`}
            onClick={() => setMode("draw")}
          >
            Draw
          </button>
          <button
            type="button"
            className={`px-3 py-1.5 text-sm font-medium transition ${
              mode === "type"
                ? "bg-theme-green text-black"
                : "text-neutral-300 hover:text-white"
            }`}
            onClick={() => setMode("type")}
          >
            Type
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === "type" && (
            <>
              <input
                value={typedValue}
                onChange={(e) => setTypedValue(e.target.value)}
                placeholder="Enter your name"
                className="w-full min-w-[160px] flex-1 rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-4 py-2 text-sm text-white placeholder:text-neutral-500 focus:border-theme-green focus:outline-none sm:w-48"
              />
              <select
                value={fontFamily}
                onChange={(e) => setFontFamily(e.target.value)}
                className="w-full rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 py-2 text-sm text-white focus:border-theme-green focus:outline-none sm:w-40"
              >
                <option value="'Lucida Handwriting', 'Brush Script MT', cursive">Handwriting 1</option>
                <option value="'Pacifico', cursive">Handwriting 2</option>
                <option value="'Dancing Script', cursive">Handwriting 3</option>
              </select>
            </>
          )}
          <button
            type="button"
            onClick={clear}
            className="rounded-full border border-[#2A2A2B] px-3 py-2 text-sm text-neutral-300 transition hover:border-theme-green hover:text-white"
          >
            Clear
          </button>
        </div>
      </div>

      <div ref={containerRef} className="w-full overflow-hidden rounded-xl border border-[#2A2A2B] bg-[#111315]">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => { const p = getPos(e); start(p.x, p.y); }}
          onPointerMove={(e) => { const p = getPos(e); move(p.x, p.y); }}
          onPointerUp={end}
          onPointerLeave={end}
          className="block w-full rounded-xl"
          style={{ touchAction: "none", cursor: mode === "draw" ? "crosshair" : "text" }}
        />
      </div>

      <button
        type="button"
        onClick={exportImage}
        className="mt-4 w-full rounded-full bg-theme-green py-3 text-sm font-semibold text-black transition hover:opacity-90"
      >
        Use This Signature
      </button>
    </div>
  );
}


