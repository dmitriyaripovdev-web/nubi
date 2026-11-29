// ============================================================
// Маршруты на полдня: 2–4 места с историями рядом друг с другом.
// Составлены вручную по расстояниям между точками (соседние — до ~2,5 км).
// Длина считается по прямой ×1,3 (пешеходный путь длиннее прямой), время — 4 км/ч + 20 минут на месте.
// Прогресс: печати, поставленные после нажатия «Начать маршрут».
// ============================================================
window.ROUTES = [
  { id: "r_hs_jeongjo", region: "hs", stops: ["yongju", "yungneung", "geolleung"],
    name: { ko: "정조의 효심길", ru: "Путь сыновней любви Чонджо", en: "Jeongjo's Path of Devotion" },
    desc: { ko: "아버지를 그리워한 정조가 세운 절과 두 왕릉을 잇는 숲길입니다.", ru: "Храм, который Чонджо построил в память об отце, и два царских кургана в сосновом лесу.", en: "The temple Jeongjo built for his father and two royal tombs in a pine forest." } },
  { id: "r_hs_wells", region: "hs", stops: ["samjokri", "yeogae", "geumbul", "geumdang"],
    name: { ko: "송산 우물과 황금불상 이야기길", ru: "Колодцы Сонсана и золотой Будда", en: "Songsan Wells and the Golden Buddha" },
    desc: { ko: "말무덤, 마르지 않는 우물, 사라진 황금불상 — 송산의 옛이야기를 따라 걷습니다.", ru: "Могила коня, неиссякаемый колодец и пропавший золотой Будда — старые истории Сонсана.", en: "A horse's grave, a never-dry well and a lost golden Buddha — old tales of Songsan." } },
  { id: "r_hs_dangseong", region: "hs", stops: ["yukgyodong", "dangseong", "hongnang"],
    name: { ko: "당성과 홍랑각시 길", ru: "Крепость Тансон и дева Хоннан", en: "Dangseong Fortress and Lady Hongnang" },
    desc: { ko: "바다를 지키던 옛 성과 홍법사의 슬픈 사랑 이야기.", ru: "Старая крепость, сторожившая море, и грустная история любви у храма Хонбопса.", en: "An old fortress that guarded the sea and a sad love story at Hongbeopsa." } },
  { id: "r_sw_fortress", region: "sw", stops: ["sw_paldalsan", "hwaseong", "sw_yongyeon", "sw_manseok"],
    name: { ko: "수원 화성 한 바퀴", ru: "Вокруг крепости Хвасон", en: "Around Hwaseong Fortress" },
    desc: { ko: "팔달산에서 성곽을 따라 용연과 만석거까지.", ru: "С горы Пхальдальсан вдоль стен крепости к пруду Ёнъён и водохранилищу Мансокко.", en: "From Paldalsan along the walls to Yongyeon pond and Manseokgeo." } },
  { id: "r_sw_gwanggyo", region: "sw", stops: ["sw_gwanggyo", "sw_sinbal", "sw_igo"],
    name: { ko: "광교산 옛이야기 길", ru: "Истории горы Кванъгёсан", en: "Tales of Gwanggyosan" },
    desc: { ko: "산 이름의 유래, 신발에서 자란 느티나무, 이고 선생의 묘.", ru: "Откуда имя горы, дзельква, выросшая из сандалии, и могила учёного Иго.", en: "The mountain's name, a zelkova grown from a shoe, and scholar Igo's tomb." } },
  { id: "r_pj_paepyeong", region: "pj", stops: ["pj_gungteo", "pj_yongyeon", "pj_yeoeumtan"],
    name: { ko: "파평 용연과 고려 궁터", ru: "Пхапхён: драконий пруд и дворец Корё", en: "Papyeong: Dragon Pond and Goryeo Palace" },
    desc: { ko: "파평 윤씨 시조가 태어난 용연과 임진강 여울.", ru: "Пруд, где родился предок рода Юн из Пхапхёна, и перекаты реки Имджин.", en: "The pond where the Papyeong Yun ancestor was born and the Imjin rapids." } },
  { id: "r_pj_imjin", region: "pj", stops: ["pj_hwaseokjeong", "pj_imjinnaru"],
    name: { ko: "화석정과 임진나루", ru: "Хвасокчон и переправа Имджин", en: "Hwaseokjeong and Imjin Ferry" },
    desc: { ko: "율곡의 정자와 선조가 강을 건넌 밤의 나루 — 짧은 강변 산책.", ru: "Беседка Юльгока и переправа, где король ночью переходил реку. Короткая прогулка у реки.", en: "Yulgok's pavilion and the ferry where the king crossed at night. A short riverside walk." } },
  { id: "r_pj_wollong", region: "pj", stops: ["pj_yongsangsa", "pj_okseokdong", "pj_okdollae"],
    name: { ko: "월롱산 옥돌 이야기", ru: "Гора Воллонсан и нефритовый ручей", en: "Wollongsan and the Jade Stream" },
    desc: { ko: "월롱산의 절, 옥석동의 묘, 옥돌이 굴러 내려온 냇가.", ru: "Храм на Воллонсане, могила в Оксокдоне и ручей, где катились нефритовые камни.", en: "A temple on Wollongsan, a tomb in Okseokdong and the stream of jade stones." } },
  { id: "r_pj_yungwan", region: "pj", stops: ["pj_yongmi", "pj_yungwan", "pj_cheosabawi"],
    name: { ko: "용미리 석불과 윤관 장군", ru: "Каменные Будды Ёнмири и генерал Юн Гван", en: "Yongmi-ri Buddhas and General Yun Gwan" },
    desc: { ko: "바위에 새긴 두 부처와 고려 명장의 묘.", ru: "Два Будды, высеченные в скале, и могила великого полководца Корё.", en: "Two Buddhas carved in rock and the tomb of a great Goryeo general." } },
  { id: "r_pj_hyeeum", region: "pj", stops: ["pj_hyeeumryeong", "pj_hyeeumwon"],
    name: { ko: "혜음령 고갯길", ru: "Перевал Хеымнён", en: "Hyeeumnyeong Pass" },
    desc: { ko: "도적을 피해 넘던 고개와 나그네를 지켜 준 고려 혜음원 터.", ru: "Перевал, где путники боялись разбойников, и руины приюта Хеымвон эпохи Корё.", en: "The pass travellers feared for bandits and the ruins of Goryeo's Hyeeumwon inn." } }
];

