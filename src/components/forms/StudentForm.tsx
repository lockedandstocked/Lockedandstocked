"use client";

import { startTransition, useActionState, useEffect } from "react";
import { submitStudent, type FormState } from "@/app/apply/actions";
import { Chips, cityOptions, Consent, Field, Honeypot, Input, programOptions, Section, Select, Success } from "./fields";

const initial: FormState = { ok: false, message: "" };

const grades = ["7", "8", "9", "10", "11", "12"].map((g) => ({ value: g, label: `Grade ${g}` }));

export function StudentForm({ program }: { program?: string }) {
  const [state, action, pending] = useActionState(submitStudent, initial);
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
        title="You're locked in."
        body={state.message || "Thanks for signing up! A member of our team will reach out to the student email you gave us within a few days."}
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
        <Field label="Who is filling out this form?" name="submitted_by" error={e.submitted_by} required>
          <Select
            name="submitted_by"
            invalid={!!e.submitted_by}
            options={[
              { value: "student", label: "Student" },
              { value: "parent", label: "Parent or guardian" },
              { value: "school", label: "Teacher, counselor or school" },
            ]}
          />
        </Field>
      </Section>

      <Section title="Student">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="First name" name="student_first_name" error={e.student_first_name} required>
            <Input name="student_first_name" autoComplete="off" invalid={!!e.student_first_name} />
          </Field>
          <Field label="Last name" name="student_last_name" error={e.student_last_name} required>
            <Input name="student_last_name" autoComplete="off" invalid={!!e.student_last_name} />
          </Field>
          <Field label="Student email" name="student_email" error={e.student_email} required hint="We'll send updates and your tutor match here.">
            <Input name="student_email" type="email" invalid={!!e.student_email} />
          </Field>
          <Field label="Current grade" name="grade" error={e.grade} required>
            <Select name="grade" options={grades} invalid={!!e.grade} />
          </Field>
          <Field label="Current school" name="school">
            <Input name="school" />
          </Field>
          <Field label="City" name="city" error={e.city} required>
            <Select name="city" options={cityOptions} invalid={!!e.city} />
          </Field>
          <Field label="Languages spoken at home" name="languages" hint="Helps us match a mentor who shares them.">
            <Input name="languages" placeholder="e.g. English, Spanish" />
          </Field>
          <Field label="How did you hear about us?" name="referral_source">
            <Input name="referral_source" />
          </Field>
        </div>
        <Field label="What are you interested in?" name="programs" error={e.programs} required>
          <Chips name="programs" options={programOptions} defaultValues={program ? [program] : []} />
        </Field>
        <Field label="Subjects or goals" name="subjects">
          <Input name="subjects" placeholder="e.g. Algebra, essay writing, SSAT prep" />
        </Field>
      </Section>

      <Section title="Parent or guardian (if available)">
        <p className="text-sm text-muted">
          Optional. If you add a parent or guardian, we&apos;ll copy them on important emails like your tutor match.
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" name="guardian_name">
            <Input name="guardian_name" autoComplete="off" />
          </Field>
          <Field label="Email" name="guardian_email" error={e.guardian_email}>
            <Input name="guardian_email" type="email" autoComplete="off" invalid={!!e.guardian_email} />
          </Field>
          <Field label="Phone" name="guardian_phone">
            <Input name="guardian_phone" type="tel" autoComplete="off" />
          </Field>
        </div>
      </Section>

      <Section title="Almost done">
        <Field label="Anything else we should know?" name="notes">
          <textarea id="notes" name="notes" rows={3} className="field" />
        </Field>
        <Consent name="age_13" error={e.age_13}>
          The student is <strong>13 or older</strong>. Locked and Stocked&apos;s online sign-up, student portal, online
          tutoring and mentorship, and boarding school application program are for students 13 and older.{" "}
          <a href="/eligibility-privacy" target="_blank" className="underline underline-offset-2">Eligibility &amp; Privacy</a>
        </Consent>
        <Consent name="guardian_consent" error={e.guardian_consent}>
          I agree to Locked and Stocked contacting me (and my parent or guardian, if listed) about its free programs. We
          only use this information to support the student and never sell it.
        </Consent>
      </Section>

      {state.message && !state.ok && <p className="text-sm text-red-700">{state.message}</p>}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-14 w-full items-center justify-center bg-dark px-8 text-xs font-bold uppercase tracking-[2px] text-on-dark transition hover:bg-black disabled:opacity-60 sm:w-auto"
      >
        {pending ? "Submitting…" : "Submit sign-up →"}
      </button>
    </form>
  );
}
