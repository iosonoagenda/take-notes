export type NoteMode = "rich" | "simple";

export type Note = {
  id: string;
  title: string;
  contentHtml: string;
  contentText: string;
  mode: NoteMode;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
};
