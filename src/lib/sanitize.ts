import sanitizeHtml from "sanitize-html";

/**
 * Whitelist dei tag generati dall'editor rich text. Il contenuto arriva dal
 * client, quindi va sempre sanitizzato lato server prima di essere salvato.
 */
const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "strike",
  "del",
  "code",
  "pre",
  "blockquote",
  "h1",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "hr",
  "a",
  "label",
  "span",
  "div",
  "input",
];

export function sanitizeNoteHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "target", "rel"],
      ul: ["data-type"],
      li: ["data-type", "data-checked"],
      input: ["type", "checked", "disabled"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        rel: "noopener noreferrer nofollow",
        target: "_blank",
      }),
      // Le checkbox servono solo alle liste di attività: normalizziamo
      // l'input e lo disabilitiamo nella vista di sola lettura.
      input: (_tagName, attribs) => ({
        tagName: "input",
        attribs: {
          type: "checkbox",
          disabled: "disabled",
          ...(attribs.checked != null ? { checked: "checked" } : {}),
        },
      }),
    },
  });
}

/** Estrae il testo semplice dall'HTML (già sanitizzato o meno). */
export function htmlToText(html: string): string {
  const text = sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} });
  return text
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
