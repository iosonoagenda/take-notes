"use client";

import Placeholder from "@tiptap/extension-placeholder";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  AlignLeft,
  ArrowLeft,
  Check,
  FileText,
  Loader2,
  Pin,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { EditorToolbar } from "@/components/editor-toolbar";
import {
  deleteNoteAction,
  saveNoteAction,
  togglePinAction,
} from "@/lib/actions";
import { formatNoteDate } from "@/lib/format";
import type { Note, NoteMode } from "@/lib/note-types";
import { textToHtml } from "@/lib/text";

type SaveStatus = "saved" | "pending" | "saving" | "error";

export function NoteEditor({ note }: { note: Note }) {
  const router = useRouter();

  const [title, setTitle] = useState(note.title);
  const [mode, setMode] = useState<NoteMode>(note.mode);
  const [plain, setPlain] = useState(note.contentText);
  const [pinned, setPinned] = useState(note.pinned);
  const [updatedAt, setUpdatedAt] = useState(note.updatedAt);
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [leaving, setLeaving] = useState(false);
  const [, startTransition] = useTransition();

  // Valori sempre aggiornati da leggere al momento del salvataggio.
  const latest = useRef({ title: note.title, plain: note.contentText, mode: note.mode });
  useEffect(() => {
    latest.current = { title, plain, mode };
  }, [title, plain, mode]);

  const editorRef = useRef<ReturnType<typeof useEditor>>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sequence = useRef(0);
  const dirty = useRef(false);

  const flush = useCallback(async () => {
    if (!dirty.current) return;
    dirty.current = false;
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    const current = latest.current;
    const content =
      current.mode === "rich"
        ? (editorRef.current?.getHTML() ?? "")
        : current.plain;
    const seq = ++sequence.current;
    setStatus("saving");
    try {
      const result = await saveNoteAction({
        id: note.id,
        title: current.title,
        content,
        mode: current.mode,
      });
      if (seq === sequence.current) {
        setStatus("saved");
        setUpdatedAt(result.updatedAt);
      }
    } catch {
      if (seq === sequence.current) setStatus("error");
    }
  }, [note.id]);

  const flushRef = useRef(flush);
  useEffect(() => {
    flushRef.current = flush;
  }, [flush]);

  const scheduleSave = useCallback(() => {
    dirty.current = true;
    setStatus("pending");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      void flushRef.current();
    }, 700);
  }, []);

  const scheduleSaveRef = useRef(scheduleSave);
  useEffect(() => {
    scheduleSaveRef.current = scheduleSave;
  }, [scheduleSave]);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: { openOnClick: false, autolink: true },
      }),
      Placeholder.configure({ placeholder: "Inizia a scrivere…" }),
      TaskList,
      TaskItem.configure({ nested: true }),
    ],
    content: note.contentHtml,
    editorProps: {
      attributes: { class: "tiptap" },
    },
    onUpdate: () => scheduleSaveRef.current(),
  });
  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  // Salva le modifiche pendenti quando il componente viene smontato.
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      if (dirty.current) void flushRef.current();
    },
    [],
  );

  const switchMode = (next: NoteMode) => {
    if (next === mode) return;
    if (next === "simple") {
      const text =
        editorRef.current?.getText({ blockSeparator: "\n\n" }) ?? plain;
      setPlain(text);
    } else {
      editorRef.current?.commands.setContent(textToHtml(plain));
    }
    setMode(next);
    scheduleSave();
  };

  const goBack = async () => {
    setLeaving(true);
    await flushRef.current();
    router.push(`/notes/${note.id}`);
  };

  const removeNote = () => {
    if (
      !window.confirm(
        "Eliminare questa nota? L'operazione non può essere annullata.",
      )
    ) {
      return;
    }
    dirty.current = false;
    if (timer.current) clearTimeout(timer.current);
    startTransition(() => {
      void deleteNoteAction(note.id, true);
    });
  };

  const togglePin = () => {
    const next = !pinned;
    setPinned(next);
    startTransition(() => {
      void togglePinAction(note.id, next);
    });
  };

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-4xl items-center gap-1.5 px-4 py-3 sm:gap-2 sm:px-6">
          <button
            type="button"
            onClick={() => void goBack()}
            disabled={leaving}
            aria-label="Torna alla nota"
            title="Torna alla nota"
            className="rounded-full p-2 text-muted transition-colors hover:bg-accent-soft hover:text-accent disabled:opacity-40"
          >
            {leaving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ArrowLeft className="size-4" />
            )}
          </button>

          <div className="mr-auto min-w-0 text-xs text-muted">
            <SaveIndicator status={status} />
          </div>

          <div className="flex items-center rounded-full border border-border bg-surface p-0.5">
            <button
              type="button"
              onClick={() => switchMode("rich")}
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors ${
                mode === "rich"
                  ? "bg-accent-soft text-accent"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <FileText className="size-3.5" />
              <span className="hidden sm:inline">Formattato</span>
            </button>
            <button
              type="button"
              onClick={() => switchMode("simple")}
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors ${
                mode === "simple"
                  ? "bg-accent-soft text-accent"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <AlignLeft className="size-3.5" />
              <span className="hidden sm:inline">Testo</span>
            </button>
          </div>

          <button
            type="button"
            onClick={togglePin}
            aria-label={pinned ? "Rimuovi dai fissati" : "Fissa nota"}
            title={pinned ? "Rimuovi dai fissati" : "Fissa nota"}
            className={`rounded-full p-2 transition-colors hover:bg-accent-soft hover:text-accent ${
              pinned ? "text-accent" : "text-muted"
            }`}
          >
            <Pin className={`size-4 ${pinned ? "fill-current" : ""}`} />
          </button>
          <button
            type="button"
            onClick={removeNote}
            aria-label="Elimina nota"
            title="Elimina nota"
            className="rounded-full p-2 text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
        <input
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            scheduleSave();
          }}
          placeholder="Titolo della nota"
          aria-label="Titolo della nota"
          maxLength={200}
          className="w-full bg-transparent text-3xl font-semibold tracking-tight outline-none placeholder:text-muted/50 sm:text-4xl"
        />
        <p className="mt-2 text-xs text-muted" suppressHydrationWarning>
          Ultima modifica: {formatNoteDate(updatedAt)}
        </p>

        {mode === "rich" ? (
          <>
            {editor ? (
              <EditorToolbar editor={editor} />
            ) : (
              <div className="mt-6 h-11 animate-pulse rounded-xl border border-border bg-surface" />
            )}
            <div
              onBlur={() => void flushRef.current()}
              className="mt-4 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
            >
              <EditorContent editor={editor} />
            </div>
          </>
        ) : (
          <textarea
            value={plain}
            onChange={(event) => {
              setPlain(event.target.value);
              scheduleSave();
            }}
            onBlur={() => void flushRef.current()}
            placeholder="Scrivi in testo semplice…"
            aria-label="Contenuto della nota"
            className="mt-4 min-h-[55vh] w-full resize-none rounded-2xl border border-border bg-surface p-5 font-mono text-sm leading-relaxed shadow-sm outline-none placeholder:text-muted/60 focus:ring-2 focus:ring-accent/20 sm:p-6"
          />
        )}
      </main>
    </div>
  );
}

function SaveIndicator({ status }: { status: SaveStatus }) {
  if (status === "saving") {
    return (
      <span className="flex items-center gap-1.5">
        <Loader2 className="size-3.5 animate-spin" />
        Salvataggio…
      </span>
    );
  }
  if (status === "pending") {
    return <span>Modifiche non salvate</span>;
  }
  if (status === "error") {
    return (
      <span className="flex items-center gap-1.5 text-red-500">
        <TriangleAlert className="size-3.5" />
        Errore di salvataggio
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1.5">
      <Check className="size-3.5" />
      Salvato
    </span>
  );
}
