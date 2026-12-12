# Take Notes

App personale per gestire note, costruita con Next.js 16 (App Router), React 19, Tailwind CSS 4 e SQLite.

## Funzionalità

- **Account**: accesso con Google oppure con email e password. Ogni utente vede e gestisce solo le proprie note.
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

## Accesso con Google

L'accesso con Google è opzionale: senza credenziali configurate il pulsante non viene mostrato e resta disponibile l'accesso con email e password.

1. Su [Google Cloud Console](https://console.cloud.google.com/apis/credentials) crea un *OAuth client ID* di tipo **Web application**.
2. Tra gli *Authorized redirect URI* aggiungi:
   - `http://localhost:3000/api/auth/google/callback` per lo sviluppo
   - `https://<il-tuo-dominio>/api/auth/google/callback` per la produzione
3. Imposta le variabili d'ambiente `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` (in locale in `.env.local`, su Vercel nelle Environment Variables).

Le sessioni sono salvate nel database (token hashato) e il cookie è `httpOnly`, con durata di 30 giorni. Le password sono hashate con scrypt.

## Deploy su Vercel

Su Vercel il filesystem è effimero e non condiviso tra le istanze serverless: **SQLite su disco non può persistere i dati**. L'app quindi usa [Turso](https://turso.tech) (SQLite gestito, compatibile libSQL) quando è disponibile `TURSO_DATABASE_URL`, e torna a SQLite locale in sviluppo.

1. Crea un database Turso (dashboard su [turso.tech](https://turso.tech) oppure CLI):

   ```bash
   turso db create take-notes
   turso db show take-notes --url        # es. libsql://take-notes-xxxx.turso.io
   turso db tokens create take-notes     # token di accesso
   ```

2. Su Vercel, in *Settings → Environment Variables*, aggiungi:

   | Variabile | Valore |
   | --- | --- |
   | `TURSO_DATABASE_URL` | l'URL del database (`libsql://…`) |
   | `TURSO_AUTH_TOKEN` | il token appena creato |
   | `GOOGLE_CLIENT_ID` | (opzionale) per l'accesso con Google |
   | `GOOGLE_CLIENT_SECRET` | (opzionale) per l'accesso con Google |

3. Ridistribuisci il progetto: le tabelle vengono create automaticamente al primo accesso.

Senza queste variabili su Vercel l'app mostra un errore esplicito. Le note del database locale (`data/notes.db`) non vengono trasferite automaticamente su Turso.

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
│   ├── (auth)/
│   │   ├── login/page.tsx      # accesso
│   │   └── signup/page.tsx     # registrazione
│   ├── api/auth/google/        # OAuth Google (redirect + callback)
│   └── notes/[id]/
│       ├── page.tsx            # dettaglio della nota
│       └── edit/page.tsx       # editor della nota
├── components/                 # card, editor, toolbar, ricerca, form di accesso, bottoni
└── lib/
    ├── db.ts                   # connessione SQLite (node:sqlite) / Turso e schema
    ├── notes.ts                # query CRUD sulle note (per utente)
    ├── actions.ts              # Server Actions (crea, salva, elimina, pin)
    ├── auth-actions.ts         # Server Actions (registrazione, login, logout)
    ├── session.ts              # sessioni su DB e cookie
    ├── users.ts                # query sugli utenti
    ├── password.ts             # hashing e verifica con scrypt
    ├── user-types.ts           # tipi degli utenti
    ├── sanitize.ts             # sanitizzazione dell'HTML salvato
    ├── text.ts                 # conversioni testo ↔ HTML
    ├── format.ts               # formattazione di date e anteprime
    └── note-types.ts           # tipi condivisi
```

## Note tecniche

- L'HTML inviato dal client viene sempre sanitizzato lato server (whitelist di tag e schemi) prima del salvataggio.
- Ogni query sulle note filtra per l'utente della sessione, e ogni Server Action verifica l'utente e la proprietà della nota.
- Al primo account creato vengono assegnate eventuali note rimaste senza utente (create prima dell'introduzione degli account).
- Il database vive in `data/`, escluso dal controllo versione.
- Yarn è configurato con `nodeLinker: node-modules` (`.yarnrc.yml`), necessario per la compatibilità di Turbopack.
- Le pagine usano Cache Components con Partial Prerender: la shell è statica e i dati delle note vengono letti a ogni richiesta.
