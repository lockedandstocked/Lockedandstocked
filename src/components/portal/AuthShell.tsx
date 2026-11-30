export function AuthShell({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <>
      <section className="bg-black text-on-dark">
        <div className="mx-auto max-w-xl px-4 py-12 text-center sm:py-14">
          <p className="text-[11px] font-bold uppercase tracking-[2px] text-gold">Locked and Stocked Portal</p>
          <h1 className="mt-3 font-sans text-3xl font-bold sm:text-[38px]">{title}</h1>
          {intro && <p className="mx-auto mt-3 max-w-md text-white/85">{intro}</p>}
        </div>
      </section>
      <div className="mx-auto max-w-md px-4 py-12">{children}</div>
    </>
  );
}
