"use client";

import { useEffect, useRef } from "react";
import { updateNoteContentAction } from "@/lib/actions";

/**
 * Mostra il contenuto HTML di una nota e rende modificabili le checkbox
 * delle liste di attività, salvando il nuovo stato della nota.
 */
export function InteractiveNoteContent({
  noteId,
  html,
}: {
  noteId: string;
  html: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Le richieste vengono serializzate per non sovrascriversi a vicenda.
  const queue = useRef(Promise.resolve());

  // Allinea le checkbox allo stato salvato nei <li data-checked>.
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    root.querySelectorAll('li[data-type="taskItem"]').forEach((li) => {
      const input = li.querySelector('input[type="checkbox"]');
      if (input instanceof HTMLInputElement) {
        input.checked = li.getAttribute("data-checked") === "true";
      }
    });
  }, [html]);

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (
      !(target instanceof HTMLInputElement) ||
      target.type !== "checkbox"
    ) {
      return;
    }
    const item = target.closest('li[data-type="taskItem"]');
    const root = containerRef.current;
    if (!item || !root) return;

    // Il browser ha già invertito target.checked: allineiamo gli attributi
    // così l'HTML serializzato riflette il nuovo stato.
    item.setAttribute("data-checked", String(target.checked));
    if (target.checked) {
      target.setAttribute("checked", "checked");
    } else {
      target.removeAttribute("checked");
    }

    const snapshot = root.innerHTML;
    queue.current = queue.current
      .then(() => updateNoteContentAction(noteId, snapshot))
      .then(() => undefined)
      .catch(() => undefined);
  };

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      className="note-content text-[15px]"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
