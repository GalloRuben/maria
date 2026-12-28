/* Notificaciones de María (Firebase Cloud Messaging) */
try {
  importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js', 'firebase-config.js');
  if (self.FIREBASE_CONFIG && !/__/.test(self.FIREBASE_CONFIG.apiKey)) { firebase.initializeApp(self.FIREBASE_CONFIG); firebase.messaging(); }
} catch (e) {}
self.addEventListener('notificationclick', e => {
  const url = (e.notification.data && (e.notification.data.FCM_MSG && e.notification.data.FCM_MSG.data && e.notification.data.FCM_MSG.data.abrir)) || './principal.html';
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { for (const c of l) if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); } return clients.openWindow(url); }));
});
// Guarda la app en el dispositivo para que abra rápido aunque la señal esté mala.
const CACHE = 'maria-v10';
const ARCHIVOS = ['./', 'index.html', 'principal.html', 'trabajo.html', 'personal.html', 'escuela.html', 'finanzas.html', 'iglesia.html', 'manifest.json', 'firebase-config.js', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // el servidor de Google nunca se guarda
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
