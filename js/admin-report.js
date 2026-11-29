// ============================================================
// Отчёт для мэрии: одна страница по району за период.
// Только общие числа — без имён и данных людей.
// Выгрузка: «Печать / PDF» (через печать браузера) и Excel (CSV с BOM, открывается в Excel).
// Сервер: admin_city_report() в 26_ОТЧЁТ_АКЦИИ_ВСТРЕЧИ_ПЕЧАТЬ.sql
// ============================================================
Object.assign(ADM_TXT.ru, {
  report: "Отчёт для мэрии", rpRegion: "Район", rpAll: "Все районы", rpPeriod: "Период", rpDays: "{n} дней", rpYear: "Год",
  rpFrom: "С", rpTo: "По", rpShow: "Показать", rpPrint: "Печать / PDF", rpCsv: "Excel (CSV)",
  rpTitle: "누비 · отчёт о посещениях", rpLead: "Сколько людей пришли к историческим и легендарным местам района через приложение 누비.",
  rpVisits: "печатей (посещений)", rpPeople: "человек", rpNew: "впервые в районе", rpRepeat: "приходили 2+ дня",
  rpWalked: "поднялись пешком", rpPlaces: "мест посетили", rpOf: "из {n}",
  rpByDay: "Посещения по дням", rpByWd: "По дням недели", rpByHour: "По часам",
  rpTop: "Самые посещаемые места", rpPlace: "Место", rpN: "Посещений", rpPpl: "Людей",
  rpIssues: "Сообщения о проблемах на местах", rpIssTotal: "всего",
  rpLocal: "Местный бизнес и жизнь района", rpPartners: "заведений-партнёров", rpCpIssued: "купонов выдано", rpCpUsed: "купонов использовано",
  rpMeet: "встреч жителей", rpMeetCame: "человек пришли на встречи", rpLanterns: "фонариков желаний",
  rpNote: "Данные 누비 — только общие числа. Посещение засчитывается, когда человек стоит у места (проверка GPS на сервере). Личные данные не передаются.",
  rpWd: "Пн|Вт|Ср|Чт|Пт|Сб|Вс"
});
Object.assign(ADM_TXT.ko, {
  report: "시청 보고서", rpRegion: "지역", rpAll: "전체 지역", rpPeriod: "기간", rpDays: "{n}일", rpYear: "1년",
  rpFrom: "시작", rpTo: "끝", rpShow: "보기", rpPrint: "인쇄 / PDF", rpCsv: "엑셀 (CSV)",
  rpTitle: "누비 방문 보고서", rpLead: "누비 앱을 통해 지역의 역사·전설 명소를 찾은 방문 현황입니다.",
  rpVisits: "도장 (방문)", rpPeople: "명 방문", rpNew: "이 지역 첫 방문", rpRepeat: "2일 이상 재방문",
  rpWalked: "걸어서 오른 등산", rpPlaces: "곳 방문", rpOf: "전체 {n}곳 중",
  rpByDay: "일별 방문", rpByWd: "요일별", rpByHour: "시간대별",
  rpTop: "방문이 많은 곳", rpPlace: "장소", rpN: "방문", rpPpl: "인원",
  rpIssues: "현장 제보 (안내판·길·쓰레기 등)", rpIssTotal: "전체",
  rpLocal: "지역 상권과 주민 활동", rpPartners: "제휴 가게", rpCpIssued: "쿠폰 발급", rpCpUsed: "쿠폰 사용",
  rpMeet: "주민 모임", rpMeetCame: "모임 참석 인원", rpLanterns: "소원 등불",
  rpNote: "누비 데이터는 합계 숫자만 제공합니다. 방문은 서버에서 GPS로 확인한 경우에만 집계됩니다. 개인정보는 제공하지 않습니다.",
  rpWd: "월|화|수|목|금|토|일"
});

