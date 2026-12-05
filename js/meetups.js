// ============================================================
// Встречи «Пойти вместе» и чат встречи.
// Встреча привязана к месту из 누비. Создают и участвуют — через Kakao.
// Явка: «Я на месте» по GPS или отметка организатора. Неявки — ступенчатые ограничения.
// Чат — только участникам, сообщения приходят сразу (realtime), без интернета — раз в 15 с.
// ============================================================

// ---------- Запросы к серверу ----------
Object.assign(window.Server, {
  async meetRpc(fn, args) {
    const { data, error } = await this.db.rpc(fn, args || {});
    if (error) throw { reason: "server", msg: error.message };
    return data;
  },
  meetList(sec, place) { return this.meetRpc("meetups_list", { p_sec: sec && sec !== "all" ? sec : null, p_place: place || null }); },
  meetMine() { return this.meetRpc("my_meetups"); },
  meetDetail(id) { return this.meetRpc("meetup_detail", { p_meetup: id }); },
  async meetMessages(id, after = 0) {
    const { data, error } = await this.db.from("meetup_messages").select("id, user_id, kind, body, created_at")
      .eq("meetup_id", id).gt("id", after).order("id", { ascending: true }).limit(300);
    if (error) throw { reason: "server", msg: error.message };
    return data || [];
  },
  // Новые сообщения сразу: подписка на вставки в чат этой встречи
  meetSubscribe(id, onMsg) {
    const ch = this.db.channel("meet-" + id)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "meetup_messages", filter: "meetup_id=eq." + id }, p => onMsg(p.new))
      .subscribe();
    return () => { try { this.db.removeChannel(ch); } catch (e) {} };
  }
});

