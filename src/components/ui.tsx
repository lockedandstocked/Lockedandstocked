import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import Link from "next/link";

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  // Use the page's own max width when one is passed, otherwise the default 1200px.
  const width = /(^|\s)max-w-/.test(className) ? "" : "max-w-[1200px]";
  return <div className={`mx-auto px-4 sm:px-6 ${width} ${className}`}>{children}</div>;
}

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/**
 * The square button with an arrow box on the right, same as the original site.
 * "dark" = black button (for white sections), "light" = white button (for black sections).
 */
export function ArrowButton({
  href,
  children,
  tone = "dark",
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  tone?: "dark" | "light";
  className?: string;
}) {
  const shell = tone === "dark" ? "bg-dark text-on-dark hover:bg-black" : "bg-white text-fg hover:bg-surface-2";
  const box = tone === "dark" ? "bg-white text-fg" : "bg-dark text-on-dark";
  const external = href.startsWith("http") || href.startsWith("mailto:");
  const inner = (
    <>
      <span className="flex flex-1 items-center justify-center px-5 py-3 text-xs font-bold uppercase tracking-[2px]">{children}</span>
      <span className={`m-2 grid w-10 shrink-0 place-items-center ${box}`}>
        <Arrow />
      </span>
    </>
  );
  const cls = `inline-flex min-h-14 items-stretch transition ${shell} ${className}`;
  return external ? (
    <a href={href} className={cls}>{inner}</a>
  ) : (
    <Link href={href} className={cls}>{inner}</Link>
  );
}

/** The "— GET INVOLVED —" outlined button. */
export function OutlineButton({ href, children, tone = "light" }: { href: string; children: React.ReactNode; tone?: "light" | "dark" }) {
  const c = tone === "light" ? "border-white/70 text-white hover:bg-white hover:text-fg" : "border-fg text-fg hover:bg-dark hover:text-on-dark";
  return (
    <Link href={href} className={`inline-flex items-center gap-3 border px-5 py-3 text-xs font-bold uppercase tracking-[2px] transition ${c}`}>
      <span aria-hidden>—</span>
      {children}
      <span aria-hidden>—</span>
    </Link>
  );
}

/** Scrolling "THE FUTURE IS YOURS" banner. */
export function Marquee({ text, tone = "light", star = true }: { text: string; tone?: "light" | "dark"; star?: boolean }) {
  const items = Array.from({ length: 8 });
  const shell = tone === "dark" ? "bg-black text-white" : "border-y border-line bg-page text-fg";
  return (
    <div className={`overflow-hidden py-5 ${shell}`} aria-label={text}>
      <div className="marquee-track flex w-max">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0" aria-hidden="true">
            {items.map((_, i) => (
              <span key={i} className={`flex items-center gap-10 pr-10 font-heading text-3xl font-medium tracking-[0.023em] sm:text-4xl ${tone === "light" ? "uppercase" : ""}`}>
                {text}
                {star && <svg width="0.8em" height="0.8em" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.6H22l-6.2 4.6 2.4 7.6L12 17.2l-6.2 4.6 2.4-7.6L2 9.6h7.6z" /></svg>}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Shows /public/images/<file> if it exists; otherwise a labeled gray box telling you which file to add.
 */
export function Photo({
  file,
  alt,
  className = "",
  priority = false,
  caption,
  grayscale = false,
  position = "center",
}: {
  file: string;
  alt: string;
  className?: string;
  priority?: boolean;
  caption?: string;
  grayscale?: boolean;
  position?: string;
}) {
  const exists = fs.existsSync(path.join(process.cwd(), "public", "images", file));
  return (
    <figure className={className}>
      <div className="relative h-full min-h-[240px] w-full overflow-hidden bg-surface-2">
        {exists ? (
          <Image src={`/images/${file}`} alt={alt} fill priority={priority} sizes="(max-width: 768px) 100vw, 50vw" className={`object-cover ${grayscale ? "grayscale" : ""}`} style={{ objectPosition: position }} />
        ) : (
          <div className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-muted">
            <span>
              📷 Photo goes here
              <br />
              <code className="text-xs">public/images/{file}</code>
            </span>
          </div>
        )}
      </div>
      {caption && <figcaption className="bg-cream px-3 py-2 text-sm text-muted">{caption}</figcaption>}
    </figure>
  );
}

export function PageTitle({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="pb-10 pt-16 text-center sm:pt-20">
      <h1 className="text-4xl font-bold sm:text-5xl">{title}</h1>
      {intro && <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">{intro}</p>}
    </div>
  );
}

export function Placeholder({ children }: { children: React.ReactNode }) {
  return (
    <div className="border border-dashed border-gold-ink bg-cream p-4 text-sm text-gold-ink">
      ✏️ {children}
    </div>
  );
}