window.Report = {
  st: { region: "", days: 30, from: null, to: null, data: null, busy: false },
  day: (n = 0) => new Date(Date.now() - n * 864e5).toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" }),
  regName(r) { return r ? ((REGIONS[r] || {})[admLang] || r) : tx("rpAll"); },

  async load() {
    const s = this.st;
    if (!s.to) { s.to = this.day(0); s.from = this.day(s.days - 1); }
    s.busy = true;
    const { data, error } = await db().rpc("admin_city_report", { p_region: s.region || null, p_from: s.from, p_to: s.to });
    s.busy = false;
    if (error) throw error;
    s.data = data;
  },

  view() {
    const s = this.st, D = s.data;
    const regs = ["", "hs", "pj", "sw", "yi", "asg", "ay", "uw", "gc", "gm", "ic", "gb", "gn"];
    const ctrl = `<div class="rp-ctrl no-print">
      <label>${tx("rpRegion")}<select id="rp-region">${regs.map(r => `<option value="${r}" ${s.region === r ? "selected" : ""}>${esc(this.regName(r))}</option>`).join("")}</select></label>
      <div class="sub-tabs">${[30, 90, 365].map(n => `<button data-rpdays="${n}" aria-pressed="${s.days === n}">${n === 365 ? tx("rpYear") : fill(tx("rpDays"), { n })}</button>`).join("")}</div>
      <div class="rp-dates"><label>${tx("rpFrom")}<input type="date" id="rp-from" value="${s.from || ""}"></label>
        <label>${tx("rpTo")}<input type="date" id="rp-to" value="${s.to || ""}"></label>
        <button class="btn" data-rpgo>${tx("rpShow")}</button></div>
      ${D ? `<div class="arow"><button class="btn ok" data-rpprint>${tx("rpPrint")}</button><button class="btn" data-rpcsv>${tx("rpCsv")}</button></div>` : ""}
    </div>`;
    if (!D) return ctrl + `<p class="ameta center">${s.busy ? "…" : tx("empty")}</p>`;
    const k = (n, l, sub) => `<div class="kpi"><b>${n ?? 0}</b><span>${l}${sub ? `<br><small>${sub}</small>` : ""}</span></div>`;
    const bars = (rows, key, lab) => { const max = Math.max(1, ...rows.map(r => r.n));
      const every = Math.ceil(rows.length / 10);   // подписи не чаще 10 на график, иначе сливаются
      return `<div class="bars rp-bars">${rows.map((r, i) => `<div style="height:${Math.round(r.n / max * 100)}%" title="${esc(lab(r))}: ${r.n}">${i % every === 0 ? `<span>${esc(lab(r))}</span>` : ""}</div>`).join("")}</div>`; };
    const wd = tx("rpWd").split("|");
    const days = D.by_day || [];
    // длинный период — показываем по неделям, чтобы столбики читались
    const step = days.length > 120 ? 7 : 1;
    const dayRows = step === 1 ? days : days.reduce((a, d, i) => { if (i % step === 0) a.push({ d: d.d, n: 0 }); a[a.length - 1].n += d.n; return a; }, []);
    const iss = D.issues || {}, cp = D.coupons || {}, mt = D.meetups || {};
    const catName = c => (ADM_TXT[admLang].issCat || {})[c] || c;
    return ctrl + `<div class="rp-page">
      <div class="rp-head"><h2>${tx("rpTitle")}</h2>
        <div class="ameta"><b>${esc(this.regName(D.region))}</b> · ${esc(D.from)} — ${esc(D.to)}</div>
        <p class="ameta">${tx("rpLead")}</p></div>
      <div class="kpis rp-kpis">
        ${k(D.visits, tx("rpVisits"))}${k(D.people, tx("rpPeople"))}${k(D.new_people, tx("rpNew"))}${k(D.repeat_people, tx("rpRepeat"))}
        ${k(D.places_visited, tx("rpPlaces"), fill(tx("rpOf"), { n: D.places_total }))}${k(D.walked, tx("rpWalked"))}
      </div>
      <h3 class="sub-h">${tx("rpByDay")}</h3>
      <div class="card" style="padding-bottom:26px">${bars(dayRows, "n", r => String(r.d).slice(5))}</div>
      <div class="rp-two">
        <div><h3 class="sub-h">${tx("rpByWd")}</h3><div class="card" style="padding-bottom:26px">${bars(D.by_wd || [], "n", r => wd[r.w - 1])}</div></div>
        <div><h3 class="sub-h">${tx("rpByHour")}</h3><div class="card" style="padding-bottom:26px">${bars((D.by_hour || []).filter(r => r.h >= 6 && r.h <= 22), "n", r => String(r.h))}</div></div>
      </div>
      <h3 class="sub-h">${tx("rpTop")}</h3>
      <div class="card"><table class="rp-table"><thead><tr><th>#</th><th>${tx("rpPlace")}</th><th>${tx("rpN")}</th><th>${tx("rpPpl")}</th></tr></thead>
        <tbody>${(D.top || []).map((t2, i) => `<tr><td>${i + 1}</td><td>${esc(t2.name || placeName(t2.id))}<br><small class="ameta">${esc(t2.district || "")}</small></td><td>${t2.n}</td><td>${t2.people}</td></tr>`).join("")
          || `<tr><td colspan="4" class="ameta">—</td></tr>`}</tbody></table></div>
      <h3 class="sub-h">${tx("rpIssues")}</h3>
      <div class="card">${iss.total ? `<div><b>${iss.total}</b> ${tx("rpIssTotal")}</div>
        <div class="ameta">${Object.entries(iss.by_cat || {}).map(([c, n]) => `${esc(catName(c))}: ${n}`).join(" · ")}</div>
        <div class="ameta">${Object.entries(iss.by_status || {}).map(([c, n]) => `${esc(tx("iss_" + c))}: ${n}`).join(" · ")}</div>` : "—"}</div>
      <h3 class="sub-h">${tx("rpLocal")}</h3>
      <div class="kpis rp-kpis">${k(cp.partners, tx("rpPartners"))}${k(cp.issued, tx("rpCpIssued"))}${k(cp.used, tx("rpCpUsed"))}
        ${k(mt.count, tx("rpMeet"))}${k(mt.came, tx("rpMeetCame"))}${k(D.lanterns, tx("rpLanterns"))}</div>
      <p class="ameta rp-note">${tx("rpNote")}</p>
    </div>`;
  },

  csv() {
    const D = this.st.data; if (!D) return;
    const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const L = [];
    L.push([q(tx("rpTitle")), q(this.regName(D.region)), q(D.from + " — " + D.to)].join(","));
    L.push("");
    [["rpVisits", D.visits], ["rpPeople", D.people], ["rpNew", D.new_people], ["rpRepeat", D.repeat_people],
     ["rpPlaces", D.places_visited], ["rpWalked", D.walked], ["rpPartners", D.coupons.partners], ["rpCpIssued", D.coupons.issued],
     ["rpCpUsed", D.coupons.used], ["rpMeet", D.meetups.count], ["rpMeetCame", D.meetups.came], ["rpLanterns", D.lanterns],
     ["rpIssues", D.issues.total]].forEach(([k2, v]) => L.push([q(tx(k2)), v ?? 0].join(",")));
    L.push(""); L.push([q(tx("rpTop")), q(tx("rpN")), q(tx("rpPpl")), q("")].join(","));
    (D.top || []).forEach(r => L.push([q(r.name), r.n, r.people, q(r.district)].join(",")));
    L.push(""); L.push([q(tx("rpByDay")), q(tx("rpN"))].join(","));
    (D.by_day || []).forEach(r => L.push([q(r.d), r.n].join(",")));
    const blob = new Blob(["﻿" + L.join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `nubi-report-${D.region || "all"}-${D.from}_${D.to}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
  },

  handles(d) { return d.rpdays !== undefined || d.rpgo !== undefined || d.rpprint !== undefined || d.rpcsv !== undefined; },
  async click(b) {
    const d = b.dataset, s = this.st;
    const reg = document.getElementById("rp-region"); if (reg) s.region = reg.value;
    if (d.rpdays !== undefined) { s.days = +d.rpdays; s.to = this.day(0); s.from = this.day(s.days - 1); }
    if (d.rpgo !== undefined) {
      s.from = document.getElementById("rp-from").value; s.to = document.getElementById("rp-to").value; s.days = 0;
      if (!s.from || !s.to || s.to < s.from) return toast(tx("err"));
    }
    if (d.rpprint !== undefined) return window.print();
    if (d.rpcsv !== undefined) return this.csv();
    try { s.data = null; draw(); await this.load(); } catch (e) { toast(tx("err") + (e.message || e)); }
    draw();
  }
};
