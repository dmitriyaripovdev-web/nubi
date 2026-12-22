// ============================================================
// 밖콕 — разделы «Спорт», «Рыбалка», «Кемпинг» (на открытых данных)
// У каждого раздела своя нижняя панель: Места · Карта · Общение · Профиль · Нуби
// Данные мест — в data/<район>/places.js (загружает js/datastore.js)
// ============================================================

// Какие разделы есть и какие из них уже открываются
const SECTIONS = ["walk", "sport", "fish", "camp", "cult"];
const SEC_LIVE = { walk: true, sport: true, fish: true, camp: true, cult: false };
const SEC_ICON = { walk: "📜", sport: "⚽", fish: "🎣", camp: "⛺", cult: "🏆" };

// Порядок видов спорта в фильтре и картинка для каждого
const KIND_ORDER = ["soccer", "futsal", "tennis", "basket", "badm", "base", "pool", "pingpong", "climb", "gym", "bowl", "golf", "squash", "indoor", "center", "pgolf",
  "jokgu", "gate", "inline", "xgame", "archery", "multi", "etc"];
const KIND_ICON = { soccer: "⚽", futsal: "⚽", tennis: "🎾", basket: "🏀", badm: "🏸", base: "⚾", pool: "🏊", pingpong: "🏓", climb: "🧗", gym: "💪", bowl: "🎳", golf: "🏌️", squash: "🎾",
  indoor: "🏟️", center: "🏋️", pgolf: "⛳", jokgu: "🏐", gate: "🏑", inline: "🛼", xgame: "🛹", archery: "🏹", multi: "🏟️", etc: "🤸" };
// Главная картинка места: сначала самое «заметное»
const KIND_MAIN = ["pool", "center", "soccer", "base", "tennis", "futsal", "basket", "badm", "indoor", "climb", "pingpong", "gym", "bowl", "golf", "squash", "pgolf",
  "archery", "jokgu", "gate", "inline", "xgame", "multi", "etc"];

// Списки мест по разделам (только загруженные районы)
const secPlaces = s => s === "sport" ? SPORT : s === "fish" ? FISH : s === "camp" ? CAMP : [];
// Район места — по началу id («hs_s12» → hs)
const placeArea = p => Data.areaOf(p.id);
// Картинка места в едином стиле (народная живопись): по главному виду спорта, типу рыбалки или кемпинг
const KIND_ART = { soccer: "soccer", futsal: "soccer", tennis: "tennis", squash: "tennis", basket: "basket", badm: "badm", base: "base",
  pool: "pool", pingpong: "pingpong", climb: "climb", gym: "gym", center: "gym", bowl: "bowl", golf: "golf", pgolf: "golf",
  indoor: "indoor", multi: "indoor", jokgu: "jokgu", gate: "gate", inline: "inline", xgame: "inline", archery: "archery" };
const placeArt = (p, s = sec) => s === "fish" ? "img/ui/f-" + (["r", "s", "i"].includes(p.type) ? p.type : "r")
  : s === "camp" ? "img/ui/camp" : "img/ui/k-" + (KIND_ART[mainKind(p)] || "etc");
// Ключ плоского значка для списка (js/kicons.js): вид спорта, тип рыбалки или кемпинг
const placeIconKey = (p, s = sec) => s === "fish" ? "fish-" + (["r", "s", "i"].includes(p.type) ? p.type : "r")
  : s === "camp" ? "camp" : (KIND_ART[mainKind(p)] || "etc");
const placeById = id => SPORT.find(p => p.id === id) || FISH.find(p => p.id === id) || CAMP.find(p => p.id === id);
const placeDist = p => Geo.last && p.lat != null ? Geo.distance(Geo.last, p) : null;
const num = n => Number(n).toLocaleString(t("locale"));
const kindName = k => (I18N[lang].kinds || I18N.ko.kinds)[k] || k;
const mainKind = p => KIND_MAIN.find(k => p.kinds[k]) || "etc";
const kakaoLink = p => p.lat != null
  ? `https://map.kakao.com/link/map/${encodeURIComponent(p.name)},${p.lat},${p.lng}`
  : `https://map.kakao.com/link/search/${encodeURIComponent(p.addr.replace(/\s*\(.*\)$/, ""))}`;