window.Routes = {
  LEG: 1.3,        // пешком путь длиннее прямой
  KMH: 4,          // скорость пешком
  STOP_MIN: 20,    // минут на каждом месте

  stops(r) { return r.stops.map(byId).filter(l => l && pos(l)); },
  info(r) {
    const s = this.stops(r);
    let m = 0;
    for (let i = 1; i < s.length; i++) m += Geo.distance(pos(s[i - 1]), pos(s[i])) * this.LEG;
    const min = Math.round(m / 1000 / this.KMH * 60 + s.length * this.STOP_MIN);
    return { s, km: m / 1000, min };
  },
  started() { return store.get("route", null); },
  done(r) {
    const st = this.started();
    const since = st && st.id === r.id ? st.at : null;
    return r.stops.filter(id => visits[id] && !visits[id].test && (since ? visits[id].t >= since : false)).length;
  },
  dur(min) { const h = Math.floor(min / 60), m = min % 60; return t("rtDur", { h, m: String(m).padStart(2, "0") }); },

  // Полоса маршрутов над списком легенд (только районы, которые уже загружены)
  strip() {
    const list = ROUTES.filter(r => (ui.region === "all" || ui.region === r.region) && this.stops(r).length >= 2);
    if (!list.length || ui.region === "wish") return "";
    const st = this.started();
    return `<h3 class="sub-h">${Ico("route")} ${t("rtH")}</h3><div class="rt-strip">${list.map(r => {
      const i = this.info(r), first = i.s[0];
      const on = st && st.id === r.id;
      return `<button class="rt-card ${on ? "on" : ""}" data-route="${esc(r.id)}">
        ${first ? thumbHtml(first, "rt-img") : ""}
        <b>${esc(tr(r.name))}</b>
        <span class="meta">${t("rtStops", { n: i.s.length })} · ${i.km.toFixed(1)} ${t("km")} · ${this.dur(i.min)}</span>
        ${on ? `<span class="rt-prog">${t("rtProg", { a: this.done(r), b: r.stops.length })}</span>` : ""}
      </button>`;
    }).join("")}</div>`;
  },

  view(id) {
    const r = ROUTES.find(x => x.id === id); if (!r) { ui.routeId = null; return walkView(); }
    const i = this.info(r), st = this.started(), on = st && st.id === r.id;
    const got = this.done(r), total = r.stops.length;
    const walkLink = (a, b) => `https://map.kakao.com/link/by/walk/${encodeURIComponent(tr(a.name))},${pos(a).lat},${pos(a).lng}/${encodeURIComponent(tr(b.name))},${pos(b).lat},${pos(b).lng}`;
    return topBar() + `<button class="back" data-route-back>${t("back")}</button>
    <article class="detail route">
      <div class="meta">${esc(regionName(r.region))} · ${t("rtH")}</div>
      <h2>${esc(tr(r.name))}</h2>
      <p>${esc(tr(r.desc))}</p>
      <div class="rt-facts"><span>${Ico("pin")} ${t("rtStops", { n: i.s.length })}</span><span>${Ico("route")} ${i.km.toFixed(1)} ${t("km")}</span><span>${Ico("clock")} ${this.dur(i.min)}</span></div>
      <div id="map" class="rt-map"></div>
      ${on ? `<div class="rt-progbar"><i style="width:${Math.round(got / total * 100)}%"></i></div>
        <p class="meta">${got >= total ? `<b class="okline">${t("rtDone")}</b>` : t("rtProg", { a: got, b: total })}</p>` : ""}
      <ol class="rt-stops">${i.s.map((l, k) => {
        const leg = k > 0 ? Geo.distance(pos(i.s[k - 1]), pos(l)) * this.LEG : 0;
        return `${k > 0 ? `<li class="rt-leg"><span>${Ico("route")} ${Geo.format(leg, lang)} · ${Math.max(1, Math.round(leg / 1000 / this.KMH * 60))} ${t("min")}</span>
            <a href="${walkLink(i.s[k - 1], l)}" target="_blank" rel="noopener">${t("rtKakaoWalk")}</a></li>` : ""}
          <li class="rt-stop ${visits[l.id] ? "got" : ""}"><button data-open="${esc(l.id)}"><span class="rt-n">${k + 1}</span>
            <span class="nb-txt"><b>${esc(tr(l.name))}</b><span class="meta">${esc(tr(l.place))}</span></span>
            ${visits[l.id] ? `<span class="okmark">${Ico("check")}</span>` : ""}</button></li>`;
      }).join("")}</ol>
      <p class="note">${t("rtFoodHint")}</p>
      ${on ? `<button class="btn ghost" data-route-stop>${t("rtStop")}</button>`
        : `<button class="btn" data-route-start="${esc(r.id)}">${Ico("route")} ${t("rtStart")}</button>`}
      <p class="note">${t("rtNote")}</p>
    </article>`;
  },

  // Карта маршрута: линия и номера точек
  initMap(id) {
    const r = ROUTES.find(x => x.id === id); if (!r || typeof L === "undefined" || !document.getElementById("map")) return;
    const s = this.stops(r); if (!s.length) return;
    const ll = s.map(l => [pos(l).lat, pos(l).lng]);
    baseMap(ll[0], 13);
    L.polyline(ll, { color: "#2B4C86", weight: 4, opacity: .8, dashArray: "8 8" }).addTo(map);
    s.forEach((l, k) => {
      const icon = L.divIcon({ className: "", html: `<div class="rt-pin ${visits[l.id] ? "got" : ""}">${k + 1}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] });
      L.marker(ll[k], { icon }).addTo(map).bindPopup(`<b>${esc(tr(l.name))}</b><br><button class="popbtn" data-open-map="${esc(l.id)}">→</button>`);
    });
    map.fitBounds(L.latLngBounds(ll).pad(0.25));
    if (Geo.last) drawMe();
  },

  handles(d, b) { return !!(d.route || d.routeStart) || b.hasAttribute("data-route-back") || b.hasAttribute("data-route-stop"); },
  click(b) {
    const d = b.dataset;
    if (d.route) { ui = { ...ui, routeId: d.route, openId: null }; render(); return window.scrollTo(0, 0); }
    if (d.routeStart) { store.set("route", { id: d.routeStart, at: Date.now() }); toast(t("rtStarted"), true); return render(); }
    if (b.hasAttribute("data-route-stop")) { store.del("route"); return render(); }
    if (b.hasAttribute("data-route-back")) { ui.routeId = null; render(); }
  }
};
