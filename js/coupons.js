// ============================================================
// Купоны хозяев и кабинет хозяина места.
// Скидку даёт само заведение — деньги через 누비 не проходят, купоны не продаются.
// Купон выдаёт сервер, когда человек выполнил условие хозяина:
//   stamp — печать у выбранной легенды, challenge — пройденный челлендж,
//   meet — отметился на встрече у заведения, here — стоит у самого заведения.
// Погашение: хозяин сканирует QR на телефоне человека (или вводит код из 6 знаков).
// Получать купоны — только с входом через Kakao (один человек = один купон).
// Сервер: 25_КУПОНЫ_И_СТАТИСТИКА.sql
// ============================================================

Object.assign(window.Server, {
  async cRpc(fn, args) {
    const { data, error } = await this.db.rpc(fn, args || {});
    if (error) throw { reason: "server", msg: error.message };
    return data;
  },
  couponsPublic() { return this.cRpc("coupons_public"); },
  collectCoupons(h) { return this.cRpc("collect_coupons", h ? { p_lat: h.lat, p_lng: h.lng, p_acc: h.acc } : {}); },
  myCoupons() { return this.cRpc("my_coupons"); },
  couponCreate(p) { return this.cRpc("owner_coupon_create", { p }); },
  couponSet(id, action, total, ends) { return this.cRpc("owner_coupon_set", { p_id: id, p_action: action, p_total: total ?? null, p_ends: ends || null }); },
  redeemCoupon(code) { return this.cRpc("redeem_coupon", { p_code: code }); },
  ownerDesk(place) { return this.cRpc("owner_desk", { p_place: place }); },
  placeHit(place, kind) { return this.cRpc("place_hit", { p_place: place, p_kind: kind }); }
});

// Подгрузка библиотеки по требованию (QR рисуем и читаем только когда нужно)
const loadLib = (() => {
  const got = {};
  return src => got[src] || (got[src] = new Promise((ok, no) => {
    const s = document.createElement("script"); s.src = src; s.onload = ok;
    s.onerror = () => { delete got[src]; no("lib"); }; document.head.appendChild(s);
  }));
})();

// Дата по Корее: «12 дек.»
const cpDay = iso => new Date(iso).toLocaleDateString(t("locale"), { timeZone: "Asia/Seoul", month: "short", day: "numeric" });
// В каком разделе место из каталога
const secOf = id => SPORT.some(p => p.id === id) ? "sport" : FISH.some(p => p.id === id) ? "fish" : CAMP.some(p => p.id === id) ? "camp" : null;