// Шапка раздела: «밖콕 / Спорт» и сколько мест
function secTop(s) {
  const n = Data.index ? Data.total(s) : secPlaces(s).length;
  return `<div class="top"><div class="brand">밖콕<small>${esc(I18N[lang].secs[s][0])}</small></div>
    <div class="stampcount">${t("placesN", { n })}</div></div>`;
}

// ===== Вкладка «Места» =====
function placesView() {
  if (ui.openPlace) return placeView(placeById(ui.openPlace));
  const s = sec;
  let list = secPlaces(s).slice();
  // Районы: загруженные + выбор другого
  const areas = [...new Set(list.map(placeArea).filter(Boolean))];
  if (ui.area !== "all" && !areas.includes(ui.area) && !Data.loaded.has(ui.area)) ui.area = "all";
  if (ui.area !== "all") list = list.filter(p => placeArea(p) === ui.area);
  // Город: одна кнопка, список — в панели снизу
  const areaChips = `<div class="filters">${cityButton(s, "area")}${Pick.bar(true)}</div>`;   // «Подобрать» доступен и здесь
  let chips = "";
  if (s === "sport") {
    const kinds = KIND_ORDER.filter(k => list.some(p => p.kinds[k]));
    if (ui.kind !== "all") list = list.filter(p => p.kinds[ui.kind]);
    if (ui.bookOnly) list = list.filter(p => p.book);
    chips = `<div class="filters">
      <button class="chip" data-kind="all" aria-pressed="${ui.kind === "all"}">${t("all")}</button>
      <button class="chip book" data-bookonly aria-pressed="${!!ui.bookOnly}">${t("bookOnly")}</button>
      ${kinds.map(k => `<button class="chip" data-kind="${k}" aria-pressed="${ui.kind === k}">${KIND_ICON[k]} ${esc(kindName(k))}</button>`).join("")}
    </div>`;
  }
  if (s === "fish") {
    if (ui.ftype !== "all") list = list.filter(p => p.type === ui.ftype);
    chips = `<div class="filters">${["all", "r", "s", "i"].map(k =>
      `<button class="chip" data-ftype="${k}" aria-pressed="${ui.ftype === k}">${k === "all" ? t("all") : esc(I18N[lang].fishTypes[k])}</button>`).join("")}</div>`;
  }
  // Фильтр «со скидкой»: показываем, только если в разделе есть места с акциями
  const dealIds = Coupon.placeIds();
  const hasDeals = list.some(p => dealIds.has(p.id));
  if (ui.dealOnly && hasDeals) list = list.filter(p => dealIds.has(p.id));
  const dealChip = hasDeals ? `<div class="filters"><button class="chip deal" data-dealonly aria-pressed="${!!ui.dealOnly}">${Ico("gift")} ${t("dealOnly")}</button></div>` : "";
  // Сортировка: если знаем, где человек, — ближние сверху; иначе сначала места с точкой на карте и бронью
  if (Geo.last) list.sort((a, b) => (placeDist(a) ?? 1e9) - (placeDist(b) ?? 1e9));
  else list.sort((a, b) => (b.lat != null) - (a.lat != null) || (b.book ? 1 : 0) - (a.book ? 1 : 0));
  listReset(list, [s, ui.area, ui.kind, ui.bookOnly, ui.ftype, ui.dealOnly, Geo.last ? 1 : 0].join("|"));

  return topBar() + secTop(s) + Meet.banner() + Meet.nearBlock(s) + `
  <div class="msg">${t(s === "camp" ? "campNote" : "srcNote")}</div>
  <div class="addrow">${Geo.last ? "" : `<button class="link" data-near>${Ico("pin")} ${t("nearMe").replace(/^📍\s*/, "")}</button>`}</div>
  ${Coupon.flashBanner(s)}
  ${areaChips}
  ${chips}
  ${dealChip}
  <div class="list" id="plist">${list.length ? list.slice(0, ui.listN).map(placeItem).join("") : `<p class="meta">${t("noneHere")}</p>`}</div>
  ${moreBtn(list.length)}`;
}

