"use client";

import Image from "next/image";
import { useState } from "react";

/** Big photo with a row of thumbnails underneath, like the galleries on the original site. */
export function Gallery({ photos, label }: { photos: string[]; label: string }) {
  const [i, setI] = useState(0);
  const go = (d: number) => setI((n) => (n + d + photos.length) % photos.length);

  return (
    <div>
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/20 sm:aspect-[16/9]">
        <Image key={photos[i]} src={photos[i]} alt={`${label}, photo ${i + 1} of ${photos.length}`} fill sizes="(max-width: 1200px) 100vw, 1100px" className="object-cover" />
        {photos.length > 1 && (
          <>
            <button type="button" aria-label="Previous photo" onClick={() => go(-1)} className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center bg-white/90 text-fg hover:bg-white">‹</button>
            <button type="button" aria-label="Next photo" onClick={() => go(1)} className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center bg-white/90 text-fg hover:bg-white">›</button>
          </>
        )}
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {photos.map((src, n) => (
          <button
            key={src}
            type="button"
            aria-label={`Show photo ${n + 1}`}
            onClick={() => setI(n)}
            className={`relative h-14 w-20 shrink-0 overflow-hidden border-2 transition ${n === i ? "border-current" : "border-transparent opacity-70 hover:opacity-100"}`}
          >
            <Image src={src} alt="" fill sizes="80px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
