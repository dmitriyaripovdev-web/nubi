// Service worker: делает приложение устанавливаемым, быстрым на старте и доступным без интернета.
// Стратегия:
//  • файлы приложения и библиотеки — «сразу из копии, обновить в фоне»: экран открывается мгновенно,
//    свежая версия подтягивается тихо и видна со следующего запуска;
//  • при каждой выкладке CACHE меняет номер — старая копия удаляется целиком, и первый запуск
//    после обновления берёт все файлы из сети (версии файлов не смешиваются);
//  • данные районов data/<район>/…?v=… — из копии, если такая версия уже есть (номер в адресе меняется
//    при обновлении данных);
//  • оглавление data/index.json — из сети, но не дольше 2,5 с, иначе из копии.
const CACHE = "nubi-v85";

// Установка: сразу кладём в копию всё, без чего приложение не откроется (страница, скрипты, стили,
// оглавление данных). Раньше копия наполнялась только при следующем запуске, и после первого визита
// или после обновления приложение не открывалось без интернета.
self.addEventListener("install", e => e.waitUntil(precache().catch(() => {}).then(() => self.skipWaiting())));

async function precache() {
  const c = await caches.open(CACHE);
  const base = self.registration.scope;
  const page = await fetch(base + "index.html", { cache: "reload" });
  if (!page.ok) return;
  const html = await page.clone().text();
  await c.put(base + "index.html", page.clone());
  await c.put(base, page);                     // страницу открывают и как «…/nubi/», и как «…/index.html»
  // Все файлы, которые подключает index.html: свои + библиотека карты
  const urls = new Set(["data/index.json", "manifest.webmanifest", "data/gg-areas.json",
    "css/leaflet-1.9.4.css", "js/vendor/leaflet-1.9.4.js", "js/vendor/leaflet.markercluster-1.5.3.js"].map(x => base + x));   // запасная карта — для работы без сети
  for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const u = new URL(m[1], base);
    if (u.origin === location.origin ? !u.pathname.endsWith(".html") : false) urls.add(u.href);
  }
  await Promise.all([...urls].map(u =>
    fetch(u, { cache: "reload", mode: u.startsWith(location.origin) ? "same-origin" : "cors" })
      .then(r => r.ok ? c.put(u, r) : null).catch(() => {})));
}

// Активация: из старой копии переносим данные районов текущей версии и картинки — иначе после
// обновления приложения легенды и рисунки без интернета пропадали бы до нового визита в сеть.
self.addEventListener("activate", e => e.waitUntil((async () => {
  const keys = (await caches.keys()).filter(k => k !== CACHE);
  if (keys.length) {
    const nc = await caches.open(CACHE);
    let v = null;
    try { const ix = await nc.match(self.registration.scope + "data/index.json"); if (ix) v = (await ix.json()).v; } catch (err) {}
    for (const k of keys) {
      try {
        const oc = await caches.open(k);
        for (const req of await oc.keys()) {
          const u = new URL(req.url);
          const keep = u.origin === location.origin && (
            u.pathname.includes("/img/") ||
            (v != null && u.pathname.includes("/data/") && u.searchParams.get("v") === String(v)));
          if (keep && !(await nc.match(req))) { const r = await oc.match(req); if (r) await nc.put(req, r); }
        }
      } catch (err) {}
      await caches.delete(k);
    }
  }
  await self.clients.claim();
})()));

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
  const ok = own || host.endsWith("fonts.googleapis.com") || host.endsWith("fonts.gstatic.com");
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
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: "밖콕", body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "밖콕", {
    body: d.body || "",
    icon: "icons/icon-192.png",
    badge: "icons/icon-192.png",
    tag: d.tag || "nubi",
    renotify: true,
    data: { url: d.url || "./" }
  }));
});

// Нажали на уведомление: открываем 밖콕 на нужном экране (или переводим туда уже открытое окно)
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    const w = list.find(c => c.url.startsWith(self.registration.scope));
    if (w) return w.navigate(url).then(c => (c || w).focus()).catch(() => self.clients.openWindow(url));
    return self.clients.openWindow(url);
  }));
});
