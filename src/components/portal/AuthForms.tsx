"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { forgotPassword, resetPassword, signIn, signUp, type AuthState } from "@/app/portal/auth-actions";
import { Field, Honeypot, Input } from "@/components/forms/fields";

const init: AuthState = {};

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button
      disabled={pending}
      className="inline-flex min-h-12 w-full items-center justify-center bg-dark px-6 text-xs font-bold uppercase tracking-[2px] text-on-dark transition hover:bg-black disabled:opacity-60"
    >
      {pending ? "Please wait…" : children}
    </button>
  );
}

function Message({ state }: { state: AuthState }) {
  if (!state.message) return null;
  return (
    <p className={`text-sm ${state.ok ? "border border-line bg-cream p-3 text-fg" : "text-red-700"}`} role="status">
      {state.message}
    </p>
  );
}

export function LoginForm({ next, linkError }: { next?: string; linkError?: boolean }) {
  const [state, action, pending] = useActionState(signIn, init);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next ?? ""} />
      {linkError && <p className="text-sm text-red-700">That link expired or was already used. Log in, or request a new reset link.</p>}
      <Field label="Email" name="email">
        <Input name="email" type="email" autoComplete="email" required />
      </Field>
      <Field label="Password" name="password">
        <Input name="password" type="password" autoComplete="current-password" required />
      </Field>
      <Message state={state} />
      <Submit pending={pending}>Log in</Submit>
      <div className="flex justify-between text-sm">
        <Link href="/portal/forgot" className="underline underline-offset-2 hover:text-gold-ink">Forgot password?</Link>
        <Link href="/portal/signup" className="underline underline-offset-2 hover:text-gold-ink">Create an account</Link>
      </div>
    </form>
  );
}

export function SignupForm() {
  const [state, action, pending] = useActionState(signUp, init);
  const [role, setRole] = useState("");
  const e = state.errors ?? {};
  if (state.ok) {
    return (
      <div className="space-y-4 border border-line bg-cream p-6 text-center">
        <p className="font-heading text-2xl font-medium">Almost there!</p>
        <p className="text-muted">{state.message}</p>
        <Link href="/portal/login" className="inline-block font-semibold underline underline-offset-2">Go to log in</Link>
      </div>
    );
  }
  return (
    <form action={action} className="relative space-y-5" noValidate>
      <Honeypot />
      <Field label="I am a…" name="role" error={e.role} required>
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            ["student", "Student"],
            ["guardian", "Parent / guardian"],
            ["tutor", "Tutor / mentor"],
          ].map(([value, label]) => (
            <label key={value} className="h-full cursor-pointer">
              <input type="radio" name="role" value={value} className="peer sr-only" onChange={() => setRole(value)} />
              <span className="flex h-full items-center justify-center border border-line px-3 py-3 text-center text-[15px] transition hover:border-fg peer-checked:border-dark peer-checked:bg-dark peer-checked:text-on-dark peer-focus-visible:ring-2 peer-focus-visible:ring-gold">
                {label}
              </span>
            </label>
          ))}
        </div>
      </Field>
      <Field label="Full name" name="full_name" error={e.full_name} required>
        <Input name="full_name" autoComplete="name" invalid={!!e.full_name} />
      </Field>
      <Field label="Email" name="email" error={e.email} required hint="Use the same email you put on your sign-up form, so we can match you quickly.">
        <Input name="email" type="email" autoComplete="email" invalid={!!e.email} />
      </Field>
      <Field label="Password" name="password" error={e.password} required hint="At least 8 characters.">
        <Input name="password" type="password" autoComplete="new-password" invalid={!!e.password} />
      </Field>
      {role === "guardian" && (
        <Field label="Your student's full name(s)" name="child_names" error={e.child_names} required>
          <Input name="child_names" placeholder="e.g. Jordan Smith" invalid={!!e.child_names} />
        </Field>
      )}
      {(role === "student" || role === "tutor") && (
        <Field label={role === "student" ? "Your school" : "Your school or college"} name="school">
          <Input name="school" />
        </Field>
      )}
      <Field label="Anything we should know? (optional)" name="note">
        <Input name="note" />
      </Field>
      {role === "student" && (
        <div>
          <label className="flex cursor-pointer items-start gap-3 border border-line bg-cream p-4 text-[15px]">
            <input type="checkbox" name="age_ok" className="mt-1 h-4 w-4 shrink-0 accent-[#161616]" />
            <span>I am 13 or older, or a parent or guardian is helping me create this account.</span>
          </label>
          {e.age_ok && <p className="mt-1.5 text-xs text-red-700">{e.age_ok}</p>}
        </div>
      )}
      <Message state={state} />
      <Submit pending={pending}>Create account</Submit>
      <p className="text-center text-sm text-muted">
        Already have an account? <Link href="/portal/login" className="font-semibold text-fg underline underline-offset-2">Log in</Link>
      </p>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(forgotPassword, init);
  return (
    <form action={action} className="space-y-5">
      <Field label="Email" name="email">
        <Input name="email" type="email" autoComplete="email" required />
      </Field>
      <Message state={state} />
      <Submit pending={pending}>Email me a reset link</Submit>
      <p className="text-center text-sm">
        <Link href="/portal/login" className="underline underline-offset-2">Back to log in</Link>
      </p>
    </form>
  );
}

export function ResetForm() {
  const [state, action, pending] = useActionState(resetPassword, init);
  return (
    <form action={action} className="space-y-5">
      <Field label="New password" name="password" hint="At least 8 characters.">
        <Input name="password" type="password" autoComplete="new-password" required />
      </Field>
      <Field label="Confirm new password" name="confirm">
        <Input name="confirm" type="password" autoComplete="new-password" required />
      </Field>
      <Message state={state} />
      <Submit pending={pending}>Save new password</Submit>
    </form>
  );
}
