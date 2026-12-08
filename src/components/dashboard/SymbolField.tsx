"use client";

import { useEffect, useRef, useState } from "react";

// A quiet field of terminal-style symbols (rings, crosses, blocks, dots) behind the Cyber Monday
// coupon banner. It is lopsided on purpose: a stepped heap in the bottom-right corner that thins
// to single dots as it climbs toward the left, and a small echo in the top-left. Shown only by the
// green and yellow themes (cyber.css); the colour comes from the theme too.

const CELL = 28;
const COLS = 50;
const ROWS = 14;

// Same answer on the server and in the browser: no Math.random.
function hash(a: number, b: number): number {
  let h = (a * 374761393 + b * 668265263) ^ 0x5bd1e995;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const HEAVY = ["block", "block", "cross", "clover", "ring", "target"];
const MID = ["ring", "target", "cross", "target"];
const LIGHT = ["thin", "slash", "thin", "dots"];

type Shape = {
  cols: number;
  rows: number;
  /** Which bottom corner the heap grows from. */
  corner: "right" | "left";
  /** How tall and how wide the heap is (1 = the coupon banner's). */
  size: number;
  /** A small echo in the opposite top corner (the coupon banner only). */
  echo: boolean;
  seed: number;
};

/** Which symbol sits in a cell, if any. Symbols come in short runs along a row, like the art. */
function symbolAt(col: number, row: number, f: Shape): string | null {
  const across = f.corner === "right" ? f.cols - 1 - col : col;
  const fromCorner = across / f.cols;
  const fromBottom = (f.rows - 1 - row) / f.rows;
  // The heap: tallest at its corner, with uneven steps on the way down.
  const step = hash(Math.floor(col / 3), 7 + f.seed) * 0.22;
  let level =
    f.size - fromCorner * 1.9 - fromBottom * 1.15 + step - (1 - f.size) * 0.2;
  // The echo in the opposite corner, much fainter.
  if (f.echo) {
    const echo = 0.5 - (col / f.cols) * 3.2 - (row / f.rows) * 1.6 + step;
    level = Math.max(level, echo);
  }
  if (level < 0.08) return null;

  const run = hash(Math.floor((col + row * 2) / 3), row * 31 + 3 + f.seed);
  const lone = hash(col + f.seed, row);
  const pick = (set: string[]) => set[Math.floor(run * set.length)];
  if (level > 0.72) return lone < 0.1 ? "dot" : pick(HEAVY);
  if (level > 0.52) return lone < 0.18 ? null : pick(MID);
  if (level > 0.36) return pick(LIGHT);
  if (level > 0.2) return "dots";
  return lone < 0.55 ? "dot" : null;
}

type Cell = { col: number; row: number; id: string };
function build(f: Shape): Cell[] {
  const cells: Cell[] = [];
  for (let row = 0; row < f.rows; row++)
    for (let col = 0; col < f.cols; col++) {
      const id = symbolAt(col, row, f);
      if (id) cells.push({ col, row, id });
    }
  return cells;
}

// The coupon banner: one heap bottom-right, an echo top-left.
const COUPON: Shape = {
  cols: COLS,
  rows: ROWS,
  corner: "right",
  size: 1,
  echo: true,
  seed: 0,
};
// The hero: the pattern is a skyline along the whole bottom edge, as in the reference art. The
// bottom rows are solid with heavy symbols everywhere; the stack climbs in steps to a tall heap on
// the right and a lower one on the left, and above the stack each row is lighter than the one
// below (rings, then thin crosses and strokes, then dots) until it runs out.
const HERO_ROWS = 14;
function heroCells(cols: number): Cell[] {
  const cells: Cell[] = [];
  for (let col = 0; col < cols; col++) {
    // Heights are worked out per block of three columns, which gives the steps.
    const block = Math.floor(col / 3);
    const mid = block * 3 + 1;
    const right = (cols - 1 - mid) / cols;
    const left = mid / cols;
    const stack = Math.round(
      2 +
        Math.max(0, 6 * (1 - right / 0.4)) +
        Math.max(0, 3 * (1 - left / 0.24)) +
        hash(block, 11) * 1.6 -
        0.4,
    );
    for (let up = 0; up < HERO_ROWS; up++) {
      const row = HERO_ROWS - 1 - up;
      const above = up - stack; // < 0: inside the solid stack
      const run = hash(Math.floor((col + row * 2) / 3), row * 31 + 3);
      const lone = hash(col, row + 40);
      const pick = (set: string[]) => set[Math.floor(run * set.length)];
      let id: string | null;
      if (above < 0) id = lone < 0.06 ? "dot" : pick(HEAVY);
      else if (above < 1) id = lone < 0.3 ? null : pick(MID);
      else if (above < 2) id = lone < 0.2 ? null : pick(LIGHT);
      else if (above < 4) id = "dots";
      else if (above < 5) id = lone < 0.5 ? "dot" : null;
      else id = null;
      if (id) cells.push({ col, row, id });
    }
  }
  return cells;
}

/** One drawn field. Its symbols are defined once per page (ids are shared). */
function Field({
  shape,
  className,
  ...rest
}: {
  shape: { cols: number; rows: number; cells: Cell[] };
  className: string;
} & React.SVGProps<SVGSVGElement>) {
  const { cells } = shape;
  const w = shape.cols * CELL;
  const h = shape.rows * CELL;
  return (
    <svg
      aria-hidden
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      fill="currentColor"
      className={className}
      {...rest}
    >
      <Symbols />
      {cells.map((c) => (
        <use
          key={`${c.col}-${c.row}`}
          href={`#sf-${c.id}`}
          x={c.col * CELL}
          y={c.row * CELL}
        />
      ))}
    </svg>
  );
}

const COUPON_FIELD = { cols: COLS, rows: ROWS, cells: build(COUPON) };

/** `where="hero"`: the landing hero's version along its bottom edge; only the lime theme shows it. */
export default function SymbolField({ where = "" }: { where?: "hero" | "" }) {
  if (where === "hero") return <HeroField />;
  return (
    <Field
      shape={COUPON_FIELD}
      data-cyber-pattern=""
      className="pointer-events-none absolute right-0 bottom-0 max-w-none"
    />
  );
}

/** The hero's skyline is drawn to the hero's own width, so the heaps sit in its two corners. */
function HeroField() {
  const ref = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setCols(Math.ceil(el.clientWidth / CELL));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      data-cyber-pattern="hero"
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[392px] overflow-hidden"
    >
      {cols > 0 && (
        <Field
          shape={{ cols, rows: HERO_ROWS, cells: heroCells(cols) }}
          className="absolute right-0 bottom-0 max-w-none"
        />
      )}
    </div>
  );
}