window.Coupon = {
  list: null,       // действующие купоны всех заведений (для подсказок)
  mine: null,       // мои купоны
  hits: new Set(),  // что уже посчитали в статистику за этот запуск

  // ---------- Загрузка ----------
  async load() {
    if (!srv.ready || !Server.db || this.list) return;
    this.list = [];
    try { this.list = (await Server.couponsPublic()) || []; } catch (e) { return; }
    if (Server.user) await this.loadMine();
    // печати, поставленные раньше (например, до входа через Kakao), тоже приносят купон
    if (Server.isKakao() && this.list.length) await this.collect(null, true);
    render();
  },
  async reloadList() { try { this.list = (await Server.couponsPublic()) || []; } catch (e) {} },
  async loadMine() { try { this.mine = (await Server.myCoupons()) || []; } catch (e) { this.mine = this.mine || []; } },
  has(couponId) { return (this.mine || []).some(k => k.coupon.id === couponId); },

  // ---------- Горящие акции ----------
  live(c) { return new Date(c.starts_at) <= Date.now() && new Date(c.ends_at) > Date.now(); },
  hm(iso) { return new Date(iso).toLocaleTimeString(t("locale"), { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hour12: false }); },
  span(c) {   // «сегодня 14:00–17:00» / «12 дек. 14:00–17:00»
    const today = cpDay(Date.now()) === cpDay(c.starts_at);
    return (today ? t("mToday") : cpDay(c.starts_at)) + " " + this.hm(c.starts_at) + "–" + this.hm(c.ends_at);
  },
  // Места с действующими акциями (для фильтра «со скидкой»)
  placeIds() { return new Set((this.list || []).filter(c => !c.flash || new Date(c.ends_at) > Date.now()).map(c => c.place_id)); },
  // Значок в списке мест: «🔥 −30% до 17:00» для горящей, «акция» для остальных
  tag(p) {
    const cs = (this.list || []).filter(c => c.place_id === p.id);
    if (!cs.length) return "";
    const fl = cs.find(c => c.flash && this.live(c));
    return fl ? `<span class="book-tag flash-tag">${Ico("fire")} ${esc(this.valueShort(fl))} · ${t("cpTill", { t: this.hm(fl.ends_at) })}</span>`
      : `<span class="book-tag deal-tag">${t("dealTag")}</span>`;
  },
  // Над списком мест: горящие акции рядом прямо сейчас
  flashBanner(s) {
    const now = (this.list || []).filter(c => c.flash && c.place_sec === s && this.live(c));
    if (!now.length) return "";
    const d = c => Geo.last ? Geo.distance(Geo.last, c) : null;
    now.sort((a, b) => (d(a) ?? 1e9) - (d(b) ?? 1e9));
    return `<div class="flash-banner"><h3>${Ico("fire")} ${t("flashH")}</h3><div class="cp-list">${now.slice(0, 3).map(c =>
      this.row(c, esc(c.place_name || "") + " · " + t("cpTill", { t: this.hm(c.ends_at) }) + (d(c) != null ? " · " + Geo.format(d(c), lang) : ""),
        `data-cp-goto="${esc(c.id)}"`)).join("")}</div></div>`;
  },

  // ---------- Как показываем ----------
  valueShort(c) {
    return c.kind === "pct" ? `−${c.value}%` : c.kind === "won" ? `−${num(c.value)}₩` : t("cpGiftShort");
  },
  howText(c) {
    if (c.trig === "stamp") {
      const names = (c.refs || []).map(id => byId(id)).filter(Boolean).map(l => tr(l.name));
      return names.length ? t("cpHowStamp", { p: names.join(", ") }) : t("cpHowStampN", { n: (c.refs || []).length });
    }
    if (c.trig === "challenge") {
      const names = (c.refs || []).map(id => CHALLENGES.find(x => x.id === id)).filter(Boolean).map(x => tr(x.name));
      return t("cpHowChal", { p: names.join(", ") || "—" });
    }
    if (c.flash) return t("cpHowFlash", { w: this.span(c) });
    return t(c.trig === "meet" ? "cpHowMeet" : "cpHowHere");
  },
  state(k) {
    if (k.used_at) return "used";
    if (new Date(k.expires_at) < Date.now()) return "expired";
    if (k.cstatus === "hidden") return "hidden";
    return "ok";
  },
  row(c, extra, attr) {
    return `<button class="cp-row" ${attr}><span class="cp-val">${esc(this.valueShort(c))}</span>
      <span class="cp-txt"><b>${esc(c.title)}</b><span class="meta">${extra}</span></span>${Ico("next")}</button>`;
  },

  // У легенды: «За печать здесь — подарок в кафе рядом»
  legendBlock(l) {
    if (!this.list || l.user) return "";
    const cs = this.list.filter(c => c.trig === "stamp" && (c.refs || []).includes(l.id));
    if (!cs.length) return "";
    const from = pos(l);
    return `<div class="card soft cp-offer"><h3><img class="cp-ico" src="img/ui/coupon.webp" alt="" data-fb>${t("cpOfferH")}</h3>
      ${cs.map(c => {
        const d = from ? Geo.distance(from, c) : null;
        const extra = esc(c.place_name || "") + (d != null ? " · " + Geo.format(d, lang) : "") + (this.has(c.id) ? " · " + t("cpHave") : "");
        return this.row(c, extra, `data-cp-goto="${esc(c.id)}"`);
      }).join("")}
      <p class="meta">${t(Server.isKakao() ? "cpOfferHint" : "cpOfferHintKakao")}</p></div>`;
  },

  // На странице заведения: его акции и как их получить
  placeBlock(p) {
    if (!this.list) return "";
    const cs = this.list.filter(c => c.place_id === p.id);
    if (!cs.length) return "";
    return `<div class="card soft cp-offer"><h3><img class="cp-ico" src="img/ui/coupon.webp" alt="" data-fb>${t("cpPlaceH")}</h3>
      ${cs.map(c => `<div class="cp-item">
        <div class="cp-head">${c.flash ? `<span class="book-tag flash-tag">${Ico("fire")} ${t("flashTag")}</span>` : ""}<span class="cp-val">${esc(this.valueShort(c))}</span><b>${esc(c.title)}</b></div>
        <p class="meta">${esc(this.howText(c))}</p>
        ${c.terms ? `<p class="meta cp-terms">${esc(c.terms)}</p>` : ""}
        <p class="meta">${c.flash ? t("cpLeftN", { n: c.left }) : t("cpLeft", { n: c.left, d: cpDay(new Date(c.ends_at) - 1) })}</p>
        ${this.has(c.id) ? `<button class="btn ghost" data-cp-mine="${esc(c.id)}">${Ico("gift")} ${t("cpShow")}</button>`
          : c.trig === "here" && this.live(c) ? `<button class="btn ghost" data-cp-here="${esc(c.id)}">${Ico("pin")} ${t("cpGetHere")}</button>`
          : c.trig === "here" ? `<p class="meta warn">${t("cpNotYet", { w: this.span(c) })}</p>` : ""}
      </div>`).join("")}
      <p class="meta">${t("cpPlaceNote")}</p></div>`;
  },

  // В профиле: мои купоны
  meBlock() {
    if (!srv.ready || !Server.user) return "";
    if (this.mine === null) { this.mine = []; this.loadMine().then(() => { if (this.mine.length && ui.tab === "me") render(); }); return ""; }
    if (!this.mine.length) return "";
    const order = { ok: 0, hidden: 1, used: 2, expired: 3 };
    const list = this.mine.slice().sort((a, b) => order[this.state(a)] - order[this.state(b)]);
    return `<h3 class="sub-h">${t("cpMineH")}</h3><div class="cp-list">${list.map(k => {
      const st = this.state(k);
      const extra = esc(k.coupon.place_name || "") + " · " + (st === "ok" ? t("cpUntil", { d: cpDay(k.expires_at) }) : t("cpSt_" + st));
      return `<div class="cp-wrap ${st}">${this.row(k.coupon, extra, `data-cp-mine="${esc(k.coupon.id)}"`)}</div>`;
    }).join("")}</div>`;
  },

  // ---------- Получение ----------
  async collect(here, quiet) {
    if (!srv.ready || !Server.user) return [];
    let r;
    try { r = await Server.collectCoupons(here); } catch (e) { if (!quiet) toast(t("errServer"), true); return []; }
    if (!r || !r.ok) { if (!quiet) toast(t(r && r.reason === "need_kakao" ? "cpNeedKakao" : "errServer"), true); return []; }
    if (r.got.length) {
      await Promise.all([this.loadMine(), this.reloadList()]);
      this.gotSheet(r.got);
      render();
    } else if (!quiet) toast(t("cpNoneHere"), true);
    return r.got;
  },
  // После печати: если у этой легенды или за челлендж есть купон
  afterStamp(id, bonuses) {
    const ch = (bonuses || []).some(b => b.kind === "challenge");
    const rel = (this.list || []).some(c => (c.trig === "stamp" && (c.refs || []).includes(id)) || (c.trig === "challenge" && ch));
    if (!rel) return;
    if (!Server.isKakao()) { setTimeout(() => toast(t("cpNeedKakao"), true), 3800); return; }
    this.collect(null, true);
  },
  afterMeet(placeId) {
    if ((this.list || []).some(c => c.trig === "meet" && c.place_id === placeId) && Server.isKakao()) this.collect(null, true);
  },

  // ---------- Окно «Вы получили купон» ----------
  gotSheet(got) {
    const box = Meet.screen("cpgot");
    box.innerHTML = `<div class="mtop"><button class="mx" data-mx aria-label="←">${Ico("close")}</button><b>${t("cpGotH")}</b><span></span></div>
      <div class="mbody cp-got">
        <img class="cp-gotimg" src="img/ui/coupon.webp" alt="" data-fb>
        <p class="cp-gotlead">${t("cpGotLead", { n: got.length })}</p>
        <div class="cp-list">${got.map(g => this.row(g, esc(g.place_id && this.placeName(g)) + " · " + t("cpUntil", { d: cpDay(g.expires_at) }),
          `data-cpg="${esc(g.coupon_id)}"`)).join("")}</div>
        <p class="meta">${t("cpGotHint")}</p>
      </div>`;
    box.onclick = e => {
      if (e.target.closest("[data-mx]")) return box.close();
      const b = e.target.closest("[data-cpg]");
      if (b) { box.close(); this.openMine(b.dataset.cpg); }
    };
  },
  placeName(g) {
    const c = (this.list || []).find(x => x.id === g.coupon_id) || ((this.mine || []).find(k => k.coupon.id === g.coupon_id) || {}).coupon;
    return (c && c.place_name) || "";
  },

  // ---------- Показать купон кассиру ----------
  openMine(couponId) {
    const k = (this.mine || []).find(x => x.coupon.id === couponId);
    if (k) this.show(k);
  },
  show(k) {
    const c = k.coupon, st = this.state(k);
    const box = Meet.screen("cpn");
    const code = k.code.slice(0, 3) + " " + k.code.slice(3);
    box.innerHTML = `<div class="mtop"><button class="mx" data-mx aria-label="←">${Ico("back")}</button><b>${t("cpH")}</b><span></span></div>
      <div class="mbody">
        <div class="cp-ticket ${st}">
          <div class="cp-ttop"><img src="img/ui/coupon.webp" alt="" data-fb><div>
            <span class="meta">${esc(c.place_name || "")}</span><b>${esc(c.title)}</b></div></div>
          <div class="cp-big">${esc(this.valueShort(c))}</div>
          ${st === "ok" ? `<div class="cp-qr" id="cp-qr" aria-label="QR"></div>
            <div class="cp-code">${esc(code)}</div>
            <div class="cp-live"><span class="cp-dot"></span><span id="cp-clock"></span></div>`
          : `<div class="cp-stamp">${t("cpSt_" + st)}</div>`}
          <p class="meta">${st === "used" ? t("cpUsedAt", { d: cpDay(k.used_at) }) : t("cpUntil", { d: cpDay(k.expires_at) })}</p>
          ${c.terms ? `<p class="meta cp-terms">${esc(c.terms)}</p>` : ""}
        </div>
        ${st === "ok" ? `<p class="meta">${t("cpShowHint")}</p>` : ""}
        <div class="links">
          <a href="https://map.kakao.com/link/map/${encodeURIComponent(c.place_name || "누비")},${c.lat},${c.lng}" target="_blank" rel="noopener">${Ico("map")} ${t("kakao")}</a>
          <button data-a="place">${Ico("pin")} ${t("cpOpenPlace")}</button>
        </div>
        ${st === "ok" ? `<button class="link cp-report" data-a="report">${Ico("flag")} ${t("cpReport")}</button>` : ""}
      </div>`;
    let tick = null;
    if (st === "ok") {
      // живые часы — видно, что это не снимок экрана
      const clock = () => { const el = box.querySelector("#cp-clock"); if (el) el.textContent = new Date().toLocaleTimeString(t("locale"), { timeZone: "Asia/Seoul", hour12: false }); };
      clock(); tick = setInterval(clock, 1000);
      loadLib("js/vendor/qrcode-1.4.4.min.js").then(() => {
        const q = qrcode(0, "M"); q.addData("NUBI:" + k.code); q.make();
        const el = box.querySelector("#cp-qr"); if (el) el.innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
      }).catch(() => {});
    }
    const close0 = box.close;
    box.close = () => { clearInterval(tick); close0(); };
    box.onclick = async e => {
      if (e.target.closest("[data-mx]")) return box.close();
      const b = e.target.closest("[data-a]"); if (!b) return;
      if (b.dataset.a === "place") { box.close(); return this.gotoPlace(c); }
      if (b.dataset.a === "report") {
        if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = t("cpReportSure"); return; }
        b.disabled = true;
        try { await Server.report("coupon", c.id, "not_accepted"); toast(t("cpReportOk"), true); } catch (err) { toast(t("errServer"), true); }
      }
    };
  },

  // Открыть заведение (из подсказки у легенды или из купона)
  async gotoPlace(c) {
    try { await Data.loadMany(Data.areasAt({ lat: c.lat, lng: c.lng })); } catch (e) {}
    sec = c.place_sec || "sport"; store.set("sec", sec);
    ui = { ...ui, tab: "plist", openId: null, openPlace: c.place_id, kind: "all", bookOnly: false, ftype: "all" };
    render(); window.scrollTo(0, 0);
  },

  // ---------- Статистика заведения ----------
  hit(placeId, kind) {
    const i = Owner.get(placeId);
    if (!srv.ready || !Server.user || !i || !i.owner_id || i.owner_id === Server.user.id) return;
    const key = placeId + ":" + kind;
    if (this.hits.has(key)) return;
    this.hits.add(key);
    Server.placeHit(placeId, kind).catch(() => {});
  },

  // ---------- Нажатия (общий обработчик приложения) ----------
  handles(d) { return !!(d.cpGoto || d.cpMine || d.cpHere); },
  async click(b) {
    const d = b.dataset;
    if (d.cpGoto) { const c = (this.list || []).find(x => x.id === d.cpGoto); if (c) this.gotoPlace(c); return; }
    if (d.cpMine) return this.openMine(d.cpMine);
    if (d.cpHere) {
      if (!Server.isKakao()) return toast(t("cpNeedKakao"), true);
      b.disabled = true; const old = b.innerHTML; b.textContent = t("locating");
      try { const here = await Geo.locate(); await this.collect(here, false); }
      catch (err) { toast(t(err === "denied" ? "gpsDenied" : "gpsErr"), true); }
      b.disabled = false; b.innerHTML = old;
    }
  }
};

