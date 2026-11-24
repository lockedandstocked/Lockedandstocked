"use client";

import { useActionState } from "react";
import { sendMagicLink } from "../auth-actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(sendMagicLink, { message: "" });
  return (
    <form action={action} className="space-y-4">
      <input name="email" type="email" required placeholder="you@lockedandstocked.com" className="field" autoComplete="email" />
      <button disabled={pending} className="w-full rounded-full bg-dark px-6 py-3 font-medium text-on-dark hover:bg-black disabled:opacity-60">
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
      {state.message && <p className="text-sm text-fg/70">{state.message}</p>}
    </form>
  );
}
