import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isValidDateKey, dateKeyToDate, formatSundayLabel } from "@/lib/sundays";
import {
  updateServiceNotes,
  addAssignment,
  removeAssignment,
  addSong,
  updateSong,
  deleteSong,
  moveSong,
} from "./actions";

const ROLE_SUGGESTIONS = ["Vocals", "Guitar", "Keys", "Drums", "Bass", "Sound"];

export default async function SundayDetailPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  await requireAdmin();

  const { date: dateKey } = await params;
  if (!isValidDateKey(dateKey)) notFound();

  const [service, ministers] = await Promise.all([
    prisma.service.findUnique({
      where: { date: dateKeyToDate(dateKey) },
      include: {
        assignments: { include: { user: true }, orderBy: { createdAt: "asc" } },
        songs: { orderBy: { order: "asc" } },
      },
    }),
    prisma.user.findMany({
      where: { role: "MINISTER", isActive: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const assignments = service?.assignments ?? [];
  const songs = service?.songs ?? [];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-lg font-bold text-slate-900">{formatSundayLabel(dateKeyToDate(dateKey))}</h1>

        <form action={updateServiceNotes.bind(null, dateKey)} className="mt-3 flex gap-2">
          <input
            type="text"
            name="notes"
            defaultValue={service?.notes ?? ""}
            placeholder="Notes for this Sunday (optional)"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button type="submit" className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600">
            Save
          </button>
        </form>
      </div>

      <section>
        <h2 className="font-semibold text-slate-900">Lineup</h2>

        <ul className="mt-3 flex flex-col gap-2">
          {assignments.map((assignment) => (
            <li
              key={assignment.id}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2"
            >
              <span className="text-sm text-slate-800">
                <span className="font-medium">{assignment.role}</span> — {assignment.user.name}
              </span>
              <form action={removeAssignment.bind(null, dateKey, assignment.id)}>
                <button type="submit" className="text-sm text-red-600">
                  Remove
                </button>
              </form>
            </li>
          ))}
          {assignments.length === 0 && <p className="text-sm text-slate-500">No one assigned yet.</p>}
        </ul>

        <form action={addAssignment.bind(null, dateKey)} className="mt-4 flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3">
          <select name="userId" required className="rounded-lg border border-slate-300 px-3 py-2 text-sm" defaultValue="">
            <option value="" disabled>
              Select a minister
            </option>
            {ministers.map((minister) => (
              <option key={minister.id} value={minister.id}>
                {minister.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            name="role"
            list="role-suggestions"
            required
            placeholder="Role (e.g. Vocals, Guitar)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <datalist id="role-suggestions">
            {ROLE_SUGGESTIONS.map((role) => (
              <option key={role} value={role} />
            ))}
          </datalist>
          <button type="submit" className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white">
            Add assignment
          </button>
        </form>
      </section>

      <section>
        <h2 className="font-semibold text-slate-900">Song Set</h2>

        <ul className="mt-3 flex flex-col gap-3">
          {songs.map((song, index) => (
            <li key={song.id} className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-slate-900">
                    {song.title}
                    {song.key && <span className="ml-2 text-sm text-slate-500">Key: {song.key}</span>}
                  </p>
                  {song.referenceUrl && (
                    <a
                      href={song.referenceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 underline"
                    >
                      Chord sheet / lyrics
                    </a>
                  )}
                  {song.harmonyNotes && (
                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{song.harmonyNotes}</p>
                  )}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <div className="flex gap-1">
                    <form action={moveSong.bind(null, dateKey, song.id, "up")}>
                      <button
                        type="submit"
                        disabled={index === 0}
                        className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-600 disabled:opacity-30"
                      >
                        ↑
                      </button>
                    </form>
                    <form action={moveSong.bind(null, dateKey, song.id, "down")}>
                      <button
                        type="submit"
                        disabled={index === songs.length - 1}
                        className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-600 disabled:opacity-30"
                      >
                        ↓
                      </button>
                    </form>
                  </div>
                  <form action={deleteSong.bind(null, dateKey, song.id)}>
                    <button type="submit" className="text-xs text-red-600">
                      Delete
                    </button>
                  </form>
                </div>
              </div>

              <details className="mt-2">
                <summary className="cursor-pointer text-xs text-slate-500">Edit</summary>
                <form action={updateSong.bind(null, dateKey, song.id)} className="mt-2 flex flex-col gap-2">
                  <input
                    type="text"
                    name="title"
                    defaultValue={song.title}
                    required
                    placeholder="Song title"
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    name="key"
                    defaultValue={song.key ?? ""}
                    placeholder="Key (e.g. G)"
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="url"
                    name="referenceUrl"
                    defaultValue={song.referenceUrl ?? ""}
                    placeholder="Chord sheet / lyrics link"
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <textarea
                    name="harmonyNotes"
                    defaultValue={song.harmonyNotes ?? ""}
                    placeholder="Harmony / vocal part notes"
                    rows={3}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <button type="submit" className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600">
                    Save changes
                  </button>
                </form>
              </details>
            </li>
          ))}
          {songs.length === 0 && <p className="text-sm text-slate-500">No songs added yet.</p>}
        </ul>

        <form action={addSong.bind(null, dateKey)} className="mt-4 flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3">
          <input
            type="text"
            name="title"
            required
            placeholder="Song title"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            name="key"
            placeholder="Key (e.g. G)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="url"
            name="referenceUrl"
            placeholder="Chord sheet / lyrics link"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            name="harmonyNotes"
            placeholder="Harmony / vocal part notes"
            rows={3}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button type="submit" className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white">
            Add song
          </button>
        </form>
      </section>
    </div>
  );
}
