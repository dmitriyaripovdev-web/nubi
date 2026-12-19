// ============================================================
// «Что рядом» на странице легенды, «Слушать легенду», установка приложения и офлайн.
// Еда и кофе — из Kakao (только название, вид и расстояние; отзывы и фото не берём).
// ============================================================

window.Nearby = {
  R: 3000,          // ищем в радиусе 3 км
  tab: {},          // id легенды -> открытая вкладка
  food: {},         // id легенды -> { list, err }
  meets: null,      // все встречи (для вкладки «Встречи»)

  // Ближайшее из массива мест с координатами
  near(from, arr, getPos, n = 5) {
    return arr.map(x => ({ x, q: getPos(x) })).filter(o => o.q)
      .map(o => ({ x: o.x, d: Geo.distance(from, o.q) })).filter(o => o.d <= this.R && o.d > 1)
      .sort((a, b) => a.d - b.d).slice(0, n);
  },

  block(l) {
    const p = pos(l); if (!p || l.status === "pending") return "";
    const tabs = ["legends", "food", "places", "meet"];
    const cur = this.tab[l.id] || "legends";
    return `<div class="card soft nearby" id="nearby"><h3>${Ico("pin")} ${t("nbH")}</h3>
      <div class="filters nb-tabs">${tabs.map(k => `<button class="chip" data-nb="${esc(l.id)}:${k}" aria-pressed="${cur === k}">${t("nbTab_" + k)}</button>`).join("")}</div>
      <div class="nb-body">${this[cur](l, p)}</div></div>`;
  },

  row(icon, name, meta, d, attr) {
    return `<button class="nb-row" ${attr}>${icon}<span class="nb-txt"><b>${esc(name)}</b>${meta ? `<span class="meta">${meta}</span>` : ""}</span>
      <span class="nb-d">${Geo.format(d, lang)}</span></button>`;
  },

  legends(l, p) {
    const list = this.near(p, LEGENDS.filter(x => x.id !== l.id && x.status !== "pending"), pos);
    if (!list.length) return `<p class="meta">${t("nbNone")}</p>`;
    // картинка-миниатюра легенды (та же, что в списке)
    // если миниатюры нет — вместо неё свиток
    const thumb = x => !x.user ? `<img class="nb-thumb" src="img/legends/thumb/${esc(x.id)}.webp" alt="" loading="lazy" data-fb="📜">` : `<span class="nb-ico">📜</span>`;
    return list.map(o => this.row(thumb(o.x),
      tr(o.x.name), (visits[o.x.id] ? "✓ " + t("nbVisited") : "") + (Wish.is(o.x.id) ? " 🏮" : ""), o.d, `data-open="${esc(o.x.id)}"`)).join("");
  },

  places(l, p) {
    const all = [...SPORT.map(x => [x, "sport"]), ...FISH.map(x => [x, "fish"]), ...CAMP.map(x => [x, "camp"])];
    const list = this.near(p, all, a => a[0].lat != null ? a[0] : null, 6);
    if (!list.length) return `<p class="meta">${t("nbNone")}</p>`;
    const deal = Coupon.placeIds();
    return list.map(o => { const [x, s] = o.x;
      const icon = s === "sport" ? KIND_ICON[mainKind(x)] : s === "fish" ? "🎣" : "⛺";
      return this.row(`<span class="nb-ico emo">${icon}</span>`, x.name, (deal.has(x.id) ? "🎁 " + t("dealTag") + " · " : "") + esc(I18N[lang].secs[s][0]), o.d,
        `data-nbplace="${esc(x.id)}:${s}"`); }).join("");
  },

  meet(l, p) {
    if (!srv.ready) return `<p class="meta">${t("offlineBanner")}</p>`;
    if (!this.meets) { this.meets = []; Server.meetList(null).then(x => { this.meets = x || []; render(); }).catch(() => {}); return `<p class="meta">${t("loading")}</p>`; }
    const list = this.near(p, this.meets.filter(m => m.status === "open" && new Date(m.starts_at) > Date.now()), m => m.lat != null ? m : null);
    return list.length ? list.map(o => this.row(`<span class="nb-ico">${Ico("users")}</span>`, o.x.title,
      esc(Meet.whenShort(o.x.starts_at)) + " · " + esc(o.x.place_name), o.d, `data-meet-open="${esc(o.x.id)}"`)).join("")
      : `<p class="meta">${t("nbNoMeet")}</p>
         <button class="btn ghost" data-meet-new="walk:${esc(l.id)}">${Ico("plus")} ${t("mCreateHere")}</button>`;
  },

  // Поесть и кофе: партнёры 밖콕 с купоном — первыми, потом ближайшие места из Kakao
  food(l, p) {
    const partners = (Coupon.list || []).filter(c => Geo.distance(p, c) <= 2000);
    const seen = new Set();
    const top = partners.filter(c => !seen.has(c.place_id) && seen.add(c.place_id)).map(c =>
      this.row(`<span class="nb-ico gift">${Ico("gift")}</span>`, c.place_name || "", esc(Coupon.valueShort(c) + " · " + c.title), Geo.distance(p, c), `data-cp-goto="${esc(c.id)}"`)).join("");
    const f = this.food[l.id];
    if (!f) { this.food[l.id] = { list: null }; this.loadFood(l.id, p); }
    const rest = !f || !f.list ? (f && f.err ? `<p class="meta">${t("nbFoodErr")}</p>` : `<p class="meta">${t("loading")}</p>`)
      : f.list.length ? f.list.map(x => `<a class="nb-row" href="${esc(x.url)}" target="_blank" rel="noopener">
          <span class="nb-ico emo">${x.cafe ? "☕" : "🍚"}</span><span class="nb-txt"><b>${esc(x.name)}</b><span class="meta">${esc(x.cat)}</span></span>
          <span class="nb-d">${Geo.format(x.d, lang)}</span></a>`).join("") : `<p class="meta">${t("nbNone")}</p>`;
    return top + rest + `<p class="note">${t("nbFoodNote")}</p>`;
  },

  kakao: null,
  loadKakao() {
    if (this.kakao) return this.kakao;
    this.kakao = new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${Share.KAKAO_KEY}&libraries=services&autoload=false`;
      s.onload = () => kakao.maps.load(() => ok(new kakao.maps.services.Places()));
      s.onerror = () => { this.kakao = null; no("kakao"); };
      document.head.appendChild(s);
    });
    return this.kakao;
  },
  async loadFood(id, p) {
    const f = this.food[id];
    try {
      const places = await this.loadKakao();
      const ask = code => new Promise(ok => places.categorySearch(code, (d, st) => ok(st === "OK" ? d : []),
        { location: new kakao.maps.LatLng(p.lat, p.lng), radius: 1500, sort: kakao.maps.services.SortBy.DISTANCE }));
      const [food, cafe] = await Promise.all([ask("FD6"), ask("CE7")]);
      const pick = (arr, isCafe) => arr.slice(0, 4).map(x => ({ name: x.place_name, url: x.place_url, cafe: isCafe,
        cat: (x.category_name || "").split(">").pop().trim(), d: +x.distance || Geo.distance(p, { lat: +x.y, lng: +x.x }) }));
      f.list = [...pick(food, false), ...pick(cafe, true)].sort((a, b) => a.d - b.d).slice(0, 6);
    } catch (e) { f.err = true; }
    if (ui.openId === id) render();
  },

  handles(d) { return !!(d.nb || d.nbplace); },
  async click(b) {
    const d = b.dataset;
    if (d.nb) { const [id, k] = d.nb.split(":"); this.tab[id] = k; return render(); }
    if (d.nbplace) {
      const [id, s] = d.nbplace.split(":");
      sec = s; store.set("sec", sec);
      ui = { ...ui, tab: "plist", openId: null, openPlace: id, kind: "all", bookOnly: false, ftype: "all" };
      render(); window.scrollTo(0, 0);
    }
  }
};

// ============================================================
// Слушать легенду: читает голосом сам телефон (бесплатно, без интернета)
// ============================================================
window.Listen = {
  on: null,   // id легенды, которую сейчас читаем
  ok() { return "speechSynthesis" in window && "SpeechSynthesisUtterance" in window; },
  voice() {
    const want = { ko: "ko", ru: "ru", en: "en", ja: "ja", zh: "zh" }[lang];
    const vs = speechSynthesis.getVoices();
    return vs.find(v => v.lang && v.lang.toLowerCase().startsWith(want)) || null;
  },
  btn(l) {
    if (!this.ok() || l.status === "pending") return "";
    // голоса грузятся не сразу; если для языка голоса нет — кнопку не показываем
    const vs = speechSynthesis.getVoices();
    if (vs.length && !this.voice()) return "";
    const playing = this.on === l.id;
    return `<button class="listen ${playing ? "on" : ""}" data-listen="${esc(l.id)}">${playing ? "■ " + t("listenStop") : "▶ " + t("listen")}</button>`;
  },
  text(l) {
    const parts = l.spot ? [l.why, l.since, l.how] : l.legend ? [l.legend, l.fact] : [l.story];
    return [tr(l.name), ...parts.filter(Boolean).map(x => tr(x))].join(".\n");
  },
  toggle(id) {
    speechSynthesis.cancel();
    if (this.on === id) { this.on = null; return render(); }
    const l = byId(id); if (!l) return;
    // длинный текст читаем по абзацам — иначе некоторые телефоны обрывают на середине
    const chunks = this.text(l).split(/\n+/).map(s => s.trim()).filter(Boolean);
    const v = this.voice();
    chunks.forEach((c, i) => {
      const u = new SpeechSynthesisUtterance(c);
      u.lang = { ko: "ko-KR", ru: "ru-RU", en: "en-US", ja: "ja-JP", zh: "zh-CN" }[lang]; if (v) u.voice = v; u.rate = 0.95;
      if (i === chunks.length - 1) u.onend = () => { if (this.on === id) { this.on = null; render(); } };
      speechSynthesis.speak(u);
    });
    this.on = id; render();
  },
  stop() { if (this.on) { speechSynthesis.cancel(); this.on = null; } }
};
// голоса появились (грузятся не сразу) — показать кнопку «Слушать»; до запуска приложения ui ещё нет
if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = () => { try { if (ui.openId) render(); } catch (e) {} };

// ============================================================
// Установить приложение на телефон + понятное сообщение без интернета
// ============================================================
window.Install = {
  ev: null,
  standalone() { return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; },
  card() {
    if (this.standalone()) return "";
    const ios = Push.ios();
    if (!this.ev && !ios) return "";
    return `<div class="card soft install-card"><h3>${Ico("download")} ${t("instH")}</h3>
      <p class="meta">${t(ios ? "instIos" : "instText")}</p>
      ${this.ev ? `<button class="btn" data-install>${t("instBtn")}</button>` : ""}</div>`;
  },
  async go() {
    if (!this.ev) return;
    this.ev.prompt();
    try { await this.ev.userChoice; } catch (e) {}
    this.ev = null; render();
  }
};
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); Install.ev = e; });
window.addEventListener("appinstalled", () => { Install.ev = null; });
// Пропал или появился интернет — перерисовываем, чтобы показать или убрать полосу «нет интернета»
window.addEventListener("offline", () => { if (typeof render === "function") render(); });
window.addEventListener("online", () => { if (typeof render === "function") render(); });
const offlineStrip = () => navigator.onLine === false ? `<div class="offline-strip">${Ico("alert")} ${t("offNet")}</div>` : "";
