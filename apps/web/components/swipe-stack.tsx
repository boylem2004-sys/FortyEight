"use client";

import { Heart, X } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { Button } from "./ui/button";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pose = (x: number, y: number) =>
  "translate3d(" + x + "px," + y + "px,0) rotate(" + Math.max(-22, Math.min(22, x / 18)) + "deg)";

// Damped spring with unit mass, integrated in fixed steps for consistent release at any refresh rate.
function release(x: number, y: number, velocity: number, target: number) {
  const frames: Keyframe[] = [];
  const steps = target ? 30 : 60;
  let vy = 0;
  for (let i = 0; i < steps; i++) {
    frames.push({ transform: pose(x, y), opacity: target ? Math.min(1, (steps - i) / 14) : 1 });
    velocity += ((target - x) * 310 - velocity * 25) / 120;
    vy += ((target ? -48 - y : -y) * 310 - vy * 25) / 120;
    x += velocity / 120;
    y += vy / 120;
  }
  frames.push({ transform: pose(target, 0), opacity: target ? 0 : 1 });
  return frames;
}

export function SwipeStack({
  children,
  behind,
  vote,
  category = false,
}: {
  children: ReactNode;
  behind: ReactNode[];
  vote: (yes: boolean) => void;
  category?: boolean;
}) {
  const front = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ x: number; y: number; time: number } | null>(null);
  const moved = useRef(false);
  const leaving = useRef(false);
  const animation = useRef<Animation | null>(null);

  function settle(yes: boolean | null, x = 0, y = 0, velocity = 0) {
    const card = front.current;
    if (!card || leaving.current) return;
    gesture.current = null;
    animation.current?.cancel();
    card.style.transform = "";
    if (yes !== null) {
      leaving.current = true;
      card.dataset.direction = yes ? "yes" : "no";
    } else delete card.dataset.direction;
    const finish = () => {
      if (yes !== null && card.isConnected) vote(yes);
    };
    if (reduced() || !card.animate || (yes === null && !x && !y)) return finish();
    const target = yes === null ? 0 : (yes ? 1 : -1) * Math.max(520, innerWidth * 0.72);
    animation.current = card.animate(release(x, y, velocity, target), {
      duration: target ? 250 : 500,
      fill: target ? "forwards" : "none",
    });
    animation.current.onfinish = finish;
  }

  return (
    <>
      <div className="swipe-stack">
        {behind.map((content, i) => (
          <div className={"under-card layer-" + i} key={i} aria-hidden inert>
            {content}
          </div>
        ))}
        <div className="deal-card">
          <div
            ref={front}
            className="live-card"
            onPointerDown={(e) => {
              if (
                !e.isPrimary ||
                e.button ||
                leaving.current ||
                (e.target as Element).closest("a,button")
              )
                return;
              animation.current?.cancel();
              gesture.current = { x: e.clientX, y: e.clientY, time: e.timeStamp };
              moved.current = false;
              (e.currentTarget.querySelector("article") ?? e.currentTarget).setPointerCapture(
                e.pointerId,
              );
            }}
            onPointerMove={(e) => {
              const origin = gesture.current;
              if (!origin || !e.isPrimary) return;
              const x = e.clientX - origin.x;
              if (Math.abs(x) > 7) moved.current = true;
              if (!moved.current) return;
              const card = e.currentTarget;
              card.style.transform = pose(x, (e.clientY - origin.y) * 0.48);
              card.dataset.direction = Math.abs(x) < 18 ? "" : x > 0 ? "yes" : "no";
            }}
            onPointerCancel={() => {
              moved.current = true;
              settle(null);
            }}
            onPointerUp={(e) => {
              const origin = gesture.current;
              if (!origin || !e.isPrimary) return;
              const dx = e.clientX - origin.x;
              const dy = e.clientY - origin.y;
              const speed = (1000 * dx) / Math.max(40, e.timeStamp - origin.time);
              const commit =
                Math.abs(dx) > Math.abs(dy) * 0.75 &&
                (Math.abs(dx) >= 70 || (Math.abs(dx) > 34 && Math.abs(speed) > 650));
              if (Math.abs(dx) > 7) moved.current = true;
              settle(commit ? dx > 0 : null, dx, dy * 0.48, Math.max(-1350, Math.min(speed, 1350)));
            }}
            onClickCapture={(e) => {
              if (e.detail && moved.current && !(e.target as Element).closest("a"))
                e.stopPropagation();
            }}
          >
            {children}
            <span aria-hidden className="vote-symbol heart-stamp">
              <Heart fill="currentColor" />
            </span>
            <span aria-hidden className="vote-symbol pass-stamp">
              <X />
            </span>
          </div>
        </div>
      </div>
      <div className="vote-actions">
        <Button variant="outline" onClick={() => settle(false)}>
          <X aria-hidden />
          {category ? "Skip" : "Pass"}
        </Button>
        <Button onClick={() => settle(true)}>
          <Heart aria-hidden />
          {category ? "Explore" : "Interested"}
        </Button>
      </div>
    </>
  );
}
