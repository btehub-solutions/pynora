"use client";

import { useEffect, useState } from "react";

// 1-based [col, row] coordinates for the top-left 15x16 corner grid
const topLeftCells: Array<[number, number]> = [
  [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1], [9, 1], [10, 1], [11, 1], [12, 1], [13, 1],
  [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2], [11, 2], [12, 2], [13, 2], [14, 2],
  [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [7, 3], [8, 3], [9, 3], [10, 3], [13, 3], [14, 3], [15, 3],
  [1, 4], [2, 4], [3, 4], [4, 4], [5, 4], [6, 4], [7, 4], [8, 4], [9, 4], [11, 4],
  [1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [6, 5], [7, 5], [8, 5], [9, 5], [10, 5],
  [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6], [7, 6],
  [1, 7], [2, 7], [3, 7], [4, 7],
  [1, 8], [2, 8], [3, 8], [4, 8],
  [1, 9], [2, 9], [5, 9],
  [1, 10], [2, 10], [5, 10],
  [1, 11], [2, 11], [3, 11],
  [1, 12], [2, 12], [3, 12], [4, 12],
  [1, 13], [2, 13], [3, 13],
  [1, 14], [2, 14], [3, 14],
  [1, 15], [2, 15], [4, 15],
  [1, 16], [2, 16],
];

// 1-based [col, row] coordinates for the bottom-right 16x16 corner grid
const bottomRightCells: Array<[number, number]> = [
  [15, 1], [16, 1],
  [14, 2], [15, 2], [16, 2],
  [13, 3], [14, 3], [15, 3], [16, 3],
  [13, 4], [14, 4], [15, 4], [16, 4],
  [15, 5], [16, 5],
  [13, 6], [14, 6], [15, 6], [16, 6],
  [13, 7], [14, 7], [15, 7], [16, 7],
  [12, 8], [13, 8], [14, 8], [15, 8], [16, 8],
  [10, 9], [11, 9], [12, 9], [13, 9], [14, 9], [15, 9], [16, 9],
  [11, 10], [12, 10], [13, 10], [14, 10], [15, 10], [16, 10],
  [9, 11], [10, 11], [11, 11], [12, 11], [13, 11], [14, 11], [15, 11], [16, 11],
  [5, 12], [9, 12], [10, 12], [11, 12], [12, 12], [13, 12], [14, 12], [15, 12], [16, 12],
  [5, 13], [6, 13], [7, 13], [8, 13], [9, 13], [10, 13], [11, 13], [12, 13], [13, 13], [14, 13], [15, 13], [16, 13],
  [3, 14], [5, 14], [6, 14], [7, 14], [8, 14], [9, 14], [10, 14], [11, 14], [12, 14], [13, 14], [14, 14], [15, 14], [16, 14],
  [4, 15], [5, 15], [6, 15], [7, 15], [8, 15], [9, 15], [10, 15], [11, 15], [12, 15], [13, 15], [14, 15], [15, 15], [16, 15],
  [1, 16], [4, 16], [5, 16], [6, 16], [7, 16], [8, 16], [9, 16], [10, 16], [11, 16], [12, 16], [13, 16], [14, 16], [15, 16], [16, 16],
];

const tlKeys = topLeftCells.map(([c, r]) => `tl-${c}-${r}`);
const brKeys = bottomRightCells.map(([c, r]) => `br-${c}-${r}`);
const allKeys = [...tlKeys, ...brKeys];

export default function HeroArtwork() {
  const [active, setActive] = useState<Set<string>>(() => new Set());

  function pulseKeys(keys: string[], durationMs = 700) {
    setActive((prev) => {
      const next = new Set(prev);
      for (const k of keys) next.add(k);
      return next;
    });
    window.setTimeout(() => {
      setActive((prev) => {
        const next = new Set(prev);
        for (const k of keys) next.delete(k);
        return next;
      });
    }, durationMs);
  }

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      const pickA = tlKeys[Math.floor(Math.random() * tlKeys.length)];
      const pickB = brKeys[Math.floor(Math.random() * brKeys.length)];
      const pickC = allKeys[Math.floor(Math.random() * allKeys.length)];
      pulseKeys([pickA, pickB, pickC], 1300);
    }, 650);
    return () => window.clearInterval(id);
  }, []);

  function ripple(prefix: "tl" | "br", col: number, row: number) {
    const neighbors = [
      `${prefix}-${col}-${row}`,
      `${prefix}-${col + 1}-${row}`,
      `${prefix}-${col - 1}-${row}`,
      `${prefix}-${col}-${row + 1}`,
      `${prefix}-${col}-${row - 1}`,
    ];
    pulseKeys(neighbors, 650);
  }

  return (
    <div className="pynora-hero-artwork" aria-hidden="true">
      <div className="pynora-corner-grid pynora-corner-tl">
        {topLeftCells.map(([col, row]) => {
          const key = `tl-${col}-${row}`;
          return (
            <span
              key={key}
              className="pynora-grid-tile"
              data-active={active.has(key) || undefined}
              style={{ gridColumn: col, gridRow: row }}
              onMouseEnter={() => pulseKeys([key], 480)}
              onClick={() => ripple("tl", col, row)}
            />
          );
        })}
      </div>
      <div className="pynora-corner-grid pynora-corner-br">
        {bottomRightCells.map(([col, row]) => {
          const key = `br-${col}-${row}`;
          return (
            <span
              key={key}
              className="pynora-grid-tile"
              data-active={active.has(key) || undefined}
              style={{ gridColumn: col, gridRow: row }}
              onMouseEnter={() => pulseKeys([key], 480)}
              onClick={() => ripple("br", col, row)}
            />
          );
        })}
      </div>
    </div>
  );
}
