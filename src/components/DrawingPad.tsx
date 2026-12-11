"use client";

import type { DrawStroke } from "@/lib/types";
import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

/** Зургийн логик хэмжээ (16:10). Цэгүүд энэ координатаар бүхэл тоогоор хадгалагдана. */
export const DRAW_W = 1000;
export const DRAW_H = 625;
/** Хариултын хэмжээг хязгаарлана (сервер 500 000 тэмдэгтээс урт хариултыг хүлээж авахгүй). */
const MAX_POINTS = 40_000;

type Tool = "pen" | "line" | "rect" | "ellipse" | "text" | "eraser";

const colors = ["#111827", "#9ca3af", "#dc2626", "#2563eb", "#16a34a", "#f59e0b"];
const widths: [number, string][] = [
  [3, "Нимгэн"],
  [7, "Дунд"],
  [16, "Бүдүүн"],
];
const tools: [Tool, string, string][] = [
  ["pen", "✏️", "Үзэг"],
  ["line", "╱", "Шулуун"],
  ["rect", "▭", "Тэгш өнцөгт"],
  ["ellipse", "◯", "Эллипс, дугуй"],
  ["text", "T", "Текст"],
  ["eraser", "⌫", "Баллуур"],
];

function StrokeShape({ s }: { s: DrawStroke }) {
  const common = { stroke: s.c, strokeWidth: s.w, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const [x1, y1, x2, y2] = s.p;
  switch (s.t) {
    case "line":
      return <line x1={x1} y1={y1} x2={x2} y2={y2} {...common} />;
    case "rect":
      return <rect x={Math.min(x1, x2)} y={Math.min(y1, y2)} width={Math.abs(x2 - x1)} height={Math.abs(y2 - y1)} {...common} />;
    case "ellipse":
      return <ellipse cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} rx={Math.abs(x2 - x1) / 2} ry={Math.abs(y2 - y1) / 2} {...common} />;
    case "text":
      return (
        <text x={x1} y={y1} fill={s.c} fontSize={s.w} fontFamily="system-ui, sans-serif" dominantBaseline="hanging">
          {s.s}
        </text>
      );
    default: {
      if (s.p.length === 2) return <circle cx={x1} cy={y1} r={s.w / 2} fill={s.c} />;
      let d = `M${x1} ${y1}`;
      for (let i = 2; i < s.p.length; i += 2) d += `L${s.p[i]} ${s.p[i + 1]}`;
      return <path d={d} {...common} />;
    }
  }
}

function Strokes({ strokes, bg }: { strokes: DrawStroke[]; bg?: string }) {
  return (
    <>
      <rect x={0} y={0} width={DRAW_W} height={DRAW_H} fill="#fff" />
      {strokes.map((s, i) => (
        <StrokeShape key={i} s={s} />
      ))}
      {/* Дэвсгэр зургийг дээр нь multiply-гаар давхарлана: баллуурын цагаан зураас зургийг дахин харуулна. */}
      {bg && (
        <image href={bg} x={0} y={0} width={DRAW_W} height={DRAW_H} preserveAspectRatio="xMidYMid meet" style={{ mixBlendMode: "multiply", pointerEvents: "none" }} />
      )}
    </>
  );
}

/** Зөвхөн харах (багшийн үнэлгээний хуудас). */
export function DrawingView({ strokes, bg }: { strokes: DrawStroke[]; bg?: string }) {
  if (!strokes.length) return <p className="text-muted">Зураг зураагүй.</p>;
  return (
    <svg viewBox={`0 0 ${DRAW_W} ${DRAW_H}`} className="w-full rounded-lg border border-line" role="img" aria-label="Сурагчийн зураг">
      <Strokes strokes={strokes} bg={bg} />
    </svg>
  );
}

const pointCount = (strokes: DrawStroke[]) => strokes.reduce((n, s) => n + s.p.length / 2, 0);

/**
 * Хулгана, мэдрэгч дэлгэц, үзгээр зурах самбар. Зураас бүрийг дуусахад (хуруу/товч
 * өргөхөд) onChange дуудна, тиймээс автомат хадгалалт хөдөлгөөн бүрээр явахгүй.
 */
