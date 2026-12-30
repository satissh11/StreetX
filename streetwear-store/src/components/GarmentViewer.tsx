"use client";
import { useEffect, useRef } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import type { Product } from "@/data/products";
import ClothCanvas, { type Spin } from "./ClothCanvas";

export default function GarmentViewer({ p, color, size, onExpand, suspended = false, staticView = false, autoRotate = true, viewSide }: {
  p: Product; color: string; size: string; onExpand?: () => void; suspended?: boolean; staticView?: boolean;
  autoRotate?: boolean; viewSide?: "front" | "back";
}) {
  const spin = useRef<Spin>({ angle: 0, speed: 0, dragging: false, resumeAt: 0 });
  const drag = useRef<{ x: number; angle: number; last: number; time: number } | null>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!viewSide) return;
    const s = spin.current, target = viewSide === "front" ? 0 : Math.PI;
    s.target = s.angle + Math.atan2(Math.sin(target-s.angle), Math.cos(target-s.angle));
  }, [viewSide]);
  useEffect(() => {
    if (suspended) { spin.current.dragging = true; }
    else { spin.current.dragging = false; spin.current.speed = 0; }
  }, [suspended]);
  function down(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || staticView) return;
    moved.current = false;
    spin.current.target = undefined;
    drag.current = { x: e.clientX, angle: spin.current.angle, last: e.clientX, time: performance.now() };
    spin.current.dragging = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) moved.current = true;
    const now = performance.now();
    spin.current.angle = d.angle + dx * .012;
    spin.current.speed = Math.max(-3, Math.min(3, (e.clientX - d.last) * .012 * 1000 / Math.max(8, now - d.time)));
    d.last = e.clientX; d.time = now;
  }
  function end() {
    drag.current = null;
    spin.current.dragging = false;
    spin.current.resumeAt = performance.now() + 1800;
  }
  function key(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault(); e.stopPropagation();
      spin.current.angle += e.key === "ArrowLeft" ? -.25 : .25;
      spin.current.resumeAt = performance.now() + 1800;
    } else if (onExpand && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault(); onExpand();
    }
  }
  return (
    <div className={"viewer-shell" + (staticView ? " viewer-static" : "")}>
      <div className="viewer-stage" role={staticView ? undefined : "group"}
        aria-label={staticView ? undefined : "Interactive garment. Drag or use arrow keys to rotate."}
        tabIndex={staticView ? undefined : 0} onKeyDown={staticView ? undefined : key}
        onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
        onLostPointerCapture={() => { if (drag.current) end(); }}
        onClick={() => { if (!moved.current) onExpand?.(); }}>
        <ClothCanvas p={p} color={color} size={size} spin={spin} staticView={staticView} autoRotate={autoRotate} viewSide={viewSide} />
      </div>
    </div>
  );
}
