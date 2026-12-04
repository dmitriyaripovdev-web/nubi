// Service worker: делает приложение устанавливаемым и позволяет открывать его без интернета.
// Стратегия «сначала сеть»: если интернет есть — всегда берём свежие файлы (обновления видны сразу),
// если нет — показываем сохранённую копию.
const CACHE = "nubi-v64";

self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  // Кэшируем только файлы приложения (включая данные районов из data/), библиотеку карты и шрифты.
  // Запросы к серверу (Supabase) и картинки карты идут мимо кэша — там всегда нужны свежие данные.
  const host = new URL(req.url).host;
  const ok = host === location.host || host === "unpkg.com" || host.endsWith("fonts.googleapis.com") || host.endsWith("fonts.gstatic.com");
  if (!ok) return;
  // Свои файлы всегда сверяем с сервером (cache: "no-cache"), чтобы браузер не отдавал
  // старую копию из своего кэша ещё 10 минут после обновления сайта.
  e.respondWith(
    // (для страниц-переходов нельзя передать настройки в сам req, поэтому берём по адресу)
    (host === location.host ? fetch(req.url, { cache: "no-cache" }) : fetch(req)).then(res => {
      // В кэш кладём только удачные ответы (ошибку 404 не запоминаем)
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(()=>{}); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: req.url.includes("/data/") }))
  );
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
