"use client";

import { startTransition, useActionState, useEffect } from "react";
import { submitTutor, type FormState } from "@/app/apply/actions";
import { Chips, cityOptions, Consent, Field, Honeypot, Input, programOptions, Section, Select, Success } from "./fields";

const initial: FormState = { ok: false, message: "" };

export function TutorForm() {
  const [state, action, pending] = useActionState(submitTutor, initial);
  const e = state.errors ?? {};

  // After submitting: on success scroll up to the thank-you message; on a field error jump to the first
  // field that needs fixing. Other errors stay where they are, right above the submit button.
  useEffect(() => {
    if (state.ok) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const first = Object.keys(state.errors ?? {})[0];
    if (first) {
      const el = document.getElementById(first) ?? document.querySelector<HTMLElement>(`[name="${first}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus({ preventScroll: true });
    }
  }, [state]);

  if (state.ok) {
    return (
      <Success
        title="Welcome to the team."
        body={state.message || "Thanks for volunteering! We'll email you about next steps and onboarding soon."}
      />
    );
  }

  return (
    <form
      className="relative space-y-6"
      noValidate
      onSubmit={(ev) => {
        // Submit manually so React doesn't clear the fields when there's a validation error.
        ev.preventDefault();
        const fd = new FormData(ev.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <Honeypot />

      <Section title="About you">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="First name" name="first_name" error={e.first_name} required>
            <Input name="first_name" autoComplete="given-name" invalid={!!e.first_name} />
          </Field>
          <Field label="Last name" name="last_name" error={e.last_name} required>
            <Input name="last_name" autoComplete="family-name" invalid={!!e.last_name} />
          </Field>
          <Field label="Email" name="email" error={e.email} required>
            <Input name="email" type="email" autoComplete="email" invalid={!!e.email} />
          </Field>
          <Field label="Phone" name="phone">
            <Input name="phone" type="tel" autoComplete="tel" />
          </Field>
          <Field label="School or college" name="school" error={e.school} required>
            <Input name="school" invalid={!!e.school} placeholder="e.g. Trinity College" />
          </Field>
          <Field label="Graduation year" name="grad_year">
            <Input name="grad_year" inputMode="numeric" placeholder="e.g. 2028" />
          </Field>
        </div>
      </Section>

      <Section title="How you'd like to help">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="City" name="city" error={e.city} required>
            <Select name="city" options={cityOptions} invalid={!!e.city} />
          </Field>
          <Field label="Format" name="format" error={e.format} required>
            <Select
              name="format"
              invalid={!!e.format}
              options={[
                { value: "in_person", label: "In person" },
                { value: "virtual", label: "Virtual" },
                { value: "either", label: "Either" },
              ]}
            />
          </Field>
          <Field label="Hours per week" name="hours_per_week">
            <Select
              name="hours_per_week"
              options={[
                { value: "1-2", label: "1–2 hours" },
                { value: "3-4", label: "3–4 hours" },
                { value: "5+", label: "5+ hours" },
              ]}
            />
          </Field>
          <Field label="Languages you speak" name="languages">
            <Input name="languages" placeholder="e.g. English, Spanish, Haitian Creole" />
          </Field>
        </div>
        <Field label="Programs" name="programs" error={e.programs} required>
          <Chips name="programs" options={programOptions} />
        </Field>
        <Field label="Subjects you can tutor" name="subjects">
          <Input name="subjects" placeholder="e.g. Math through Pre-Calc, essay writing, SSAT" />
        </Field>
        <Field label="Why do you want to be a tutor or mentor?" name="motivation">
          <textarea id="motivation" name="motivation" rows={4} className="field" />
        </Field>
        <Field label="How did you hear about us?" name="referral_source">
          <Input name="referral_source" />
        </Field>
        <Consent name="agreed_to_policy" error={e.agreed_to_policy}>
          I understand I&apos;ll be working with minors. I agree to follow Locked and Stocked&apos;s student safety
          guidelines and complete any required background check or training before working with students.
        </Consent>
      </Section>

      {state.message && !state.ok && <p className="text-sm text-red-700">{state.message}</p>}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-14 w-full items-center justify-center bg-dark px-8 text-xs font-bold uppercase tracking-[2px] text-on-dark transition hover:bg-black disabled:opacity-60 sm:w-auto"
      >
        {pending ? "Submitting…" : "Submit application →"}
      </button>
    </form>
  );
}