/** Each symbol is drawn in a 28px cell, centred on 14,14. */
function Symbols() {
  return (
    <defs>
      {/* Each symbol is drawn in a 28px cell, centred on 14,14 */}
      <g id="sf-dot">
        <rect x="13" y="13" width="2" height="2" />
      </g>
      <g id="sf-dots">
        <rect x="6" y="6" width="2" height="2" />
        <rect x="20" y="6" width="2" height="2" />
        <rect x="6" y="20" width="2" height="2" />
        <rect x="20" y="20" width="2" height="2" />
      </g>
      <g id="sf-slash" stroke="currentColor" strokeWidth="1" fill="none">
        <path d="M9 9l10 10" />
      </g>
      <g id="sf-thin" stroke="currentColor" strokeWidth="1.2" fill="none">
        <path d="M9 9l10 10M19 9L9 19" />
      </g>
      <g
        id="sf-cross"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      >
        <path d="M7 7l14 14M21 7L7 21" />
      </g>
      <g id="sf-ring" stroke="currentColor" strokeWidth="2" fill="none">
        <circle cx="14" cy="14" r="10" />
        <circle cx="14" cy="14" r="5" />
      </g>
      <g id="sf-target">
        <circle
          cx="14"
          cy="14"
          r="10"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
        />
        <circle cx="14" cy="14" r="3.5" />
      </g>
      <g id="sf-block">
        <path
          fillRule="evenodd"
          d="M6 3h16a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zm8 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z"
        />
      </g>
      <g id="sf-clover">
        <rect x="3" y="3" width="10" height="10" rx="3" />
        <rect x="15" y="3" width="10" height="10" rx="3" />
        <rect x="3" y="15" width="10" height="10" rx="3" />
        <rect x="15" y="15" width="10" height="10" rx="3" />
        <rect x="10" y="10" width="8" height="8" />
      </g>
    </defs>
  );
}