// Нажатия на звонок / Kakao / запись / маршрут у заведения — в статистику хозяина
document.addEventListener("click", e => {
  const a = e.target.closest("[data-hit]"); if (!a) return;
  const [pid, kind] = a.dataset.hit.split("|");
  Coupon.hit(pid, kind);
}, true);

// ============================================================
// Кабинет хозяина: цифры, купоны, приём купонов
// ============================================================
window.OwnerDesk = {
  handles(d) { return !!d.odesk; },
  click(b) { this.open(b.dataset.odesk); },

  mine() {
    if (!Owner.info || !Server.user) return [];
    return Object.values(Owner.info).filter(i => i.owner_id === Server.user.id);
  },
  // В профиле: «Мои места»
  meBlock() {
    const m = this.mine(); if (!m.length) return "";
    return `<h3 class="sub-h">${t("odMyPlaces")}</h3><div class="cp-list">${m.map(i => {
      const p = placeById(i.place_id);
      return `<button class="cp-row" data-odesk="${esc(i.place_id)}"><img class="cp-ico" src="img/ui/own-stats.webp" alt="" data-fb>
        <span class="cp-txt"><b>${esc(p ? p.name : t("odYourPlace"))}</b><span class="meta">${t("odOpenHint")}</span></span>${Ico("next")}</button>`;
    }).join("")}</div>`;
  },

  ERR: ["not_owner", "too_many", "rate", "bad_title", "bad_terms", "bad_text", "bad_value", "bad_place", "bad_refs", "bad_total", "bad_days", "bad_ends",
        "not_found", "already_used", "expired", "hidden", "bad_flash", "bad_trig"],
  err(r) { const k = r && r.reason; return this.ERR.includes(k) ? t("odErr_" + k) : t("errServer"); },

  async open(pid) {
    const p = placeById(pid);
    if (p && p.lat != null) Data.loadMany(Data.areasAt(p)).catch(() => {});   // легенды рядом — для купона «за печать»
    const box = Meet.screen("own");
    const st = { tab: "home", data: null, form: null, scan: null, res: null, busy: false };
    const name = p ? p.name : t("odYourPlace");

    const load = async () => {
      try { st.data = await Server.ownerDesk(pid); } catch (e) { st.data = { ok: false }; }
      draw();
    };
    // поля формы не теряем при перерисовке
    const keep = () => {
      if (!st.form) return;
      const v = id => { const el = box.querySelector("#" + id); return el ? el.value : undefined; };
      ["title", "value", "total", "days", "ends", "terms", "day", "from", "to"].forEach(k => { const x = v("cf-" + k); if (x !== undefined) st.form[k] = x; });
    };
    const draw = () => {
      keep();
      box.innerHTML = `<div class="mtop"><button class="mx" data-a="x" aria-label="←">${Ico("back")}</button><b>${esc(name)}</b><span></span></div>
        <div class="mbody">
          <div class="filters od-tabs">${["home", "coupons", "accept"].map(k =>
            `<button class="chip" data-tab-od="${k}" aria-pressed="${st.tab === k}">${t("odTab_" + k)}</button>`).join("")}</div>
          ${st.tab === "home" ? this.homeView(st) : st.tab === "coupons" ? (st.form ? this.formView(st, p) : this.couponsView(st)) : this.acceptView(st)}
        </div>
        ${st.form && st.tab === "coupons" ? `<div class="mfoot"><button class="btn" data-a="create" ${st.busy ? "disabled" : ""}>${st.busy ? t("sending") : t("odCreate")}</button></div>` : ""}`;
    };
    this.cur = { box, st, draw, pid };
    draw(); load();

    const close0 = box.close;
    box.close = () => { this.stopScan(st); this.cur = null; close0(); };

    box.onclick = async e => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      const d = b.dataset;
      if (d.tabOd) { this.stopScan(st); st.tab = d.tabOd; st.res = null; return draw(); }
      if (d.ref) {   // выбор легенды / челленджа для условия
        keep(); const f = st.form, i = f.refs.indexOf(d.ref);
        if (i >= 0) f.refs.splice(i, 1);
        else { if (f.refs.length >= (f.trig === "stamp" ? 10 : 3)) return toast(t("odRefsMax"), true); f.refs.push(d.ref); }
        return draw();
      }
      if (d.kindC) { keep(); st.form.kind = d.kindC; st.form.value = d.kindC === "pct" ? "10" : d.kindC === "won" ? "1000" : ""; return draw(); }
      if (d.trigC) { keep(); st.form.trig = d.trigC; st.form.refs = []; return draw(); }
      const a = d.a; if (!a) return;
      if (a === "x") return box.close();
      if (a === "info") {
        box.close(); Owner.edit = pid;
        const s = secOf(pid); if (s) { sec = s; store.set("sec", sec); }
        ui = { ...ui, tab: "plist", openId: null, openPlace: pid }; render(); window.scrollTo(0, 0);
        return;
      }
      if (a === "new" || a === "newflash") {
        const ends = new Date(Date.now() + 30 * 864e5).toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" });
        const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" });
        const hNow = +new Date().toLocaleString("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", hour12: false });
        const h1 = Math.min(hNow + 1, 21), h2 = Math.min(h1 + 3, 23);
        st.form = a === "new"
          ? { title: "", kind: "pct", value: "10", trig: "stamp", refs: [], total: "30", days: "7", ends, terms: "" }
          : { flash: true, title: "", kind: "pct", value: "30", trig: "here", refs: [], total: "20", day: today,
              from: String(h1).padStart(2, "0") + ":00", to: String(h2).padStart(2, "0") + ":00", terms: "" };
        return draw();
      }
      if (a === "deal") return this.saveDeal(pid, draw);
      if (a === "meet") {
        const s = secOf(pid) || "sport";
        box.close();
        const ref = Meet.placeRef(s, pid); if (ref) Meet.create(ref);
        return;
      }
      if (a === "cancel") { st.form = null; return draw(); }
      if (a === "create") return this.create(st, p, pid, draw, load);
      if (["pause", "resume", "end"].includes(a)) {
        if (a === "end" && d.sure !== "1") { b.dataset.sure = "1"; b.textContent = t("odEndSure"); return; }
        b.disabled = true;
        try {
          const r = await Server.couponSet(d.id, a);
          if (!r || !r.ok) toast(this.err(r), true);
          Coupon.reloadList();
        } catch (err) { toast(t("errServer"), true); }
        return load();
      }
      if (a === "scan") return this.startScan(st, box, code => this.redeem(st, code, draw, load));
      if (a === "stopscan") { this.stopScan(st); return draw(); }
      if (a === "redeem") {
        const el = box.querySelector("#od-code"); const code = (el && el.value || "").trim();
        if (code.replace(/\W/g, "").length !== 6) return toast(t("odCodeShort"), true);
        return this.redeem(st, code, draw, load);
      }
      if (a === "again") { st.res = null; return draw(); }
    };
    box.addEventListener("input", e => { if (e.target.id === "od-code") e.target.value = e.target.value.toUpperCase(); });
  },

  // ---------- Обзор ----------
  homeView(st) {
    const D = st.data;
    if (!D) return `<p class="meta">${t("loading")}</p>`;
    if (!D.ok) return `<div class="msg err">${t("errServer")}</div>`;
    const days = D.days || [], kinds = D.kinds || {};
    const sum = k => days.reduce((s, x) => s + (x[k] || 0), 0);
    const issued = (D.coupons || []).reduce((s, c) => s + c.issued, 0);
    const max = Math.max(1, ...days.map(x => x.view));
    const acts = ["call", "kakao", "book", "route"].filter(k => kinds[k]).map(k => `${t("odAct_" + k)} ${kinds[k]}`).join(" · ");
    return `<img class="mhero" src="img/ui/own-hero.webp" alt="" data-fb>
      <p class="meta">${t("odHomeLead")}</p>
      <div class="od-nums">
        <div><b>${sum("view")}</b><span>${t("odViews")}</span></div>
        <div><b>${sum("act")}</b><span>${t("odActs")}</span></div>
        <div><b>${issued}</b><span>${t("odIssued")}</span></div>
        <div><b>${sum("used")}</b><span>${t("odUsed")}</span></div>
      </div>
      ${acts ? `<p class="meta">${esc(acts)}</p>` : ""}
      <div class="od-chart" role="img" aria-label="${esc(t("odChart"))}">
        <span class="meta">${t("odChart")}</span>
        <div class="od-bars">${days.map(x => `<i style="height:${Math.round(x.view / max * 100)}%" title="${esc(x.day)}: ${x.view}"></i>`).join("")}</div>
        <div class="od-axis"><span>${esc(cpDay(days[0] ? days[0].day + "T12:00:00+09:00" : Date.now()))}</span><span>${t("mToday")}</span></div>
      </div>
      ${(D.recent || []).length ? `<h3 class="sub-h">${t("odRecent")}</h3><ul class="od-recent">${D.recent.map(r =>
        `<li>${Ico("check", "okmark")} <span>${esc(r.title)}</span><span class="meta">${esc(Meet.whenShort(r.at))}</span></li>`).join("")}</ul>` : ""}
      <p class="note">${t("odPrivacy")}</p>
      <button class="btn ghost" data-a="meet">${Ico("users")} ${t("odMeet")}</button>
      <button class="btn ghost" data-a="info">${Ico("edit")} ${t("odEditInfo")}</button>`;
  },

  // ---------- Купоны ----------
  couponsView(st) {
    const D = st.data;
    if (!D) return `<p class="meta">${t("loading")}</p>`;
    const cs = D.coupons || [];
    const stName = c => c.status === "hidden" ? "hidden" : c.status === "paused" ? "paused" : c.active ? "active" : "ended";
    return `<div class="od-explain"><img src="img/ui/coupon.webp" alt="" data-fb><p>${t("odCpExplain")}</p></div>
      <div class="od-newrow"><button class="btn" data-a="new">${Ico("plus")} ${t("odNew")}</button>
        <button class="btn flash" data-a="newflash">${Ico("fire")} ${t("odNewFlash")}</button></div>
      ${cs.length ? cs.map(c => { const s = stName(c); return `<div class="cp-item od-cp ${s}">
        <div class="cp-head"><span class="cp-val">${esc(Coupon.valueShort(c))}</span>${c.flash ? Ico("fire", "flashico") : ""}<b>${esc(c.title)}</b><span class="tag od-st-${s}">${t("odSt_" + s)}</span></div>
        <p class="meta">${esc(Coupon.howText(c))}</p>
        <div class="od-prog"><i style="width:${Math.round(c.issued / c.total * 100)}%"></i></div>
        <p class="meta">${t("odProg", { i: c.issued, n: c.total, u: c.used })} · ${c.flash ? esc(Coupon.span(c)) : t("odTill", { d: cpDay(new Date(c.ends_at) - 1) })}</p>
        ${s === "active" || s === "paused" ? `<div class="row">
          <button class="btn ghost" data-a="${s === "active" ? "pause" : "resume"}" data-id="${esc(c.id)}">${t(s === "active" ? "odPause" : "odResume")}</button>
          <button class="btn ghost" data-a="end" data-id="${esc(c.id)}">${t("odEnd")}</button></div>` : ""}
        ${s === "hidden" ? `<p class="meta warn">${t("odHiddenNote")}</p>` : ""}
      </div>`; }).join("") : `<p class="meta">${t("odNoCoupons")}</p>`}
      ${this.dealCard(st)}`;
  },

  // Скидка для групп из встреч 누비: видна в карточке встречи у этого места
  dealCard(st) {
    const i = Owner.get(this.cur && this.cur.pid) || {};
    return `<div class="card soft od-deal"><h3>${Ico("users")} ${t("odDealH")}</h3>
      <p class="meta">${t("odDealText")}</p>
      <div class="od-two">
        <label>${t("odDealMin")}<input id="od-gmin" type="number" inputmode="numeric" min="2" max="30" value="${esc(i.group_min || 4)}"></label>
        <label>${t("odDealWhat")}<input id="od-gdeal" maxlength="80" value="${esc(i.group_deal || "")}" placeholder="${esc(t("odDealPh"))}"></label>
      </div>
      <button class="btn ghost" data-a="deal">${t("save")}</button>
      ${i.group_deal ? `<p class="meta">${t("odDealOn")}</p>` : ""}</div>`;
  },
  async saveDeal(pid, draw) {
    const box = this.cur && this.cur.box; if (!box) return;
    const min = +box.querySelector("#od-gmin").value, txt = box.querySelector("#od-gdeal").value.trim();
    if (txt && (!min || min < 2 || min > 30)) return toast(t("odDealBad"), true);
    try {
      const row = await Server.savePlaceInfo(pid, { group_min: txt ? min : null, group_deal: txt || null });
      if (row) Owner.info[pid] = row;
      toast(t("toastSaved")); draw();
    } catch (e) { toast(t("errServer"), true); }
  },

  // Форма нового купона
  formView(st, p) {
    const f = st.form;
    const chip = (attr, k, label) => `<button class="chip" ${attr}="${k}" aria-pressed="${f[attr === "data-kind-c" ? "kind" : "trig"] === k}">${label}</button>`;
    let refs = "";
    if (f.trig === "stamp") {
      const near = p && p.lat != null ? LEGENDS.map(l => ({ l, q: pos(l) })).filter(x => x.q)
        .map(x => ({ l: x.l, d: Geo.distance(p, x.q) })).filter(x => x.d <= 10000).sort((a, b) => a.d - b.d).slice(0, 30) : [];
      refs = near.length ? `<div class="optlist od-refs">${near.map(x => `<button data-ref="${esc(x.l.id)}" aria-pressed="${f.refs.includes(x.l.id)}">
          ${Ico(f.refs.includes(x.l.id) ? "check" : "pin")}<span>${esc(tr(x.l.name))}<span class="meta"> · ${Geo.format(x.d, lang)}</span></span></button>`).join("")}</div>`
        : `<p class="meta">${t("odNoLegends")}</p>`;
    } else if (f.trig === "challenge") {
      refs = `<div class="optlist od-refs">${CHALLENGES.map(c => `<button data-ref="${esc(c.id)}" aria-pressed="${f.refs.includes(c.id)}">
          ${Ico(f.refs.includes(c.id) ? "check" : "target")}<span>${esc(tr(c.name))}</span></button>`).join("")}</div>`;
    }
    const preview = { title: f.title || t("odTitlePh"), kind: f.kind, value: +f.value || 0, place_name: p ? p.name : "" };
    const kinds = `<span class="od-lbl">${t("odKind")}</span>
      <div class="filters">${chip("data-kind-c", "pct", t("odKind_pct"))}${chip("data-kind-c", "won", t("odKind_won"))}${chip("data-kind-c", "gift", t("odKind_gift"))}</div>
      ${f.kind !== "gift" ? `<label>${t(f.kind === "pct" ? "odValuePct" : "odValueWon")}<input id="cf-value" type="number" inputmode="numeric"
          min="${f.kind === "pct" ? 5 : 500}" max="${f.kind === "pct" ? 90 : 1000000}" step="${f.kind === "pct" ? 5 : 500}" value="${esc(f.value)}"></label>`
        : `<p class="meta">${t("odGiftHint")}</p>`}`;
    if (f.flash) return `<div class="od-form">
      <div class="od-explain flash"><span class="od-fire">${Ico("fire")}</span><p>${t("odFlashText")}</p></div>
      <label>${t("odTitle")}<input id="cf-title" maxlength="60" value="${esc(f.title)}" placeholder="${esc(t("odFlashPh"))}"></label>
      ${kinds}
      <label>${t("odFlashDay")}<input id="cf-day" type="date" value="${esc(f.day)}"></label>
      <div class="od-two">
        <label>${t("odFlashFrom")}<input id="cf-from" type="time" step="900" value="${esc(f.from)}"></label>
        <label>${t("odFlashTo")}<input id="cf-to" type="time" step="900" value="${esc(f.to)}"></label>
      </div>
      <label>${t("odTotal")}<input id="cf-total" type="number" inputmode="numeric" min="1" max="1000" value="${esc(f.total)}"></label>
      <label>${t("odTerms")}<textarea id="cf-terms" maxlength="300" rows="2" placeholder="${esc(t("odTermsPh"))}">${esc(f.terms)}</textarea></label>
      <span class="od-lbl">${t("odPreview")}</span>
      <div class="cp-list od-preview">${Coupon.row(preview, esc(preview.place_name) + " · " + t("cpTill", { t: f.to }), "disabled")}</div>
      <p class="note">${t("odRules")}</p>
      <button class="link" data-a="cancel">${t("cancel")}</button>
    </div>`;
    return `<div class="od-form">
      <label>${t("odTitle")}<input id="cf-title" maxlength="60" value="${esc(f.title)}" placeholder="${esc(t("odTitlePh"))}"></label>
      <span class="od-lbl">${t("odKind")}</span>
      <div class="filters">${chip("data-kind-c", "pct", t("odKind_pct"))}${chip("data-kind-c", "won", t("odKind_won"))}${chip("data-kind-c", "gift", t("odKind_gift"))}</div>
      ${f.kind !== "gift" ? `<label>${t(f.kind === "pct" ? "odValuePct" : "odValueWon")}<input id="cf-value" type="number" inputmode="numeric"
          min="${f.kind === "pct" ? 5 : 500}" max="${f.kind === "pct" ? 90 : 1000000}" step="${f.kind === "pct" ? 5 : 500}" value="${esc(f.value)}"></label>`
        : `<p class="meta">${t("odGiftHint")}</p>`}
      <span class="od-lbl">${t("odTrig")}</span>
      <div class="filters">${["stamp", "challenge", "meet", "here"].map(k => chip("data-trig-c", k, t("odTrig_" + k))).join("")}</div>
      <p class="meta">${t("odTrigHint_" + f.trig)}</p>
      ${refs}
      <div class="od-two">
        <label>${t("odTotal")}<input id="cf-total" type="number" inputmode="numeric" min="1" max="1000" value="${esc(f.total)}"></label>
        <label>${t("odDays")}<input id="cf-days" type="number" inputmode="numeric" min="1" max="60" value="${esc(f.days)}"></label>
      </div>
      <label>${t("odEnds")}<input id="cf-ends" type="date" value="${esc(f.ends)}"></label>
      <label>${t("odTerms")}<textarea id="cf-terms" maxlength="300" rows="3" placeholder="${esc(t("odTermsPh"))}">${esc(f.terms)}</textarea></label>
      <span class="od-lbl">${t("odPreview")}</span>
      <div class="cp-list od-preview">${Coupon.row(preview, esc(preview.place_name), "disabled")}</div>
      <p class="note">${t("odRules")}</p>
      <button class="link" data-a="cancel">${t("cancel")}</button>
    </div>`;
  },

  async create(st, p, pid, draw, load) {
    const box = this.cur && this.cur.box; if (!box) return;
    const v = id => (box.querySelector("#" + id) || {}).value || "";
    const f = st.form;
    f.title = v("cf-title").trim(); f.terms = v("cf-terms").trim(); f.total = v("cf-total");
    if (f.flash) { f.day = v("cf-day"); f.from = v("cf-from"); f.to = v("cf-to"); } else { f.days = v("cf-days"); f.ends = v("cf-ends"); }
    if (f.kind !== "gift") f.value = v("cf-value");
    if (!p || p.lat == null) return toast(t("odNoCoords"), true);
    if (f.title.length < 3) return toast(t("odErr_bad_title"), true);
    if ((f.trig === "stamp" || f.trig === "challenge") && !f.refs.length) return toast(t("odNeedRefs"), true);
    // время горящей акции — по Корее
    const at = hm => f.day && hm ? `${f.day}T${hm}:00+09:00` : null;
    if (f.flash && (!at(f.from) || !at(f.to) || new Date(at(f.to)) <= new Date(at(f.from)))) return toast(t("odErr_bad_flash"), true);
    st.busy = true; draw();
    try {
      const r = await Server.couponCreate({ place: pid, place_name: p.name, sec: secOf(pid), title: f.title, kind: f.kind,
        value: f.kind === "gift" ? null : +f.value, terms: f.terms, trig: f.trig, refs: f.refs,
        lat: p.lat, lng: p.lng, total: +f.total, valid_days: f.flash ? 1 : +f.days, ends: f.ends,
        flash: !!f.flash, from: at(f.from), to: at(f.to) });
      st.busy = false;
      if (!r || !r.ok) { draw(); return toast(this.err(r), true); }
      st.form = null; toast(t("odCreated"), true);
      Coupon.reloadList();
      await load();
    } catch (e) { st.busy = false; draw(); toast(t("errServer"), true); }
  },

  // ---------- Приём купона ----------
  acceptView(st) {
    if (st.res) {
      const r = st.res;
      return r.ok ? `<div class="od-res ok">${Ico("check")}<b>${t("odAccepted")}</b>
          <span class="cp-big">${esc(Coupon.valueShort(r))}</span><span>${esc(r.title)}</span>
          ${r.terms ? `<span class="meta">${esc(r.terms)}</span>` : ""}
          <span class="meta">${t("odGotAt", { d: cpDay(r.got_at) })}</span></div>
          <button class="btn" data-a="again">${t("odNext")}</button>`
        : `<div class="od-res err">${Ico("alert")}<b>${this.err(r)}</b>
          ${r.used_at ? `<span class="meta">${esc(Meet.whenShort(r.used_at))}</span>` : ""}</div>
          <button class="btn" data-a="again">${t("odTryAgain")}</button>`;
    }
    return `<p class="meta">${t("odAcceptLead")}</p>
      ${st.scan ? `<div class="od-scan"><video playsinline muted></video><span class="od-frame"></span></div>
          <button class="btn ghost" data-a="stopscan">${t("cancel")}</button>`
        : `<button class="btn" data-a="scan">${Ico("qr")} ${t("odScan")}</button>`}
      <span class="od-lbl">${t("odOrCode")}</span>
      <div class="od-codebox"><input id="od-code" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC 123">
        <button class="btn ghost" data-a="redeem">${t("odRedeem")}</button></div>
      <p class="note">${t("odAcceptNote")}</p>`;
  },

  async redeem(st, code, draw, load) {
    this.stopScan(st);
    code = String(code).toUpperCase().replace(/[^A-Z0-9]/g, "");
    try { st.res = await Server.redeemCoupon(code); } catch (e) { st.res = { ok: false, reason: "server" }; }
    if (st.res && st.res.ok && navigator.vibrate) navigator.vibrate(80);
    draw(); if (st.res && st.res.ok) load();
  },

  // Камера: BarcodeDetector (Android) или jsQR (iPhone и остальные)
  async startScan(st, box, onCode) {
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }); }
    catch (e) { return toast(t("camDenied"), true); }
    st.scan = { stream, raf: 0 };
    this.cur.draw();
    const video = box.querySelector(".od-scan video");
    video.srcObject = stream;
    try { await video.play(); } catch (e) {}
    let detect;
    if ("BarcodeDetector" in window) {
      try { const bd = new BarcodeDetector({ formats: ["qr_code"] }); detect = async () => ((await bd.detect(video))[0] || {}).rawValue; } catch (e) {}
    }
    if (!detect) {
      try { await loadLib("js/vendor/jsqr-1.4.0.min.js"); } catch (e) { this.stopScan(st); this.cur.draw(); return toast(t("errServer"), true); }
      const cv = document.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true });
      detect = async () => {
        const w = video.videoWidth, h = video.videoHeight; if (!w) return null;
        const k = Math.min(1, 640 / Math.max(w, h)); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
        cx.drawImage(video, 0, 0, cv.width, cv.height);
        const r = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: "dontInvert" });
        return r && r.data;
      };
    }
    let last = 0;
    const loop = async ts => {
      if (!st.scan) return;
      if (ts - last > 250) {
        last = ts;
        try {
          const txt = await detect();
          const m = txt && /NUBI:([A-Z0-9]{6})/i.exec(txt);
          if (m) return onCode(m[1]);
        } catch (e) {}
      }
      if (st.scan) st.scan.raf = requestAnimationFrame(loop);
    };
    st.scan.raf = requestAnimationFrame(loop);
  },
  stopScan(st) {
    if (!st || !st.scan) return;
    cancelAnimationFrame(st.scan.raf);
    st.scan.stream.getTracks().forEach(tk => tk.stop());
    st.scan = null;
  }
};
