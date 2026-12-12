// Service worker minimale: serve solo a rendere l'app installabile.
// Non c'è cache offline perché l'app dipende dal server Next.js locale.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // Pass-through: tutte le richieste vanno alla rete.
});
