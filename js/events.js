// ============================================================
// Праздники и события Кёнгидо.
// Данные берёт сервер раз в сутки из открытого API Корейской туристической
// организации (TourAPI, data.go.kr) — функция events-sync, таблица events.
// Приложение только читает таблицу: прошедшие события сервер удаляет сам,
// а здесь ещё раз отсекаем то, что закончилось вчера.
// ============================================================

window.Ev = {
  list: null,         // null — ещё не загружали
  all: false,         // открыт полный список
  onMap: true,        // показывать события на карте (настройка читается при загрузке)

  // Сегодня по корейскому времени (YYYY-MM-DD)
  today() { return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10); },

  async load() {
    this.onMap = store.get("evMap", true);
    if ((!srv.ready && !srv.guest) || !Server.db) return;
    try {
      const { data, error } = await Server.db.from("events")
        .select("id,title,addr,start_date,end_date,lat,lng,image,tel")
        .gte("end_date", this.today()).order("start_date").limit(500);
      if (!error) this.list = data || [];
    } catch (e) {}
  },

  // Идёт ли сейчас
  live(e) { const d = this.today(); return e.start_date <= d && e.end_date >= d; },
  dist(e) { return Geo.last && e.lat ? Geo.distance(Geo.last, e) : null; },
  // Сначала то, что идёт сейчас и ближе; потом ближайшие по дате
  sorted() {
    return (this.list || []).slice().sort((a, b) =>
      (this.live(b) - this.live(a)) ||
      ((this.dist(a) ?? 1e9) - (this.dist(b) ?? 1e9)) ||
      a.start_date.localeCompare(b.start_date));
  },
  dates(e) {
    const f = s => new Date(s + "T00:00:00").toLocaleDateString(t("locale"), { month: "short", day: "numeric" });
    return e.start_date === e.end_date ? f(e.start_date) : `${f(e.start_date)} – ${f(e.end_date)}`;
  },
  // Официальная страница: поиск этого события на сайте Корейской туристической организации
  link(e) { return "https://korean.visitkorea.or.kr/search/search_list.do?keyword=" + encodeURIComponent(e.title); },

  card(e) {
    const d = this.dist(e);
    return `<div class="evcard">
      ${e.image ? `<img src="${esc(e.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<div class="evimg">🎉</div>`}
      <div class="evbody"><b>${esc(e.title)}</b>
        <div class="meta">${this.live(e) ? `<span class="evlive">${t("evLive")}</span> ` : ""}${esc(this.dates(e))}${d != null ? " · " + Geo.format(d, lang) : ""}</div>
        ${e.addr ? `<div class="meta">${esc(e.addr)}</div>` : ""}
        <div class="evrow">${e.lat ? `<button class="link" data-ev-map="${esc(e.id)}">${Ico("pin")} ${t("showMap")}</button>` : ""}
          <a class="link" href="${esc(this.link(e))}" target="_blank" rel="noopener">${t("evMore")}</a></div>
      </div></div>`;
  },

  // Блок на главной: несколько ближайших событий
  block() {
    if (!this.list || !this.list.length) return "";
    const items = this.sorted(), show = this.all ? items : items.slice(0, 3);
    return `<section class="evbox"><h3>🎉 ${t("evH")}</h3>
      ${show.map(e => this.card(e)).join("")}
      ${items.length > 3 ? `<button class="link" data-ev-all>${this.all ? t("evLess") : t("evAll", { n: items.length })}</button>` : ""}
      <p class="note">${t("evSrc")} · ${t("evNote")}</p></section>`;
  },

  // Точки на карте (значок праздника)
  markers() {
    if (!this.onMap || !this.list || typeof L === "undefined") return [];
    return this.list.filter(e => e.lat && e.lng).map(e => {
      const icon = L.divIcon({ className: "", html: `<div class="evpin">🎉</div>`, iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -14] });
      return ["ev:" + e.id, L.marker([e.lat, e.lng], { icon }).bindPopup(
        `<b>${esc(e.title)}</b><br>${esc(this.dates(e))}${e.addr ? "<br>" + esc(e.addr) : ""}<br>
         <a href="${esc(this.link(e))}" target="_blank" rel="noopener">${t("evMore")}</a><br><small>${t("evSrc")}</small>`)];
    });
  },

  handles(d) { return d.evAll !== undefined || d.evMap !== undefined || d.evToggle !== undefined; },
  click(b) {
    const d = b.dataset;
    if (d.evAll !== undefined) { this.all = !this.all; render(); }
    else if (d.evToggle !== undefined) { this.onMap = !this.onMap; store.set("evMap", this.onMap); drawMarkers(); render(); }
    else if (d.evMap) {
      const e = (this.list || []).find(x => x.id === d.evMap); if (!e) return;
      this.onMap = true; store.set("evMap", true);
      go("map");
      setTimeout(() => { if (map) { map.setView([e.lat, e.lng], 15); drawMarkers("ev:" + e.id); } }, 50);
    }
  }
};