window.Meet = {
  cache: {},        // sec → { list, at }
  mine: null,       // мои встречи { list, rel, block }
  cur: null,        // открытая карточка встречи
  LEVELS: ["any", "new", "mid", "pro"],
  QUICK: ["here", "late10", "late30", "where"],

  // ---------- Время по Корее ----------
  fmt(iso, opt) {
    return new Date(iso).toLocaleString(t("locale"), Object.assign({ timeZone: "Asia/Seoul" }, opt));
  },
  dayKey(iso) { return new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" }); },
  whenShort(iso) {
    const k = this.dayKey(iso), today = this.dayKey(new Date().toISOString()),
      tomorrow = this.dayKey(new Date(Date.now() + 864e5).toISOString());
    const time = this.fmt(iso, { hour: "2-digit", minute: "2-digit", hour12: false });
    if (k === today) return t("mToday") + " " + time;
    if (k === tomorrow) return t("mTomorrow") + " " + time;
    return this.fmt(iso, { month: "short", day: "numeric", weekday: "short" }) + " " + time;
  },
  rel(r) {
    if (!r) return "";
    const tot = (r.yes || 0) + (r.no || 0);
    return tot ? t("mRel", { y: r.yes || 0, n: tot }) : t("mRelNew");
  },
  errText(e) {
    const r = e && e.reason;
    if (r === "too_far") return t("mTooFar", { d: Geo.format(e.dist, lang) });
    if (r === "blocked" || r === "one_only") return t("mErr_" + r, { d: e.until ? this.fmt(e.until, { month: "short", day: "numeric" }) : "" });
    const k = "mErr_" + r;
    return t(k) !== k ? t(k) : t("errServer");
  },
  seen(id, v) {
    const k = "nubi_meet_seen_" + id;
    try { if (v !== undefined) localStorage.setItem(k, String(v)); return +localStorage.getItem(k) || 0; } catch (e) { return 0; }
  },
  rulesOk(v) {
    try { if (v) localStorage.setItem("nubi_meet_rules", "1"); return localStorage.getItem("nubi_meet_rules") === "1"; } catch (e) { return !!v; }
  },

  // ---------- Загрузка ----------
  async load(s, force) {
    if (!srv.ready || !Server.db) return;
    const c = this.cache[s];
    if (!force && c && Date.now() - c.at < 60000) return;
    try { this.cache[s] = { list: await Server.meetList(s), at: Date.now() }; } catch (e) { return; }
    if (this.mineDue()) await this.loadMine();
    if (!this.cur) { render(); if (typeof drawMarkers === "function" && (ui.tab === "map" || ui.tab === "pmap")) drawMarkers(); }
  },
  mineDue() { return !this.mine || Date.now() - this.mine.at > 60000; },
  async loadMine() {
    if (!srv.ready || !Server.db || !Server.isKakao()) return;
    try { this.mine = Object.assign(await Server.meetMine(), { at: Date.now() }); } catch (e) {}
  },

  // ---------- Карточка встречи в списке ----------
  item(m) {
    const p = m.lat != null ? { lat: m.lat, lng: m.lng } : null;
    const d = Geo.last && p ? Geo.distance(Geo.last, p) : null;
    const full = m.going >= m.max_people;
    const cancelled = m.status === "cancelled";
    return `<button class="item meet-item ${cancelled ? "off" : ""}" data-meet-open="${esc(m.id)}">
      <span class="meet-when"><b>${esc(this.fmt(m.starts_at, { hour: "2-digit", minute: "2-digit", hour12: false }))}</b><small>${esc(this.fmt(m.starts_at, { month: "numeric", day: "numeric" }))}</small></span>
      <div><h3>${esc(m.title)}${m.venue ? `<span class="book-tag venue">${t("mVenueTag")}</span>` : ""}${m.mine === "going" || m.is_host ? `<span class="book-tag">${t(m.is_host ? "mHostTag" : "mGoingTag")}</span>` : m.mine === "wait" ? `<span class="book-tag priv">${t("mWaitTag")}</span>` : ""}</h3>
        <div class="meta">${esc(m.place_name)}${d != null ? " · " + Geo.format(d, lang) : ""}</div>
        <div class="meta">${cancelled ? `<b class="warn">${t("mCancelled")}</b>` : `${Ico("users")} ${m.going}/${m.max_people}${m.wait ? " · " + t("mWaitN", { n: m.wait }) : ""}${full ? " · " + t("mFull") : ""}`}
          ${m.level !== "any" ? " · " + t("mLvl_" + m.level) : ""}${m.booking === "not_yet" ? ` · <span class="warn">${t("mNotBooked")}</span>` : ""}</div>
        ${m.pplWho || m.friends ? `<div class="meta mppl">${Ico("users")} ${esc(m.pplWho ? t("pplGoes", { n: m.pplWho }) : t("mFriendsGo", { n: m.friends }))}</div>` : ""}
        ${m.deal && !cancelled ? `<div class="meta mdeal">${Ico("gift")} ${esc(t("mDeal", { n: m.deal.min, d: m.deal.text }))}</div>` : ""}
      </div><span></span></button>`;
  },
  groupByDay(list) {
    const out = []; let last = null;
    for (const m of list) {
      const k = this.dayKey(m.starts_at);
      if (k !== last) { out.push(`<h4 class="meet-day">${esc(this.whenShort(m.starts_at).replace(/\s[\d:]+$/, ""))}</h4>`); last = k; }
      out.push(this.item(m));
    }
    return out.join("");
  },

  // ---------- Общий экран «Встречи рядом» (все разделы) ----------
  // Фильтры: раздел (все / легенды / спорт / рыбалка / кемпинг), где (рядом со мной / город / весь Кёнгидо), когда.
  NEAR_KM: 25,
  filt() {
    if (!ui.mf) ui.mf = { sec: sec === "walk" ? "all" : sec, when: "all" };
    if (!ui.marea) ui.marea = (profile && profile.home_area) || "all";
    return ui.mf;
  },
  dist(m) { return Geo.last && m.lat != null ? Geo.distance(Geo.last, { lat: m.lat, lng: m.lng }) : null; },
  // Подходит ли встреча под «когда»
  whenOk(m, w) {
    if (w === "all") return true;
    const d = new Date(m.starts_at), now = new Date();
    const k = x => x.toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" });
    if (w === "today") return k(d) === k(now);
    if (w === "week") return d - now < 7 * 864e5;
    if (w === "weekend") {
      const wd = new Date(d.toLocaleString("en-US", { timeZone: "Asia/Seoul" })).getDay();
      return (wd === 0 || wd === 6) && d - now < 8 * 864e5;
    }
    return true;
  },
  // Отбор по разделу / месту / дате. near — «рядом со мной»: в радиусе NEAR_KM, если знаем, где человек
  pick(list, f, area) {
    let l = list.filter(m => (f.sec === "all" || m.sec === f.sec) && this.whenOk(m, f.when));
    if (area === "all" && Geo.last) l = l.filter(m => { const d = this.dist(m); return d == null || d < this.NEAR_KM * 1000; });
    else if (area !== "all" && area !== "any") l = l.filter(m => m.region === area);
    return l;
  },
  listView() {
    const f = this.filt(), area = ui.marea;
    this.load("all");
    if (Server.isKakao()) People.load();
    const c = this.cache.all;
    const kakao = Server.isKakao();
    const myIds = new Set(((this.mine && this.mine.list) || []).map(x => x.id));
    const list = c ? this.pick(c.list.filter(m => !myIds.has(m.id)), f, area) : [];
    const mine = ((this.mine && this.mine.list) || []).filter(m => f.sec === "all" || m.sec === f.sec);
    const ppl = ((People.data && People.data.meetups) || []).filter(m => !myIds.has(m.id) && (f.sec === "all" || m.sec === f.sec));
    const blk = this.mine && this.mine.block;
    const secs = ["all", "walk", "sport", "fish", "camp"];
    const secLbl = s => s === "all" ? t("mfAll") : `${SEC_ICON[s]} ${esc(I18N[lang].secs[s][0])}`;
    const areaLbl = area === "any" ? t("mfAnyArea") : area === "all" ? (Geo.last ? t("mfNear", { n: this.NEAR_KM }) : t("cityNear")) : regionName(area);
    return topBar() + (sec === "walk" ? `<div class="top"><div class="brand">누비<small>${t("sub")}</small></div></div>` : secTop(sec)) + `<h2 class="sec-h">${t("mH")}</h2>
    <p class="meta">${t("mIntroAll")}</p>
    ${!srv.ready ? `<div class="msg">${t("offlineBanner")}</div>` : ""}
    ${srv.ready && !kakao ? `<div class="card soft"><p style="margin:0 0 8px">${t("mNeedKakao")}</p>
      <button class="kakao-btn" data-kakao-link>${KAKAO_SVG}${t("kakaoLink")}</button></div>` : ""}
    ${blk && blk.level >= 1 ? `<div class="msg ${blk.level >= 2 ? "err" : ""}">${t("mBlock" + Math.min(blk.level, 3), { d: blk.until ? this.fmt(blk.until, { month: "short", day: "numeric" }) : "" })}</div>` : ""}
    <div class="filters">${secs.map(s => `<button class="chip" data-mf-sec="${s}" aria-pressed="${f.sec === s}">${secLbl(s)}</button>`).join("")}</div>
    <div class="filters">
      <button class="chip city-btn on" data-city-open="sport" data-field="marea">${Ico("pin")} ${esc(areaLbl)} <span aria-hidden="true">▾</span></button>
      ${area !== "any" ? `<button class="chip" data-mf-any>${t("mfAnyArea")}</button>` : ""}
      ${!Geo.last && area === "all" ? `<button class="chip" data-near>${Ico("target")} ${t("mfLocate")}</button>` : ""}
    </div>
    <div class="filters">${["all", "today", "weekend", "week"].map(w => `<button class="chip" data-mf-when="${w}" aria-pressed="${f.when === w}">${t("mfW_" + w)}</button>`).join("")}</div>
    ${mine.length ? `<h3 class="sub-h">${t("mMine")}</h3><div class="list">${mine.map(m => this.item(Object.assign({ going: "·", max_people: "·", level: "any", booking: "none", wait: 0 }, (c && c.list.find(x => x.id === m.id)) || m))).join("")}</div>` : ""}
    ${ppl.length ? `<h3 class="sub-h">${Ico("users")} ${t("pplMeetH")}</h3><div class="list">${ppl.map(m => this.item(Object.assign({ going: "·", max_people: "·", level: "any", booking: "none", wait: 0 }, (c && c.list.find(x => x.id === m.id)) || m, { pplWho: m.who }))).join("")}</div>` : ""}
    <h3 class="sub-h">${t("mUpcoming")}</h3>
    ${!c ? `<p class="meta">${t("loading")}</p>` : list.length ? `<div class="list">${this.groupByDay(list)}</div>`
      : `<div class="empty-feed"><span>${Ico("users")}</span><p class="meta">${t(area === "any" ? "mEmpty" : "mEmptyHere")}</p>
         ${area !== "any" ? `<button class="btn ghost" data-mf-any>${t("mfAnyArea")}</button>` : ""}</div>`}
    <div class="card soft"><h3>${t("mHowH")}</h3><p class="meta" style="margin:0">${t("mHowAll")}</p>
      <button class="btn ghost" data-tab="${sec === "walk" ? "walk" : "plist"}">${t("mToPlaces")}</button></div>
    <p class="note">${t("mRulesShort")} <button class="link" data-meet-rules>${t("mRulesBtn")}</button></p>`;
  },

  // ---------- Блок «Встречи рядом» на главной раздела ----------
  nearBlock(s) {
    if (!srv.ready) return "";
    this.filt();
    this.load("all");
    const c = this.cache.all; if (!c) return "";
    const myIds = new Set(((this.mine && this.mine.list) || []).map(x => x.id));
    const area = s === "walk" ? (ui.region && ui.region !== "all" && ui.region !== "wish" ? ui.region : "all") : (ui.area && ui.area !== "all" ? ui.area : "all");
    let l = this.pick(c.list.filter(m => !myIds.has(m.id) && m.status === "open" && new Date(m.starts_at) > Date.now()), { sec: s, when: "all" }, area);
    if (!l.length) return `<div class="card soft meet-near"><h3>${Ico("users")} ${t("mNearH")}</h3><p class="meta" style="margin:0">${t("mNearNone")}</p>
      <button class="link" data-tab="talk">${t("mNearAll")} ›</button></div>`;
    return `<div class="meet-near"><div class="meet-near-h"><h3 class="sub-h">${Ico("users")} ${t("mNearH")}</h3>
      <button class="link" data-mf-go="${s}">${t("mNearAll")} ›</button></div>
      <div class="list">${l.slice(0, 3).map(m => this.item(m)).join("")}</div></div>`;
  },

  // ---------- Значки встреч на карте ----------
  markers(s) {
    if (!srv.ready || typeof L === "undefined") return [];
    this.load("all");
    const c = this.cache.all; if (!c) return [];
    return c.list.filter(m => m.sec === s && m.lat != null && m.status === "open" && new Date(m.starts_at).getTime() + m.dur_min * 6e4 > Date.now())
      .map(m => {
        const day = this.fmt(m.starts_at, { month: "numeric", day: "numeric" });
        const icon = L.divIcon({ className: "", html: `<div class="mpin"><span>${Ico("users")}</span><b>${esc(day)}</b></div>`, iconSize: [54, 30], iconAnchor: [27, 30], popupAnchor: [0, -28] });
        return ["meet-" + m.id, L.marker([m.lat, m.lng], { icon, zIndexOffset: 500 })
          .bindPopup(`<b>${esc(m.title)}</b><br>${esc(this.whenShort(m.starts_at))}<br>${esc(m.place_name)} · ${Ico("users")} ${m.going}/${m.max_people}<br><button class="popbtn" data-meet-open="${esc(m.id)}">→</button>`)];
      });
  },

  // ---------- Блок на странице места ----------
  placeRef(s, id) {
    if (s === "walk") {
      const l = byId(id); if (!l) return null; const p = pos(l);
      return { sec: "walk", id, name: l.name.ko || tr(l.name), lat: p ? p.lat : null, lng: p ? p.lng : null, region: l.region, kinds: null, book: false };
    }
    const p = placeById(id); if (!p) return null;
    return { sec: s, id, name: p.name, lat: p.lat, lng: p.lng, region: Data.areaOf(p.id) || null, kinds: p.kinds || null, book: !!p.book };
  },
  placeBlock(s, id) {
    if (!srv.ready) return "";
    this.load(s);
    const c = this.cache[s];
    const list = c ? c.list.filter(m => m.place_id === id) : [];
    return `<div class="card soft meet-block"><h3>${Ico("users")} ${t("mGoTogether")}</h3>
      <p class="meta">${t("mPlaceHint_" + s)}</p>
      ${(() => { const i = s !== "walk" && Owner.get(id); return i && i.owner_id && i.group_deal && i.group_min
        ? `<div class="mdeal-card">${Ico("gift")}<span>${esc(t("mDeal", { n: i.group_min, d: i.group_deal }))}</span></div>` : ""; })()}
      ${list.length ? `<div class="list">${list.map(m => this.item(m)).join("")}</div>` : c ? `<p class="meta">${t("mNoneHere")}</p>` : ""}
      <button class="btn ghost" data-meet-new="${esc(s)}:${esc(id)}">${Ico("plus")} ${t("mCreateHere")}</button></div>`;
  },

  // ---------- Баннер «у вас встреча» на главных списках ----------
  banner() {
    const l = (this.mine && this.mine.list) || [];
    const soon = l.filter(m => m.status === "open" && new Date(m.starts_at) - Date.now() < 864e5
      && new Date(m.starts_at).getTime() + m.dur_min * 6e4 > Date.now());
    const unread = l.filter(m => m.last_msg && m.last_msg > this.seen(m.id));
    const show = soon.concat(unread.filter(m => !soon.includes(m))).slice(0, 2);
    if (!show.length) return "";
    return show.map(m => {
      const n = m.last_msg && m.last_msg > this.seen(m.id);
      return `<button class="meet-banner" data-meet-open="${esc(m.id)}">${Ico("users")}<span><b>${esc(m.title)}</b> · ${esc(this.whenShort(m.starts_at))}<br>
        <small>${esc(m.place_name)}${n ? " · " + t("mNewMsgs") : ""}</small></span><em>›</em></button>`;
    }).join("");
  },

  // ---------- Клики ----------
  handles(d, b) {
    return !!(d.meetOpen || d.meetNew || d.mfSec || d.mfWhen || d.mfGo || (b && (b.hasAttribute("data-meet-rules") || b.hasAttribute("data-mf-any"))));
  },
  click(b) {
    const d = b.dataset;
    if (d.mfSec) { this.filt().sec = d.mfSec; return render(); }
    if (d.mfWhen) { this.filt().when = d.mfWhen; return render(); }
    if (b.hasAttribute("data-mf-any")) { ui.marea = "any"; return render(); }
    if (d.mfGo) { this.filt().sec = d.mfGo; return go("talk"); }
    if (d.meetOpen) return this.open(d.meetOpen);
    if (d.meetNew) {
      const [s, id] = d.meetNew.split(":");
      if (!Server.isKakao()) return toast(t("mNeedKakao"), true);
      const ref = this.placeRef(s, id); if (ref) this.create(ref);
      return;
    }
    if (b.hasAttribute("data-meet-rules")) return this.rulesSheet();
  },

  // Общий каркас полноэкранного окна
  screen(cls) {
    const box = document.createElement("div");
    box.className = "mscreen " + (cls || "");
    document.body.appendChild(box);
    document.body.classList.add("noscroll");
    box.close = () => { box.remove(); if (!document.querySelector(".mscreen")) document.body.classList.remove("noscroll"); };
    return box;
  },

  rulesSheet() {
    const box = this.screen("rules");
    box.innerHTML = `<div class="mtop"><button class="mx" data-mx aria-label="←">${Ico("back")}</button><b>${t("mRulesH")}</b><span></span></div>
      <div class="mbody"><ol class="mrules">${t("mRulesList").split("|").map(x => `<li>${x}</li>`).join("")}</ol></div>`;
    box.onclick = e => { if (e.target.closest("[data-mx]")) box.close(); };
  },

  // ---------- Создание встречи ----------
  create(ref) {
    const box = this.screen("create");
    const tmr = new Date(Date.now() + 864e5).toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" });
    const kinds = ref.kinds ? KIND_ORDER.filter(k => ref.kinds[k]) : [];
    const st = { act: kinds[0] || "", level: "any", booking: ref.book ? "not_yet" : "none" };
    const defTitle = () => ref.sec === "sport" ? (st.act ? kindName(st.act) + " · " : "") + t("mDefSport")
      : t("mDef_" + ref.sec, { p: ref.name });
    const draw = () => {
      box.innerHTML = `<div class="mtop"><button class="mx" data-mx aria-label="←">${Ico("back")}</button><b>${t("mCreateH")}</b><span></span></div>
      <div class="mbody">
        <p class="mplace">${Ico("pin")} ${esc(ref.name)}</p>
        ${kinds.length > 1 ? `<label>${t("mActivity")}</label><div class="filters">${kinds.map(k =>
          `<button class="chip" data-ma="${k}" aria-pressed="${st.act === k}">${KIND_ICON[k]} ${esc(kindName(k))}</button>`).join("")}</div>` : ""}
        <label>${t("mTitle")}<input id="m-title" maxlength="60" value="${esc(defTitle())}"></label>
        <div class="mrow"><label>${t("mDate")}<input id="m-date" type="date" value="${tmr}"></label>
          <label>${t("mTime")}<input id="m-time" type="time" value="10:00" step="600"></label></div>
        <label>${t("mDur")}<select id="m-dur">${[60, 90, 120, 180, 240, 360].map(n => `<option value="${n}" ${n === 120 ? "selected" : ""}>${t("mDurV", { h: n / 60 })}</option>`).join("")}</select></label>
        <div class="mrow"><label>${t("mMin")}<input id="m-min" type="number" min="2" max="30" value="2" inputmode="numeric"></label>
          <label>${t("mMax")}<input id="m-max" type="number" min="2" max="30" value="${ref.sec === "sport" ? 10 : 8}" inputmode="numeric"></label></div>
        ${ref.sec === "sport" ? `<label>${t("mLevel")}</label><div class="filters">${this.LEVELS.map(k =>
          `<button class="chip" data-ml="${k}" aria-pressed="${st.level === k}">${t("mLvl_" + k)}</button>`).join("")}</div>` : ""}
        ${ref.book ? `<label>${t("mBooking")}</label><div class="filters">
          <button class="chip" data-mb="booked" aria-pressed="${st.booking === "booked"}">${Ico("check")} ${t("mBooked")}</button>
          <button class="chip" data-mb="not_yet" aria-pressed="${st.booking === "not_yet"}">${Ico("clock")} ${t("mNotBooked")}</button></div>
          ${st.booking === "not_yet" ? `<p class="note warn">${t("mBookWarn")}</p>` : ""}` : ""}
        <label>${t("mCost")}<input id="m-cost" maxlength="60" placeholder="${esc(t("mCostPh"))}"></label>
        <label>${t("mPoint")}<input id="m-point" maxlength="120" placeholder="${esc(t("mPointPh"))}"></label>
        <label>${t("mNote")}<textarea id="m-note" maxlength="300" rows="3" placeholder="${esc(t("mNotePh"))}"></textarea></label>
        <label>${t("mOpenchat")}<input id="m-oc" maxlength="200" inputmode="url" placeholder="https://open.kakao.com/o/…"></label>
        <label class="mcheck"><input type="checkbox" id="m-rules" ${this.rulesOk() ? "checked" : ""}> <span>${t("mAgree")} <button class="link" data-meet-rules>${t("mRulesBtn")}</button></span></label>
      </div>
      <div class="mfoot"><button class="btn" data-mgo>${t("mPublish")}</button></div>`;
    };
    // значения полей не теряем при перерисовке
    const keep = () => Object.fromEntries([...box.querySelectorAll("input, select, textarea")].map(el => [el.id, el.type === "checkbox" ? el.checked : el.value]));
    const restore = v => { for (const [id, x] of Object.entries(v)) { const el = box.querySelector("#" + id); if (!el) continue; if (el.type === "checkbox") el.checked = x; else el.value = x; } };
    draw();
    box.onclick = async e => {
      const b = e.target.closest("button"); if (!b) return;
      const d = b.dataset;
      if (d.mx !== undefined) return box.close();
      if (b.hasAttribute("data-meet-rules")) return this.rulesSheet();
      if (d.ma || d.ml || d.mb) {
        const v = keep(); const oldDef = defTitle();
        if (d.ma) st.act = d.ma; if (d.ml) st.level = d.ml; if (d.mb) st.booking = d.mb;
        if (v["m-title"] === oldDef) v["m-title"] = defTitle();      // название ещё не меняли руками — подставляем новое
        draw(); restore(v); return;
      }
      if (d.mgo === undefined) return;
      const v = keep();
      if (!v["m-rules"]) return toast(t("mErr_need_rules"), true);
      if (!v["m-date"] || !v["m-time"]) return toast(t("mErr_bad_time"), true);
      const startsAt = `${v["m-date"]}T${v["m-time"]}:00+09:00`;
      b.disabled = true; b.textContent = t("sending");
      try {
        const r = await Server.meetRpc("create_meetup", { p: {
          adult: true, sec: ref.sec, place_id: ref.id, place_name: ref.name, region: ref.region, lat: ref.lat, lng: ref.lng,
          activity: st.act || null, title: v["m-title"].trim(), note: v["m-note"], starts_at: startsAt,
          dur_min: +v["m-dur"], min_people: +v["m-min"], max_people: +v["m-max"], level: st.level, cost: v["m-cost"],
          booking: st.booking, meet_point: v["m-point"], openchat: v["m-oc"] } });
        if (!r || !r.ok) throw r || {};
        this.rulesOk(true);
        delete this.cache[ref.sec]; this.mine = null;
        box.close(); toast(t("mCreated"), true);
        this.open(r.id);
      } catch (err) {
        b.disabled = false; b.textContent = t("mPublish");
        toast(err && err.reason === "care" ? t("careText") : this.errText(err), true);
      }
    };
  },

  // ---------- Карточка встречи с чатом ----------
  async open(id) {
    if (this.cur) this.closeCur();
    const box = this.screen("meet");
    const cur = this.cur = { id, box, m: null, msgs: [], nicks: {}, unsub: null, timer: null, editing: false, cancelling: false };
    box.innerHTML = `<div class="mtop"><button class="mx" data-mx aria-label="←">${Ico("back")}</button><b>${t("mH")}</b><span></span></div><div class="mbody"><p class="meta">${t("loading")}</p></div>`;
    box.onclick = e => this.onClick(e);
    await this.refresh(true);
    if (this.cur !== cur || !cur.m) return;
    if (cur.m.mine === "going" || cur.m.mine === "wait" || cur.m.is_host) {
      cur.unsub = Server.meetSubscribe(id, msg => this.addMsgs([msg]));
    }
    // запасной путь, если realtime не дошёл: раз в 15 с подтягиваем новые сообщения и состав
    cur.timer = setInterval(() => { if (document.visibilityState === "visible") this.refresh(false); }, 15000);
  },
  closeCur() {
    const c = this.cur; if (!c) return;
    if (c.unsub) c.unsub(); clearInterval(c.timer);
    c.box.close(); this.cur = null;
    this.mine = null; this.loadMine().then(() => render());
  },
  async refresh(full) {
    const c = this.cur; if (!c) return;
    try {
      const m = await Server.meetDetail(c.id);
      if (this.cur !== c) return;
      if (!m) { c.box.querySelector(".mbody").innerHTML = `<p class="meta">${t("mGone")}</p>`; return; }
      c.m = m;
      for (const x of m.members || []) c.nicks[x.uid] = x.nick;
      const member = m.mine === "going" || m.mine === "wait" || m.is_host;
      if (member) {
        const after = c.msgs.length ? c.msgs[c.msgs.length - 1].id : 0;
        const fresh = await Server.meetMessages(c.id, after);
        if (this.cur !== c) return;
        c.msgs = c.msgs.concat(fresh.filter(x => !c.msgs.some(y => y.id === x.id)));
      }
      if (full || !c.box.querySelector("#mc-text") || document.activeElement !== c.box.querySelector("#mc-text")) this.draw();
      else this.drawChat();
    } catch (e) {
      if (full) c.box.querySelector(".mbody").innerHTML = `<p class="meta">${t("errServer")}</p>`;
    }
  },
  addMsgs(list) {
    const c = this.cur; if (!c) return;
    let added = false;
    for (const x of list) if (!c.msgs.some(y => y.id === x.id)) { c.msgs.push(x); added = true; }
    if (!added) return;
    c.msgs.sort((a, b) => a.id - b.id);
    // новый участник в системном сообщении — подтянем его ник
    if (list.some(x => x.kind === "system" && !c.nicks[x.user_id])) this.refresh(false); else this.drawChat();
  },

  // Можно ли сейчас отмечаться «Я на месте»
  inWindow(m) {
    const s = new Date(m.starts_at).getTime();
    return Date.now() > s - 3600e3 && Date.now() < s + (m.dur_min + 60) * 6e4;
  },
  canMark(m) { const s = new Date(m.starts_at).getTime(); return m.is_host && Date.now() > s && Date.now() < s + 48 * 3600e3; },

  draw() {
    const c = this.cur, m = c.m; if (!m) return;
    const member = m.mine === "going" || m.mine === "wait" || m.is_host;
    const future = new Date(m.starts_at) > Date.now();
    const open = m.status === "open";
    const going = (m.members || []).filter(x => x.status === "going");
    const waiting = (m.members || []).filter(x => x.status === "wait");
    const full = going.length >= m.max_people;
    const pv = m.private || {};
    const kakao = Server.isKakao();
    let act = "";
    if (!open) act = `<div class="msg err">${t("mCancelledBy")}${m.cancel_reason ? ": " + esc(m.cancel_reason) : ""}</div>`;
    else if (!kakao) act = `<p class="meta">${t("mNeedKakao")}</p><button class="kakao-btn" data-kakao-link>${KAKAO_SVG}${t("kakaoLink")}</button>`;
    else if (!member && future) act = `
      ${this.rulesOk() ? "" : `<label class="mcheck"><input type="checkbox" id="mj-rules"> <span>${t("mAgree")} <button class="link" data-meet-rules>${t("mRulesBtn")}</button></span></label>`}
      <button class="btn" data-mjoin>${full ? t("mJoinWait") : t("mJoin")}</button>`;
    else if (member && !m.is_host && future) act = `${m.mine === "wait" ? `<div class="msg">${t("mYouWait")}</div>` : `<div class="msg ok">${t("mYouGoing")}</div>`}
      <button class="btn ghost" data-mleave>${t("mLeave")}</button>`;
    if (open && m.mine === "going" && this.inWindow(m)) act += m.my_checkin
      ? `<div class="msg ok">${Ico("check")} ${t("mCheckedIn")}</div>`
      : `<button class="btn" data-mcheckin>${Ico("pin")} ${t("mCheckin")}</button>`;
    if (open && m.is_host) act += c.cancelling
      ? `<label>${t("mCancelWhy")}<input id="mc-why" maxlength="200"></label>
         <div class="mrow"><button class="btn no" data-mcancel-go>${t("mCancelGo")}</button><button class="btn ghost" data-mcancel-no>${t("cancel")}</button></div>`
      : `<div class="mrow">${future ? `<button class="btn ghost" data-medit>${Ico("edit")} ${t("mEdit")}</button><button class="btn ghost" data-mcancel>${t("mCancel")}</button>` : ""}</div>`;

    const edit = c.editing ? `<div class="card soft">
        ${m.booking !== "none" ? `<div class="filters">
          <button class="chip" data-meb="booked" aria-pressed="${(c.eb || m.booking) === "booked"}">${Ico("check")} ${t("mBooked")}</button>
          <button class="chip" data-meb="not_yet" aria-pressed="${(c.eb || m.booking) === "not_yet"}">${Ico("clock")} ${t("mNotBooked")}</button></div>` : ""}
        <label>${t("mPoint")}<input id="me-point" maxlength="120" value="${esc(pv.meet_point || "")}"></label>
        <label>${t("mNote")}<textarea id="me-note" maxlength="300" rows="3">${esc(m.note || "")}</textarea></label>
        <label>${t("mOpenchat")}<input id="me-oc" maxlength="200" value="${esc(pv.openchat || "")}"></label>
        <div class="mrow"><button class="btn" data-msave>${t("save")}</button><button class="btn ghost" data-medit-no>${t("cancel")}</button></div></div>` : "";

    const memberRow = x => `<li>${Ava.html(x.avatar, x.nick)}${x.host ? Ico("crown", "gold") + " " : ""}${x.me ? `<b>${esc(x.nick || "?")}</b> <small>(${t("mMe")})</small>` : `<button class="link mperson" data-person="${esc(x.uid)}"><b>${esc(x.nick || "?")}</b></button>`}${x.friend ? ` <span class="book-tag">${t("pplTag")}</span>` : ""}
        <small class="meta"> · ${esc(this.rel(x.rel))}</small>${x.checkin ? ` <span class="okmark" title="${esc(t("mCheckedIn"))}">${Ico("check")}</span>` : ""}
        ${this.canMark(m) && !x.host && x.status === "going" ? `<span class="matt">
          ${["yes", "no_show", "excused"].map(a => `<button class="chip ${x.att === a ? "on" : ""}" data-matt="${x.uid}:${a}" ${x.checkin && a !== "yes" ? "disabled" : ""}>${t("mAtt_" + a)}</button>`).join("")}</span>` : ""}</li>`;

    // картинка места в том же стиле, что и всё приложение
    const pl = m.sec !== "walk" ? placeById(m.place_id) : null;
    const hero = m.sec === "walk" ? `img/legends/${m.place_id}.webp` : pl ? placeArt(pl, m.sec) + ".webp"
      : m.sec === "sport" ? "img/ui/k-etc.webp" : m.sec === "fish" ? "img/ui/f-r.webp" : "img/ui/camp.webp";
    c.box.querySelector(".mbody").innerHTML = `
      <img class="mhero" src="${esc(hero)}" alt="" data-fb>
      <h2 class="mtitle">${esc(m.title)}${m.venue ? ` <span class="book-tag venue">${t("mVenueTag")}</span>` : ""}</h2>
      ${m.deal ? `<div class="mdeal-card">${Ico("gift")}<span>${esc(t("mDeal", { n: m.deal.min, d: m.deal.text }))}<small class="meta">${t("mDealNote")}</small></span></div>` : ""}
      <div class="minfo">
        <div>${Ico("calendar")} <b>${esc(this.fmt(m.starts_at, { month: "long", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }))}</b> · ${t("mDurV", { h: m.dur_min / 60 })}</div>
        <div>${Ico("pin")} ${esc(m.place_name)}${m.lat != null ? ` · <a href="https://map.kakao.com/link/map/${encodeURIComponent(m.place_name)},${m.lat},${m.lng}" target="_blank" rel="noopener">${t("kakao")}</a>` : ""}</div>
        <div>${Ico("users")} ${t("mPeople", { g: going.length, max: m.max_people, min: m.min_people })}${waiting.length ? " · " + t("mWaitN", { n: waiting.length }) : ""}</div>
        ${m.level !== "any" ? `<div>${Ico("target")} ${t("mLvl_" + m.level)}</div>` : ""}
        ${m.cost ? `<div>${Ico("wallet")} ${esc(m.cost)}</div>` : ""}
        ${m.booking === "booked" ? `<div>${Ico("check")} ${t("mBooked")}</div>` : m.booking === "not_yet" ? `<div class="warn">${Ico("alert")} ${t("mNotBookedLong")}</div>` : ""}
        <div>${Ico("crown", "gold")} ${m.host_uid && !m.is_host ? `<button class="link mperson" data-person="${esc(m.host_uid)}">${esc(m.host_nick || "?")}</button>` : esc(m.host_nick || "?")} · <small>${esc(this.rel(m.host_rel))}</small></div>
      </div>
      ${m.note ? `<p class="mnote">${esc(m.note)}</p>` : ""}
      ${member && (pv.meet_point || pv.openchat) ? `<div class="card soft mpriv">
        ${pv.meet_point ? `<div>${Ico("flag")} <b>${t("mPoint")}:</b> ${esc(pv.meet_point)}</div>` : ""}
        ${pv.openchat ? `<a class="btn ghost" href="${esc(pv.openchat)}" target="_blank" rel="noopener">${Ico("chat")} ${t("mOpenchatGo")}</a>` : ""}</div>`
        : !member && open ? `<p class="note">${t("mPrivHint")}</p>` : ""}
      <div class="mact">${act}</div>
      ${member ? Push.nudge("pushNudgeMeet") : ""}
      ${edit}
      <h3 class="sub-h">${t("mMembers")} (${going.length})</h3>
      <ul class="mmembers">${going.map(memberRow).join("")}</ul>
      ${waiting.length ? `<h4 class="meta">${t("mWaitList")}</h4><ul class="mmembers">${waiting.map(memberRow).join("")}</ul>` : ""}
      ${this.canMark(m) ? `<p class="note">${t("mMarkHint")}</p>` : ""}
      ${member ? `<h3 class="sub-h">${t("mChat")}</h3><div class="mchat" id="mchat"></div>` : `<p class="note">${Ico("lock")} ${t("mChatClosed")}</p>`}
      ${open && this.inWindow(m) && member ? `<div class="msos">${t("mSos")} <a href="tel:112">${Ico("phone")} 112</a> <a href="tel:119">${Ico("phone")} 119</a></div>` : ""}
      <div class="mfootlinks"><button class="link" data-mshare>${Ico("share")} ${t("mShare")}</button>
        ${!m.is_host ? (c.reported ? `<span class="note">${t("reportOk")}</span>` : `<button class="link report" data-mreport>${Ico("flag")} ${t("mReport")}</button>`) : ""}</div>`;
    // нижняя строка ввода — только участникам
    let foot = c.box.querySelector(".mfoot");
    if (member && new Date(m.starts_at).getTime() + 7 * 864e5 > Date.now() && !m.hidden) {
      if (!foot) {
        foot = document.createElement("div"); foot.className = "mfoot mcompose";
        foot.innerHTML = `<div class="mquick">${this.QUICK.map(q => `<button class="chip" data-mq="${q}">${t("mQ_" + q)}</button>`).join("")}</div>
          <div class="msend"><input id="mc-text" maxlength="300" placeholder="${esc(t("mMsgPh"))}" enterkeyhint="send"><button class="btn" data-msend aria-label="${esc(t("send"))}">${Ico("send")}</button></div>`;
        c.box.appendChild(foot);
        foot.querySelector("#mc-text").addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); this.send(); } });
      }
    } else if (foot) foot.remove();
    this.drawChat();
  },

  msgHtml(x) {
    const c = this.cur, me = Server.user && x.user_id === Server.user.id;
    const nick = esc(c.nicks[x.user_id] || "?");
    const time = esc(this.fmt(x.created_at, { hour: "2-digit", minute: "2-digit", hour12: false }));
    if (x.kind === "system") return `<div class="msys">${t("mSys_" + x.body, { n: nick })} · ${time}</div>`;
    const body = x.kind === "quick" ? `<b>${t("mQ_" + x.body)}</b>` : esc(x.body).replace(/(https:\/\/open\.kakao\.com\/o\/[A-Za-z0-9]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
    return `<div class="mmsg ${me ? "me" : ""}">${me ? "" : `<small>${nick}</small>`}<p>${body}</p>
      <small class="mt">${time}${!me && x.kind === "text" ? ` <button class="link" data-mrmsg="${x.id}" aria-label="${esc(t("mReport"))}">${Ico("flag")}</button>` : ""}</small></div>`;
  },
  drawChat() {
    const c = this.cur; if (!c) return;
    const el = c.box.querySelector("#mchat"); if (!el) return;
    const atBottom = c.box.querySelector(".mbody").scrollHeight - c.box.querySelector(".mbody").scrollTop - c.box.querySelector(".mbody").clientHeight < 120;
    el.innerHTML = c.msgs.length ? c.msgs.map(x => this.msgHtml(x)).join("") : `<p class="meta">${t("mChatEmpty")}</p>`;
    const last = c.msgs.filter(x => !Server.user || x.user_id !== Server.user.id).pop();
    if (last) this.seen(c.id, last.id);
    if (atBottom || !c.drawnOnce) { const b = c.box.querySelector(".mbody"); b.scrollTop = b.scrollHeight; }
    c.drawnOnce = true;
  },

  async send(kind = "text", body) {
    const c = this.cur; if (!c) return;
    const inp = c.box.querySelector("#mc-text");
    if (kind === "text") { body = (inp.value || "").trim(); if (!body) return; }
    try {
      const r = await Server.meetRpc("send_meetup_message", { p_meetup: c.id, p_body: body, p_kind: kind });
      if (!r || !r.ok) throw r || {};
      if (kind === "text") inp.value = "";
      this.addMsgs([{ id: r.id, user_id: Server.user.id, kind, body, created_at: new Date().toISOString() }]);
    } catch (err) {
      if (err && err.reason === "care") this.careCard();
      else toast(this.errText(err), true);
    }
  },
  careCard() {
    const box = this.screen("care");
    box.innerHTML = `<div class="mtop"><button class="mx" data-mx aria-label="←">${Ico("back")}</button><b>${t("careH")}</b><span></span></div>
      <div class="mbody"><div class="wish-care"><p>${t("careText")}</p>
        <div class="row"><a class="btn" href="tel:109">${Ico("phone")} 109</a><a class="btn ghost" href="tel:1577-0199">${Ico("phone")} 1577-0199</a></div>
        <p class="note">${t("careNote")}</p></div></div>`;
    box.onclick = e => { if (e.target.closest("[data-mx]")) box.close(); };
  },

  async onClick(e) {
    const b = e.target.closest("button"); if (!b) return;
    const d = b.dataset, c = this.cur; if (!c) return;
    const run = async (fn, okMsg) => {
      b.disabled = true;
      try { const r = await fn(); if (r && r.ok === false) throw r; if (okMsg) toast(okMsg, true); delete this.cache[c.m.sec]; delete this.cache.all; await this.refresh(true); return r; }
      catch (err) { b.disabled = false; if (err && err.reason === "care") this.careCard(); else toast(this.errText(err), true); }
    };
    if (d.mx !== undefined) return this.closeCur();
    if (d.person) return People.card(d.person);
    if (b.hasAttribute("data-meet-rules")) return this.rulesSheet();
    if (d.mjoin !== undefined) {
      const chk = c.box.querySelector("#mj-rules");
      if (chk && !chk.checked) return toast(t("mErr_need_rules"), true);
      const r = await run(() => Server.meetRpc("join_meetup", { p_meetup: c.id, p_adult: true }));
      if (r && r.ok) {
        this.rulesOk(true);
        toast(t(r.status === "wait" ? "mJoinedWait" : "mJoined") + (r.warn ? " " + t("mWarnNoShow") : ""), true);
        if (!c.unsub) c.unsub = Server.meetSubscribe(c.id, msg => this.addMsgs([msg]));
      }
      return;
    }
    if (d.mleave !== undefined) {
      const late = new Date(c.m.starts_at) - Date.now() < 864e5;
      if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = t(late ? "mLeaveSureLate" : "mLeaveSure"); return; }
      return run(() => Server.meetRpc("leave_meetup", { p_meetup: c.id }), t("mLeft"));
    }
    if (d.mcheckin !== undefined) {
      b.disabled = true; b.textContent = t("locating");
      let here;
      try { here = await Geo.locate(); }
      catch (err) { b.disabled = false; b.innerHTML = Ico("pin") + " " + t("mCheckin"); return toast(t(err === "denied" ? "gpsDenied" : "gpsErr"), true); }
      const r = await run(() => Server.meetRpc("checkin_meetup", { p_meetup: c.id, p_lat: here.lat, p_lng: here.lng, p_acc: here.acc }), t("mCheckedInOk"));
      if (r && r.ok) Coupon.afterMeet(c.m.place_id);   // купон хозяина «за встречу у нас»
      return r;
    }
    if (d.mcancel !== undefined) { c.cancelling = true; return this.draw(); }
    if (d.mcancelNo !== undefined) { c.cancelling = false; return this.draw(); }
    if (d.mcancelGo !== undefined) {
      const why = (c.box.querySelector("#mc-why") || {}).value || "";
      c.cancelling = false;
      return run(() => Server.meetRpc("cancel_meetup", { p_meetup: c.id, p_reason: why }), t("mCancelledOk"));
    }
    if (d.medit !== undefined) { c.editing = true; c.eb = null; return this.draw(); }
    if (d.meditNo !== undefined) { c.editing = false; return this.draw(); }
    if (d.meb) {
      const keepV = ["me-point", "me-note", "me-oc"].map(id => (c.box.querySelector("#" + id) || {}).value);
      c.eb = d.meb; this.draw();
      ["me-point", "me-note", "me-oc"].forEach((id, i) => { const el = c.box.querySelector("#" + id); if (el) el.value = keepV[i]; });
      return;
    }
    if (d.msave !== undefined) {
      const v = id => (c.box.querySelector("#" + id) || {}).value || "";
      const p = { meet_point: v("me-point"), note: v("me-note"), openchat: v("me-oc"), booking: c.eb || c.m.booking };
      c.editing = false;
      return run(() => Server.meetRpc("update_meetup", { p_meetup: c.id, p }), t("saved"));
    }
    if (d.matt) {
      const [uid, att] = d.matt.split(":");
      return run(() => Server.meetRpc("mark_meetup_att", { p_meetup: c.id, p_user: uid, p_att: att }));
    }
    if (d.mq) {
      // «Я на месте» в окне встречи — заодно засчитываем явку по GPS
      const m = c.m;
      if (d.mq === "here" && m.status === "open" && m.mine === "going" && !m.my_checkin && this.inWindow(m) && m.lat != null) {
        try {
          const here = await Geo.locate();
          const r = await Server.meetRpc("checkin_meetup", { p_meetup: c.id, p_lat: here.lat, p_lng: here.lng, p_acc: here.acc });
          if (r && r.ok) { toast(t("mCheckedInOk"), true); await this.refresh(true); Coupon.afterMeet(m.place_id); return; }   // сервер сам пишет в чат «на месте»
          if (r) toast(this.errText(r), true);
        } catch (err) {}
      }
      return this.send("quick", d.mq);
    }
    if (d.msend !== undefined) return this.send();
    if (d.mreport !== undefined) {
      if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = t("mReportSure"); return; }
      b.disabled = true;
      try { await Server.report("meetup", c.id); c.reported = true; toast(t("reportOk"), true); this.draw(); }
      catch (err) { b.disabled = false; toast(t("errServer")); }
      return;
    }
    if (d.mrmsg) {
      if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = t("mReportSure"); return; }
      b.disabled = true;
      try { await Server.report("mmsg", d.mrmsg); toast(t("reportOk"), true); }
      catch (err) { b.disabled = false; toast(t("errServer")); }
      return;
    }
    if (d.mshare !== undefined) {
      const url = location.origin + location.pathname + "?m=" + c.id;
      const text = t("mShareText", { t: c.m.title, w: this.whenShort(c.m.starts_at), p: c.m.place_name });
      try {
        if (navigator.share) await navigator.share({ title: "누비", text, url });
        else { await navigator.clipboard.writeText(text + "\n" + url); toast(t("shareLinkCopied"), true); }
      } catch (err) {}
    }
  }
};
