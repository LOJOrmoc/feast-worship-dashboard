"use client";

import { useActionState } from "react";
import { changePasswordAction, type ChangePasswordState } from "./actions";

const initialState: ChangePasswordState = {};

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changePasswordAction, initialState);

  return (
    <form action={formAction} className="mt-3 flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3">
      <input
        type="password"
        name="currentPassword"
        required
        placeholder="Current password"
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
      <input
        type="password"
        name="newPassword"
        required
        placeholder="New password"
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.success && <p className="text-sm text-green-600">Password updated.</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Saving..." : "Update password"}
      </button>
    </form>
  );
}