export function DrawingPad({ value, onChange, bg }: { value: DrawStroke[]; onChange: (v: DrawStroke[]) => void; bg?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState(colors[0]);
  const [width, setWidth] = useState(widths[0][0]);
  const [current, setCurrent] = useState<DrawStroke | null>(null);
  const [text, setText] = useState<{ x: number; y: number; value: string } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const full = pointCount(value) >= MAX_POINTS;

  const point = (e: ReactPointerEvent): [number, number] => {
    const r = svg.current!.getBoundingClientRect();
    const x = Math.round(((e.clientX - r.left) / r.width) * DRAW_W);
    const y = Math.round(((e.clientY - r.top) / r.height) * DRAW_H);
    return [Math.max(0, Math.min(DRAW_W, x)), Math.max(0, Math.min(DRAW_H, y))];
  };

  const commitText = () => {
    if (text && text.value.trim()) {
      onChange([...value, { t: "text", c: color, w: [22, 32, 48][widths.findIndex(([w]) => w === width)] ?? 22, p: [text.x, text.y], s: text.value.trim().slice(0, 200) }]);
    }
    setText(null);
  };

  const down = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 || full) return;
    e.preventDefault();
    const [x, y] = point(e);
    if (tool === "text") {
      if (text) commitText();
      setText({ x, y, value: "" });
      return;
    }
    svg.current!.setPointerCapture(e.pointerId);
    const c = tool === "eraser" ? "#fff" : color;
    const w = tool === "eraser" ? width * 3 : width;
    setCurrent(tool === "pen" || tool === "eraser" ? { c, w, p: [x, y] } : { t: tool, c, w, p: [x, y, x, y] });
  };

  const move = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!current) return;
    const [x, y] = point(e);
    if (current.t) {
      setCurrent({ ...current, p: [current.p[0], current.p[1], x, y] });
      return;
    }
    const n = current.p.length;
    // Хэт ойрхон цэгүүдийг алгасна (хариултын хэмжээг багасгана).
    if (Math.hypot(x - current.p[n - 2], y - current.p[n - 1]) < 3) return;
    setCurrent({ ...current, p: [...current.p, x, y] });
  };

  const up = () => {
    if (!current) return;
    const [x1, y1, x2, y2] = current.p;
    const tiny = current.t && Math.abs(x2 - x1) < 3 && Math.abs(y2 - y1) < 3;
    if (!tiny) onChange([...value, current]);
    setCurrent(null);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-paper p-2">
        <div className="flex gap-1" role="group" aria-label="Хэрэгсэл">
          {tools.map(([t, icon, label]) => (
            <button
              key={t}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={tool === t}
              onClick={() => {
                commitText();
                setTool(t);
              }}
              className={`grid h-9 min-w-9 place-items-center rounded-md border px-2 text-sm font-bold ${tool === t ? "border-indigo bg-indigo text-white" : "border-line bg-surface"}`}
            >
              {icon}
            </button>
          ))}
        </div>
        <div className="flex gap-1" role="group" aria-label="Өнгө">
          {colors.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Өнгө ${c}`}
              aria-pressed={color === c}
              onClick={() => setColor(c)}
              className={`h-7 w-7 rounded-full border-2 ${color === c ? "border-indigo ring-2 ring-indigo/40" : "border-line"}`}
              style={{ background: c }}
            />
          ))}
        </div>
        <div className="flex gap-1" role="group" aria-label="Зузаан">
          {widths.map(([w, label]) => (
            <button
              key={w}
              type="button"
              aria-pressed={width === w}
              onClick={() => setWidth(w)}
              className={`h-9 rounded-md border px-2 text-xs ${width === w ? "border-indigo bg-indigo text-white" : "border-line bg-surface"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-1">
          <button type="button" className="btn btn-ghost h-9 px-3 text-sm" disabled={!value.length} onClick={() => onChange(value.slice(0, -1))}>
            ↶ Буцаах
          </button>
          {confirmClear ? (
            <>
              <button
                type="button"
                className="btn h-9 bg-red-600 px-3 text-sm text-white"
                onClick={() => {
                  onChange([]);
                  setConfirmClear(false);
                }}
              >
                Тийм, бүгдийг арилга
              </button>
              <button type="button" className="btn btn-ghost h-9 px-3 text-sm" onClick={() => setConfirmClear(false)}>
                Үгүй
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-ghost h-9 px-3 text-sm" disabled={!value.length} onClick={() => setConfirmClear(true)}>
              Цэвэрлэх
            </button>
          )}
        </div>
      </div>
      <div className="relative">
        <svg
          ref={svg}
          viewBox={`0 0 ${DRAW_W} ${DRAW_H}`}
          className={`w-full touch-none select-none rounded-lg border-2 border-line ${tool === "text" ? "cursor-text" : "cursor-crosshair"}`}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          role="img"
          aria-label="Зурах самбар"
        >
          <Strokes strokes={current ? [...value, current] : value} bg={bg} />
        </svg>
        {text && (
          <input
            autoFocus
            className="absolute rounded border border-indigo bg-white/90 px-1 text-base"
            style={{ left: `${(text.x / DRAW_W) * 100}%`, top: `${(text.y / DRAW_H) * 100}%`, color, minWidth: "8rem" }}
            value={text.value}
            placeholder="Текст бичээд Enter"
            onChange={(e) => setText({ ...text, value: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitText();
              if (e.key === "Escape") setText(null);
            }}
            onBlur={commitText}
          />
        )}
      </div>
      {full && <p className="text-sm text-red-600">Зураг хэт олон зураастай боллоо. Буцааж эсвэл цэвэрлэж байж үргэлжлүүлнэ.</p>}
    </div>
  );
}
