import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isValidDateKey, dateKeyToDate, formatSundayLabel } from "@/lib/sundays";

export default async function SundayReadOnlyPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  await requireUser();

  const { date: dateKey } = await params;
  if (!isValidDateKey(dateKey)) notFound();

  const service = await prisma.service.findUnique({
    where: { date: dateKeyToDate(dateKey) },
    include: {
      assignments: { include: { user: true }, orderBy: { createdAt: "asc" } },
      songs: { orderBy: { order: "asc" } },
    },
  });

  const assignments = service?.assignments ?? [];
  const songs = service?.songs ?? [];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-lg font-bold text-slate-900">{formatSundayLabel(dateKeyToDate(dateKey))}</h1>
        {service?.notes && <p className="mt-1 text-sm text-slate-500">{service.notes}</p>}
      </div>

      <section>
        <h2 className="font-semibold text-slate-900">Lineup</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {assignments.map((assignment) => (
            <li
              key={assignment.id}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
            >
              <span className="font-medium">{assignment.role}</span> — {assignment.user.name}
            </li>
          ))}
          {assignments.length === 0 && <p className="text-sm text-slate-500">Not scheduled yet.</p>}
        </ul>
      </section>

      <section>
        <h2 className="font-semibold text-slate-900">Song Set</h2>
        <ul className="mt-3 flex flex-col gap-3">
          {songs.map((song) => (
            <li key={song.id} className="rounded-lg border border-slate-200 bg-white p-3">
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
            </li>
          ))}
          {songs.length === 0 && <p className="text-sm text-slate-500">No songs added yet.</p>}
        </ul>
      </section>
    </div>
  );
}