// Длинный список (тысячи залов) рисуем порциями: сначала LIST_PAGE мест, остальное — по мере прокрутки.
// Иначе телефон строит десятки тысяч элементов и каждый переход на вкладку тормозит.
const LIST_PAGE = 40;
function listReset(list, key) {
  if (ui.listKey !== key) { ui.listKey = key; ui.listN = LIST_PAGE; }
  window._plist = list;                       // отсортированный список — для догрузки без полной перерисовки
}
function moreBtn(total) {
  const left = total - ui.listN;
  return left > 0 ? `<button class="btn ghost more" data-more>${t("showMore", { n: Math.min(left, LIST_PAGE), m: left })}</button>` : "";
}
// Дописать следующую порцию в конец списка
function listMore() {
  const list = window._plist || [], box = document.getElementById("plist"), btn = document.querySelector("[data-more]");
  if (!box) return;
  const from = ui.listN; ui.listN += LIST_PAGE;
  box.insertAdjacentHTML("beforeend", list.slice(from, ui.listN).map(placeItem).join(""));
  if (btn) btn.outerHTML = moreBtn(list.length);
  watchMore();
}
// Кнопка «ещё» сама срабатывает, когда до неё докрутили
let moreObs = null;
function watchMore() {
  if (moreObs) moreObs.disconnect();
  const btn = document.querySelector("[data-more]");
  if (!btn || !("IntersectionObserver" in window)) return;
  moreObs = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { moreObs.disconnect(); listMore(); } }, { rootMargin: "600px" });
  moreObs.observe(btn);
}

function placeItem(p) {
  const d = placeDist(p);
  let icon = "", meta = "";
  if (sec === "sport") {
    icon = KIND_ICON[mainKind(p)];
    meta = KIND_ORDER.filter(k => p.kinds[k]).map(k => kindName(k) + (p.kinds[k] > 1 ? " " + p.kinds[k] : "")).join(" · ");
  } else if (sec === "fish") {
    icon = "🎣";
    // рыба и цена есть не у всех (частные места из Kakao без реестра) — пустое не показываем
    meta = [I18N[lang].fishTypes[p.type], p.fish, p.fee ? t("feeV", { p: num(p.fee) }) : ""].filter(Boolean).join(" · ");
  } else { icon = "⛺"; meta = p.guests != null ? t("guests", { n: num(p.guests) }) : t("campReg"); } // нет числа гостей — частный кемпинг из реестра
  return `<button class="item" data-place="${esc(p.id)}">
    <span class="kthumb ${sec}"><img src="${p.photo || placeArt(p) + "-thumb.webp"}" alt="" loading="lazy" data-fb><span class="kb">${KIcon.svg(placeIconKey(p))}</span></span>
    <div><h3>${esc(p.name)}${p.book ? `<span class="book-tag">${t("bookTag")}</span>` : ""}${p.priv ? `<span class="book-tag priv">${t("privTag")}</span>` : ""}${Owner.tags(p)}${Coupon.tag(p)}</h3>
      <div class="meta">${esc(meta)}</div>
      <div class="meta">${esc(p.addr)}</div>
      ${d != null ? `<div class="dist">${t("distAway", { d: Geo.format(d, lang) })}</div>` : p.lat == null ? `<div class="meta faint">${t("noMapPin")}</div>` : ""}
    </div><span></span>
  </button>`;
}

