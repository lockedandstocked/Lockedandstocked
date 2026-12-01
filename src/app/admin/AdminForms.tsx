"use client";

import { useActionState, useEffect, useRef } from "react";
import { addStudent, addTutor, deleteRecord, type AddState } from "./data-actions";

const programs = [
  ["tutoring", "Tutoring"],
  ["mentorship", "Mentorship"],
  ["boarding", "Boarding school"],
  ["summer", "Summer Program"],
];
const cities = ["Hartford", "New York City", "Boston", "Other"];
const grades = ["4", "5", "6", "7", "8", "9", "10", "11", "12"];

function Programs() {
  return (
    <div className="flex flex-wrap gap-3 text-sm">
      {programs.map(([v, l]) => (
        <label key={v} className="flex items-center gap-1.5">
          <input type="checkbox" name="programs" value={v} className="accent-[#161616]" /> {l}
        </label>
      ))}
    </div>
  );
}

/** Checkbox list for pairing a student with one or more tutors. */
export function TutorPicker({ tutors, selected }: { tutors: { id: string; name: string }[]; selected: string[] }) {
  if (tutors.length === 0) return <p className="text-sm text-muted">No tutors yet. Add one on the Tutors tab.</p>;
  return (
    <fieldset className="max-h-48 space-y-1 overflow-y-auto border border-line bg-white p-3">
      <legend className="px-1 text-xs uppercase tracking-wider text-muted">Tutors (pick one or more)</legend>
      {tutors.map((t) => (
        <label key={t.id} className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="tutor_ids" value={t.id} defaultChecked={selected.includes(t.id)} className="accent-[#161616]" />
          {t.name}
        </label>
      ))}
    </fieldset>
  );
}

function Status({ state }: { state: AddState }) {
  if (!state.message) return null;
  return <p className={`text-sm ${state.ok ? "text-emerald-800" : "text-red-700"}`}>{state.message}</p>;
}

function useResetOnSuccess(state: AddState) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return ref;
}

export function AddStudentForm({ tutors }: { tutors: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(addStudent, {});
  const ref = useResetOnSuccess(state);
  return (
    <details className="rounded-xl border border-line bg-cream p-4" open={state.message ? true : undefined}>
      <summary className="cursor-pointer text-sm font-semibold">+ Add a student manually</summary>
      <form ref={ref} action={action} className="mt-4 grid gap-3 sm:grid-cols-2">
        <input name="first_name" required placeholder="Student first name *" className="field" />
        <input name="last_name" required placeholder="Student last name *" className="field" />
        <select name="grade" required defaultValue="" className="field">
          <option value="" disabled>Grade *</option>
          {grades.map((g) => <option key={g} value={g}>Grade {g}</option>)}
        </select>
        <select name="city" required defaultValue="" className="field">
          <option value="" disabled>City *</option>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input name="school" placeholder="Current school" className="field" />
        <input name="student_email" type="email" placeholder="Student email" className="field" />
        <input name="guardian_name" placeholder="Parent / guardian name" className="field" />
        <input name="guardian_email" type="email" placeholder="Parent / guardian email" className="field" />
        <input name="guardian_phone" placeholder="Parent / guardian phone" className="field" />
        <select name="submitted_by" defaultValue="parent" className="field" aria-label="Info provided by">
          <option value="parent">Info from: parent / guardian</option>
          <option value="student">Info from: student</option>
          <option value="school">Info from: school / counselor</option>
        </select>
        <div className="sm:col-span-2"><Programs /></div>
        <input name="subjects" placeholder="Subjects or goals" className="field sm:col-span-2" />
        <div className="sm:col-span-2">
          <TutorPicker tutors={tutors} selected={[]} />
        </div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" name="guardian_consent" className="accent-[#161616]" /> Parent/guardian has agreed to be contacted
        </label>
        <textarea name="staff_notes" rows={2} placeholder="Staff notes (optional)" className="field sm:col-span-2" />
        <div className="flex items-center gap-3 sm:col-span-2">
          <button disabled={pending} className="rounded-full bg-dark px-5 py-2 text-sm font-medium text-on-dark hover:bg-black disabled:opacity-60">
            {pending ? "Adding…" : "Add student"}
          </button>
          <Status state={state} />
        </div>
      </form>
    </details>
  );
}

export function AddTutorForm() {
  const [state, action, pending] = useActionState(addTutor, {});
  const ref = useResetOnSuccess(state);
  return (
    <details className="rounded-xl border border-line bg-cream p-4" open={state.message ? true : undefined}>
      <summary className="cursor-pointer text-sm font-semibold">+ Add a tutor manually</summary>
      <form ref={ref} action={action} className="mt-4 grid gap-3 sm:grid-cols-2">
        <input name="first_name" required placeholder="First name *" className="field" />
        <input name="last_name" required placeholder="Last name *" className="field" />
        <input name="email" type="email" required placeholder="Email *" className="field" />
        <input name="phone" placeholder="Phone" className="field" />
        <input name="school" required placeholder="School or college *" className="field" />
        <select name="city" required defaultValue="" className="field">
          <option value="" disabled>City *</option>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select name="format" defaultValue="either" className="field" aria-label="Format">
          <option value="in_person">In person</option>
          <option value="virtual">Virtual</option>
          <option value="either">In person or virtual</option>
        </select>
        <input name="languages" placeholder="Languages" className="field" />
        <div className="sm:col-span-2"><Programs /></div>
        <input name="subjects" placeholder="Subjects they can tutor" className="field sm:col-span-2" />
        <textarea name="staff_notes" rows={2} placeholder="Staff notes (optional)" className="field sm:col-span-2" />
        <div className="flex items-center gap-3 sm:col-span-2">
          <button disabled={pending} className="rounded-full bg-dark px-5 py-2 text-sm font-medium text-on-dark hover:bg-black disabled:opacity-60">
            {pending ? "Adding…" : "Add tutor"}
          </button>
          <Status state={state} />
        </div>
      </form>
    </details>
  );
}

export function DeleteButton({ table, id, name }: { table: "students" | "tutors"; id: string; name: string }) {
  const warning =
    table === "students"
      ? `Delete ${name}? This permanently removes their record and everything in the portal for them (assignments, uploaded files, feedback, session logs). This can't be undone.`
      : `Delete ${name}? Any students paired with them will become unpaired. This can't be undone.`;
  return (
    <form
      action={deleteRecord}
      onSubmit={(e) => {
        if (!window.confirm(warning)) e.preventDefault();
      }}
    >
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={id} />
      <button className="text-sm text-red-700 underline underline-offset-2 hover:text-red-900">Delete {table === "students" ? "student" : "tutor"}</button>
    </form>
  );
}
