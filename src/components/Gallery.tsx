"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

/**
 * Auto-playing photo carousel like the galleries on the original site:
 * a large center photo with the previous/next photos peeking on each side,
 * and a thumbnail strip underneath. Pauses on hover/focus and for reduced-motion users.
 */
export function Gallery({ photos, label, interval = 4000 }: { photos: string[]; label: string; interval?: number }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const n = photos.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
  }, []);

  useEffect(() => {
    if (paused || reduced || n < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), interval);
    return () => clearInterval(t);
  }, [paused, reduced, n, interval]);

  const prev = photos[(i - 1 + n) % n];
  const next = photos[(i + 1) % n];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      aria-roledescription="carousel"
      aria-label={label}
    >
      <div className="relative grid h-[300px] grid-cols-1 gap-1 sm:h-[460px] md:grid-cols-[1fr_1.4fr_1fr]">
        <button type="button" aria-label="Previous photo" onClick={() => go(-1)} className="relative hidden overflow-hidden md:block">
          <Image src={prev} alt="" fill sizes="30vw" className="object-cover opacity-60 transition hover:opacity-80" />
        </button>
        <div className="relative overflow-hidden">
          <Image
            key={photos[i]}
            src={photos[i]}
            alt={`${label}, photo ${i + 1} of ${n}`}
            fill
            sizes="(max-width: 768px) 100vw, 45vw"
            className="animate-[fadein_.5s_ease] object-cover"
          />
        </div>
        <button type="button" aria-label="Next photo" onClick={() => go(1)} className="relative hidden overflow-hidden md:block">
          <Image src={next} alt="" fill sizes="30vw" className="object-cover opacity-60 transition hover:opacity-80" />
        </button>

        {/* Arrow buttons for phones, where the side photos are hidden */}
        <button type="button" aria-label="Previous photo" onClick={() => go(-1)} className="absolute left-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center bg-white/90 text-xl text-fg md:hidden">‹</button>
        <button type="button" aria-label="Next photo" onClick={() => go(1)} className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center bg-white/90 text-xl text-fg md:hidden">›</button>
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {photos.map((src, k) => (
          <button
            key={src}
            type="button"
            aria-label={`Show photo ${k + 1}`}
            aria-current={k === i}
            onClick={() => setI(k)}
            className={`relative h-14 w-20 shrink-0 overflow-hidden border-2 transition ${k === i ? "border-current" : "border-transparent opacity-70 hover:opacity-100"}`}
          >
            <Image src={src} alt="" fill sizes="80px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
