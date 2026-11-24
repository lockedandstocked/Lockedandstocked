"use client";

export function Field({
  label,
  name,
  error,
  hint,
  required,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-[15px] font-semibold text-fg">
        {label} {required && <span className="text-gold-ink">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  const { invalid, ...rest } = props;
  return <input id={rest.name} {...rest} className={`field ${invalid ? "!border-red-600" : ""}`} />;
}

export function Select({
  name,
  options,
  defaultValue,
  invalid,
  placeholder = "Select…",
}: {
  name: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
  invalid?: boolean;
  placeholder?: string;
}) {
  return (
    <select id={name} name={name} defaultValue={defaultValue ?? ""} className={`field ${invalid ? "!border-red-600" : ""}`}>
      <option value="" disabled>
        {placeholder}
      </option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Chips({
  name,
  options,
  defaultValues = [],
}: {
  name: string;
  options: { value: string; label: string }[];
  defaultValues?: string[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <label key={o.value} className="cursor-pointer">
          <input type="checkbox" name={name} value={o.value} defaultChecked={defaultValues.includes(o.value)} className="peer sr-only" />
          <span className="inline-block border border-line bg-white px-4 py-2 text-[15px] text-fg transition hover:border-fg peer-checked:border-dark peer-checked:bg-dark peer-checked:text-on-dark peer-focus-visible:ring-2 peer-focus-visible:ring-gold">
            {o.label}
          </span>
        </label>
      ))}
    </div>
  );
}

export function Consent({ name, error, children }: { name: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 border border-line bg-cream p-4 text-[15px] text-fg">
        <input type="checkbox" name={name} className="mt-0.5 h-4 w-4 shrink-0 accent-[#161616]" />
        <span>{children}</span>
      </label>
      {error && <p className="mt-1.5 text-xs text-red-700">{error}</p>}
    </div>
  );
}

export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
      <label>
        Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-5 border border-line bg-white p-5 sm:p-7">
      <legend className="px-2 font-heading text-lg font-bold uppercase tracking-[2px] text-fg">{title}</legend>
      {children}
    </fieldset>
  );
}

export function Success({ title, body }: { title: string; body: string }) {
  return (
    <div className="border border-line bg-cream p-10 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gold text-2xl text-fg">✓</div>
      <h2 className="mt-5 text-3xl font-bold">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-muted">{body}</p>
    </div>
  );
}

export const cityOptions = [
  { value: "Hartford", label: "Hartford, CT" },
  { value: "New York City", label: "New York City, NY" },
  { value: "Boston", label: "Boston, MA" },
  { value: "Other", label: "Other / virtual" },
];

export const programOptions = [
  { value: "tutoring", label: "Tutoring" },
  { value: "mentorship", label: "Mentorship" },
  { value: "boarding", label: "Boarding school applications" },
  { value: "summer", label: "Summer Program" },
];
