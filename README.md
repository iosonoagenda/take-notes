# Take Notes

App personale per gestire note, costruita con Next.js 16 (App Router), React 19, Tailwind CSS 4 e SQLite.

## Funzionalità

- **Home delle note** (`/`): elenco a card con ricerca su titolo e contenuto, note fissate in cima, eliminazione con conferma.
- **Dettaglio nota** (`/notes/[id]`): lettura in sola lettura con la formattazione preservata (titoli, grassetto, corsivo, liste, citazioni, codice, link) oppure testo semplice.
- **Editor** (`/notes/[id]/edit`):
  - modalità **Formattato** (rich text con [Tiptap](https://tiptap.dev)): grassetto, corsivo, sottolineato, barrato, codice, titoli, liste, citazioni, blocchi di codice, link, undo/redo;
  - modalità **Testo**: editor lineare per appunti veloci;
  - autosalvataggio con indicatore di stato, pin ed eliminazione.
- Le note sono salvate in un database SQLite locale (`data/notes.db`), creato automaticamente al primo avvio.

## Requisiti

- Node.js 24 o superiore (testato con Node 26) per il modulo nativo `node:sqlite`
- Yarn 4

## Avvio

```bash
yarn install
yarn dev
```

Apri [http://localhost:3000](http://localhost:3000).

Per la build di produzione:

```bash
yarn build
yarn start
```

### Usarla come app desktop (PWA)

L'app è una PWA installabile, quindi può essere usata come applicazione desktop senza wrapper nativi:

1. Avvia il server (`yarn dev`, oppure `yarn build && yarn start`).
2. Apri [http://localhost:3000](http://localhost:3000) con Chrome o Edge.
3. Clicca l'icona **Installa app** nella barra degli indirizzi (o menu ⋮ → *Installa Take Notes*).
4. Si apre in una finestra dedicata e compare nel menu applicazioni del sistema.

Nota: il server Next.js deve essere in esecuzione perché l'app possa caricarsi; non c'è un service worker con cache offline.

Altri comandi:

```bash
yarn lint   # ESLint
yarn tsc --noEmit  # controllo dei tipi
```

## Struttura del progetto

```
src/
├── app/
│   ├── layout.tsx              # layout globale (font, metadata)
│   ├── page.tsx                # home con elenco e ricerca delle note
│   ├── globals.css             # tema Tailwind e stili dei contenuti
│   └── notes/[id]/
│       ├── page.tsx            # dettaglio della nota
│       └── edit/page.tsx       # editor della nota
├── components/                 # card, editor, toolbar, ricerca, bottoni
└── lib/
    ├── db.ts                   # connessione SQLite (node:sqlite) e schema
    ├── notes.ts                # query CRUD sulle note
    ├── actions.ts              # Server Actions (crea, salva, elimina, pin)
    ├── sanitize.ts             # sanitizzazione dell'HTML salvato
    ├── text.ts                 # conversioni testo ↔ HTML
    ├── format.ts               # formattazione di date e anteprime
    └── note-types.ts           # tipi condivisi
```

## Note tecniche

- L'HTML inviato dal client viene sempre sanitizzato lato server (whitelist di tag e schemi) prima del salvataggio.
- Il database vive in `data/`, escluso dal controllo versione.
- Yarn è configurato con `nodeLinker: node-modules` (`.yarnrc.yml`), necessario per la compatibilità di Turbopack.
- Le pagine usano Cache Components con Partial Prerender: la shell è statica e i dati delle note vengono letti a ogni richiesta.