// ===== Карточка места =====
function placeView(p) {
  if (!p) { ui.openPlace = null; return placesView(); }
  Coupon.hit(p.id, "view");   // просмотр — в статистику хозяина (один раз за запуск)
  const d = placeDist(p);
  const rows = [];
  if (sec === "sport") {
    rows.push(`<div class="facs">${KIND_ORDER.filter(k => p.kinds[k]).map(k =>
      `<span class="fac">${KIND_ICON[k]} ${esc(kindName(k))}${p.kinds[k] > 1 ? ` <b>${p.kinds[k]}</b>` : ""}</span>`).join("")}</div>`);
  }
  const info = [`<div><span class="meta">${t("where")}</span><br>${esc(p.addr)}</div>`];
  if (sec === "fish") info.push(
    `<div><span class="meta">${t("fishLbl")}</span><br>${[esc(p.fish), esc(I18N[lang].fishTypes[p.type])].filter(Boolean).join(" · ")}</div>`,
    p.fee ? `<div><span class="meta">${t("feeLbl")}</span><br>${t("feeV", { p: num(p.fee) })}${p.cap ? " · " + t("capV", { n: p.cap }) : ""}</div>` : "", // цена 0 — нет данных
    p.near ? `<div><span class="meta">${t("nearLbl")}</span><br>${esc(p.near)}</div>` : "");
  if (sec === "camp" && p.guests != null) info.push(`<div><span class="meta">${t("guestsLbl")}</span><br>${t("guests", { n: num(p.guests) })}</div>`);
  if (p.off) info.push(`<div><span class="meta">${t("offLbl")}</span><br>${esc(I18N[lang].off[p.off] || p.off)}</div>`);
  if (p.tel) info.push(`<div><span class="meta">${t("telLbl")}</span><br><a href="tel:${esc(String(p.tel).replace(/[^\d+\-]/g, ""))}">${esc(p.tel)}</a></div>`);

  return topBar() + `<button class="back" data-back-place>${t("back")}</button>
  <div class="detail">
    <div class="phero ${sec}"><img src="${p.photo || placeArt(p) + ".webp"}" alt="" data-fb><span>${sec === "sport" ? KIND_ICON[mainKind(p)] : sec === "fish" ? "🎣" : "⛺"}</span></div>
    <h2>${esc(p.name)}</h2>
    ${d != null ? `<div class="dist">${t("distAway", { d: Geo.format(d, lang) })}</div>` : ""}
    ${rows.join("")}
    ${Owner.block(p)}
    ${Coupon.placeBlock(p)}
    ${Push.followBtn(p) ? `<div class="card soft follow-card">${Push.followBtn(p)}</div>` : ""}
    <div class="place info">${info.join("")}</div>
    <div class="links">
      <a href="${kakaoLink(p)}" target="_blank" rel="noopener" data-hit="${esc(p.id)}|route">${t("kakao")}</a>
      ${p.lat != null ? `<a href="${naverLink(p)}" target="_blank" rel="noopener" data-hit="${esc(p.id)}|route">${t("naver")}</a>` : ""}
      ${p.lat != null ? `<button data-placemap="${esc(p.id)}" data-hit="${esc(p.id)}|route">${t("showMap")}</button>` : ""}
      ${p.tel ? `<a href="tel:${esc(String(p.tel).replace(/[^\d+\-]/g, ""))}" data-hit="${esc(p.id)}|call">${t("call")}</a>` : ""}
    </div>
    ${p.book ? `<div class="card soft"><h3>${t("bookingH")}</h3><p class="meta">${t("bookText")}</p>
      <a class="btn linkbtn" href="https://www.eshare.go.kr/" target="_blank" rel="noopener">${t("bookBtn")}</a></div>` : ""}
    ${Rate.block(p.id, sec)}
    ${Meet.placeBlock(sec, p.id)}
    ${Owner.card(p)}
    <p class="note">${t("srcShort")}</p>
  </div>`;
}

