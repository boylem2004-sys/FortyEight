"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Compass, MapPin, PawPrint } from "lucide-react";
import { useEffect, useRef } from "react";
import photos from "./weekend.png";

const scenes = ["Rooftop drinks", "Game day", "Live music", "Trail walks", "Dinner", "Nightlife"];

function Print({ index }: { index: number }) {
  return (
    <span className="print-image">
      <Image
        src={photos}
        alt=""
        loading="eager"
        draggable={false}
        style={{
          width: "306%",
          maxWidth: "none",
          height: "auto",
          position: "absolute",
          left: -1 - 102 * (index % 3) + "%",
          top: -1 - 102 * Math.floor(index / 3) + "%",
        }}
      />
    </span>
  );
}

export function Weekend() {
  const hero = useRef<HTMLElement>(null);
  const story = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = story.current;
    if (!node || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          node.classList.add("in-view");
          observer.disconnect();
        }
      },
      { threshold: 0.14 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="weekend-home">
      <section
        className="weekend-hero"
        ref={hero}
        onPointerMove={(event) => {
          if (
            event.pointerType !== "mouse" ||
            matchMedia("(prefers-reduced-motion: reduce)").matches
          )
            return;
          const rect = event.currentTarget.getBoundingClientRect();
          const style = event.currentTarget.style;
          style.setProperty("--dx", ((event.clientX - rect.left) / rect.width - 0.5) * 24 + "px");
          style.setProperty("--dy", ((event.clientY - rect.top) / rect.height - 0.5) * 22 + "px");
        }}
        onPointerLeave={() => {
          hero.current?.style.removeProperty("--dx");
          hero.current?.style.removeProperty("--dy");
        }}
      >
        <div className="photo-orbit" aria-hidden>
          {scenes.map((scene, i) => (
            <div key={scene} className={"print print-" + i}>
              <div className="print-drift">
                <div className="print-paper">
                  <Print index={i} />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="weekend-copy">
          <p className="city-mark">
            <MapPin size={16} aria-hidden /> Philadelphia, PA
          </p>
          <h1>
            What&apos;s
            <br /> happening
            <br /> <span>this weekend?</span>
          </h1>
          <p className="weekend-sub">
            Discover new experiences, match with friends and make the most of your 48 hours.
          </p>
          <div className="hero-actions">
            <Link href="/?planner=1">
              Plan My Weekend <ArrowUpRight aria-hidden />
            </Link>
            <Link href="/?discover=1">
              <Compass aria-hidden /> Start Discovering
            </Link>
          </div>
        </div>
      </section>
      <section className="weekend-story" ref={story}>
        <div className="story-copy">
          <Image src="/retriever.svg" width={84} height={84} alt="" />
          <h2>
            Get the group
            <br />
            out of the chat.
          </h2>
          <p>
            Pick a few categories, then choose Discover With Friends. Send one link and see what
            everyone’s up for once the votes are in.
          </p>
          <Link href="/?discover=1">
            Find your match <ArrowUpRight aria-hidden />
          </Link>
        </div>
        <div className="story-fan" aria-hidden>
          {[5, 1, 0].map((i) => (
            <div key={i} className="print-paper">
              <Print index={i} />
            </div>
          ))}
          <PawPrint className="paw-stamp" />
        </div>
      </section>
    </div>
  );
}
