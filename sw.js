// Service worker: делает приложение устанавливаемым, быстрым на старте и доступным без интернета.
// Стратегия:
//  • файлы приложения и библиотеки — «сразу из копии, обновить в фоне»: экран открывается мгновенно,
//    свежая версия подтягивается тихо и видна со следующего запуска;
//  • при каждой выкладке CACHE меняет номер — старая копия удаляется целиком, и первый запуск
//    после обновления берёт все файлы из сети (версии файлов не смешиваются);
//  • данные районов data/<район>/…?v=… — из копии, если такая версия уже есть (номер в адресе меняется
//    при обновлении данных);
//  • оглавление data/index.json — из сети, но не дольше 2,5 с, иначе из копии.
const CACHE = "nubi-v74";

self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

// Сходить в сеть и положить удачный ответ в копию
function fresh(req, url) {
  return fetch(url || req, url ? { cache: "no-cache" } : undefined).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {}); }
    return res;
  });
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  // Кэшируем только файлы приложения (включая данные районов из data/), библиотеку карты и шрифты.
  // Запросы к серверу (Supabase) и картинки карты идут мимо кэша — там всегда нужны свежие данные.
  const u = new URL(req.url), host = u.host, own = host === location.host;
  const ok = own || host === "unpkg.com" || host.endsWith("fonts.googleapis.com") || host.endsWith("fonts.gstatic.com");
  if (!ok) return;
  // свои файлы сверяем с сервером мимо кэша браузера (для страниц-переходов настройки в req не передать — берём по адресу)
  const url = own ? req.url : null;
  if (own && u.pathname.endsWith("/data/index.json")) {
    const net = fresh(req, url);
    const late = new Promise(ok => setTimeout(ok, 2500)).then(() => caches.match(req));
    e.respondWith(Promise.race([net.catch(() => caches.match(req)), late.then(r => r || net)])
      .then(r => r || net));
    return;
  }
  if (own && u.pathname.includes("/data/") && u.search.includes("v=")) {
    e.respondWith(caches.match(req).then(hit => hit || fresh(req, url).catch(() => caches.match(req, { ignoreSearch: true }))));
    return;
  }
  // Остальное: копия сразу, сеть — в фоне
  e.respondWith(caches.match(req).then(hit => {
    const net = fresh(req, url).catch(() => hit || caches.match(req, { ignoreSearch: true }));
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});

// ---------- Уведомления ----------
// Сервер присылает {title, body, url, tag}. Одинаковый tag заменяет прошлое уведомление
// (например, несколько сообщений одного чата — одно уведомление со свежим текстом).
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: "누비", body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "누비", {
    body: d.body || "",
    icon: "icons/icon-192.png",
    badge: "icons/icon-192.png",
    tag: d.tag || "nubi",
    renotify: true,
    data: { url: d.url || "./" }
  }));
});

// Нажали на уведомление: открываем 누비 на нужном экране (или переводим туда уже открытое окно)
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    const w = list.find(c => c.url.startsWith(self.registration.scope));
    if (w) return w.navigate(url).then(c => (c || w).focus()).catch(() => self.clients.openWindow(url));
    return self.clients.openWindow(url);
  }));
});
