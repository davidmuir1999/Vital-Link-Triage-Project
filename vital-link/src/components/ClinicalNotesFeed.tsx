"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { addClientNote } from "../actions/notes";
import { formatDateTime, roleLabel } from "../lib/format";
import { Button } from "./ui/button";

type Note = {
  id: string;
  message: string;
  timestamp: Date;
  author: {
    name: string;
    role: string;
  };
};

export default function ClinicalNotesFeed({
  patientId,
  initialNotes,
}: {
  patientId: string;
  initialNotes: Note[];
}) {
  const [newNote, setNewNote] = useState("");
  const [isPending, startTransition] = useTransition();
  const endRef = useRef<HTMLLIElement>(null);

  // Keep the most recent note in view (the list is chronological).
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [initialNotes.length]);

  const handleSaveNote = () => {
    if (!newNote.trim()) return;

    startTransition(async () => {
      const result = await addClientNote(patientId, newNote);
      if (result?.error) {
        toast.error(result.error);
      } else {
        setNewNote("");
      }
    });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ol className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {initialNotes.length === 0 ? (
          <li className="text-sm text-muted-foreground">No notes yet.</li>
        ) : (
          initialNotes.map((note) => (
            <li key={note.id} className="text-sm">
              <p className="flex flex-wrap items-baseline gap-x-1.5 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{note.author.name}</span>
                <span>{roleLabel(note.author.role)}</span>
                <span aria-hidden>·</span>
                <time className="tabular" dateTime={new Date(note.timestamp).toISOString()}>
                  {formatDateTime(note.timestamp)}
                </time>
              </p>
              <p className="mt-1 whitespace-pre-wrap text-foreground">{note.message}</p>
            </li>
          ))
        )}
        <li ref={endRef} aria-hidden />
      </ol>

      <div className="border-t bg-card p-4">
        <label htmlFor={`note-${patientId}`} className="sr-only">
          New note
        </label>
        <textarea
          id={`note-${patientId}`}
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          rows={3}
          placeholder="Add a note…"
          disabled={isPending}
          className="w-full resize-none rounded-md border border-input bg-card px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
        <div className="mt-2 flex justify-end">
          <Button size="sm" onClick={handleSaveNote} disabled={isPending || !newNote.trim()}>
            {isPending ? "Saving…" : "Add note"}
          </Button>
        </div>
      </div>
    </div>
  );
}