// ===== Вкладка «Карта» раздела =====
function placesMapView() {
  const all = secPlaces(sec), on = all.filter(p => p.lat != null).length;
  // (на карте видны загруженные районы; сдвиньте карту — подгрузятся соседние)
  return topBar() + `<div class="mapwrap"><div id="map"></div>
    ${on < all.length ? `<div class="mapnote">${t("noCoordsN", { n: all.length - on })}</div>` : ""}
    <button class="mapbtn" data-locate>${t("myLoc")}</button></div>`;
}
// Точки мест раздела для карты (рисует drawMarkers из app.js)
function placesMarkers() {
  return secPlaces(sec).filter(p => p.lat != null).map(p => {
    const ic = sec === "sport" ? KIND_ICON[mainKind(p)] : sec === "fish" ? "🎣" : "⛺";
    const icon = LM.divIcon({ className: "", html: `<div class="kpin ${sec}${p.book ? " book" : ""}"><span>${ic}</span></div>`,
      iconSize: [34, 34], iconAnchor: [17, 34], popupAnchor: [0, -30] });
    return [p.id, LM.marker([p.lat, p.lng], { icon })
      .bindPopup(`<b>${esc(p.name)}</b><br>${esc(p.addr)}<br><button class="popbtn" data-place="${esc(p.id)}">${t("secOpen")} →</button>`)];
  });
}
function initPlacesMap() {
  if (!needMap()) return;
  const focus = ui.mapFocus && placeById(ui.mapFocus), spot = !focus && mapSpot.pmap;
  const center = focus && focus.lat != null ? [focus.lat, focus.lng] : spot ? spot.c : Geo.last ? [Geo.last.lat, Geo.last.lng] : [37.17, 126.92];
  baseMap(center, focus ? 16 : spot ? spot.z : Geo.last ? 13 : 11);
  drawMarkers(focus ? focus.id : null);
  if (Geo.last) drawMe();
  ui.mapFocus = null;
}

// ===== Вкладка «Общение» =====
// Пока демо: показываем, как будет устроено. Писать можно будет после входа через Kakao.
function talkView() {
  return Meet.listView();
}
function talkViewOld() {
  const topics = I18N[lang].talkTopics[sec] || [];
  return topBar() + secTop(sec) + `<h2 class="sec-h">${t("talkH")}</h2>
  <div class="filters">${topics.map((x, i) => `<button class="chip" aria-pressed="${i === 0}" disabled>${esc(x)}</button>`).join("")}</div>
  <div class="card">
    <p style="margin:0">${t(Server.isKakao() ? "talkTextIn" : "talkText")}</p>
    <textarea placeholder="${t("talkPh")}" disabled></textarea>
    <button class="btn" disabled>${t(Server.isKakao() ? "talkSoonIn" : "talkSoon")}</button>
  </div>
  <div class="empty-feed"><span>💬</span><p class="meta">${t("talkEmpty")}</p></div>`;
}

// ===== Вкладка «Bakkok»: выбор раздела =====
function sectionsView() {
  const s = I18N[lang].secs;
  const cnt = k => k === "walk" ? t("legendsN", { n: totalLegends() }) : k === "cult" ? "" : t("placesN", { n: Data.index ? Data.total(k) : secPlaces(k).length });
  return topBar() + `<h2 class="sec-h">${t("moreH")}</h2>
  <div class="secs">${SECTIONS.filter(k => SEC_LIVE[k]).map(k => `<button class="secbtn ${k === sec ? "on" : ""}" data-sec="${k}">
      <span class="sicon ${k}"><img src="img/ui/sec-${k}.webp" alt="" data-fb="${SEC_ICON[k]}"></span>
      <span class="stxt"><b>${esc(s[k][0])}</b><span class="meta">${esc(s[k][1])}</span>${cnt(k) ? `<span class="meta">${cnt(k)}</span>` : ""}</span>
      <em>${k === sec ? t("nubiNow") : t("secOpen")}</em>
    </button>`).join("")}</div>
  <p class="note">${t("secDataNote")}</p>`;
}

// ===== Нижняя панель: своя для каждого раздела =====
const NAV_SVG = {
  walk: '<path d="M4 5h16M4 12h16M4 19h10"/>',
  map: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  chal: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  more: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  talk: '<path d="M4 5h16v11H9l-5 4z"/>'
};
function navHtml() {
  const tabs = sec === "walk"
    ? [["walk", "navWalk", "walk"], ["map", "navMap", "map"], ["talk", "navTalk", "talk"], ["me", "navMe", "me"], ["more", "navMore", "more"]]
    : [["plist", "navPlaces", "walk"], ["pmap", "navMap", "map"], ["talk", "navTalk", "talk"], ["me", "navMe", "me"], ["more", "navMore", "more"]];
  return tabs.map(([tab, label, svg]) =>
    `<button data-tab="${tab}" aria-current="${ui.tab === tab}"><svg viewBox="0 0 24 24">${NAV_SVG[svg]}</svg><span>${t(label)}</span></button>`).join("");
}
