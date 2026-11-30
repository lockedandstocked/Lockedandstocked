"use client";

/** A form that asks "Are you sure?" before running a destructive server action. */
export function ConfirmForm({
  action,
  message,
  fields,
  children,
}: {
  action: (fd: FormData) => Promise<void>;
  message: string;
  fields: Record<string, string>;
  children: React.ReactNode;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      {children}
    </form>
  );
}
