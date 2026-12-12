const dateFormatter = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatNoteDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return dateFormatter.format(date);
}

export function noteTitle(title: string): string {
  return title.trim() || "Senza titolo";
}

export function notePreview(text: string): string {
  const collapsed = text.replace(/\s+/g, " ").trim();
  return collapsed || "Nessun contenuto";
}
