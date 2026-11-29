// ============================================================
// Админка: «Тексты мест» — исправить легенду без выкладки кода,
// и «Удержание» на вкладке обзора (сколько людей возвращаются).
// Сервер: 28_ТЕКСТЫ_И_УДЕРЖАНИЕ.sql
// ============================================================
Object.assign(ADM_TXT.ru, {
  texts: "Тексты мест", txSearch: "Название места…", txEdited: "исправлено", txBack: "← к списку",
  txF_name: "Название", txF_place: "Где", txF_legend: "Легенда", txF_fact: "Как было на самом деле", txF_find: "Что найти на месте",
  txSave: "Сохранить у всех", txReset: "Вернуть исходный текст", txResetSure: "Точно вернуть?", txHist: "История правок",
  txNote: "Исправление сразу видно всем в приложении. Исходный текст из файла не теряется — его можно вернуть.",
  txOrig: "исходный текст", txResetDone: "исходный текст",
  retH: "Возвращаются ли люди", retDau: "сегодня", retWau: "за 7 дней", retMau: "за 30 дней",
  retFunnel: "Новички за 30 дней", retNew: "пришли", retKakao: "вошли через Kakao", retS1: "первая печать", retS2: "вторая печать", retBack: "вернулись в другой день",
  retCoh: "По неделям регистрации", retWk: "неделя", retN: "людей", retNote: "День 1 — зашёл на следующий день; неделя — в дни 7–13; месяц — в дни 28–34. Считаем заходы и печати."
});
Object.assign(ADM_TXT.ko, {
  texts: "장소 글 수정", txSearch: "장소 이름…", txEdited: "수정됨", txBack: "← 목록",
  txF_name: "이름", txF_place: "위치", txF_legend: "전설", txF_fact: "실제로는", txF_find: "가서 찾아볼 것",
  txSave: "모두에게 저장", txReset: "원래 글로 되돌리기", txResetSure: "정말 되돌릴까요?", txHist: "수정 기록",
  txNote: "수정하면 앱에 바로 반영됩니다. 원래 글은 지워지지 않아 언제든 되돌릴 수 있어요.",
  txOrig: "원래 글", txResetDone: "원래 글로",
  retH: "다시 오는 사람", retDau: "오늘", retWau: "7일", retMau: "30일",
  retFunnel: "최근 30일 신규", retNew: "가입", retKakao: "카카오 로그인", retS1: "첫 도장", retS2: "두 번째 도장", retBack: "다른 날 다시 옴",
  retCoh: "가입 주별", retWk: "주", retN: "인원", retNote: "1일 — 다음 날 방문, 1주 — 7~13일째, 1달 — 28~34일째. 앱 접속과 도장을 셉니다."
});

window.Texts = {
  st: { q: "", id: null, lang: "ko", log: null, sure: false },
  pct: (a, b) => b ? Math.round(a / b * 100) + "%" : "—",

  async load() { this.st.log = null; },

  view() {
    const s = this.st;
    if (s.id) return this.editor();
    const q = s.q.trim().toLowerCase();
    const list = (window.LEGENDS || []).filter(l => !l.user && (!q || [l.name.ko, l.name.ru, l.name.en, l.id].some(x => (x || "").toLowerCase().includes(q))))
      .sort((a, b) => (a.region || "").localeCompare(b.region || "") || a.name.ko.localeCompare(b.name.ko, "ko"));
    return `<div class="search"><input id="tx-q" value="${esc(s.q)}" placeholder="${esc(tx("txSearch"))}"><button data-txq>${tx("find")}</button></div>
      <p class="ameta">${tx("txNote")}</p>
      ${list.slice(0, 120).map(l => `<button class="acard tx-row" data-txopen="${esc(l.id)}"><b>${esc(l.name.ko)}</b>
        <span class="ameta">${esc((REGIONS[l.region] || {})[admLang] || l.region)} · ${esc(l.id)}${l._fixAt ? ` · <b class="tx-ed">✎ ${tx("txEdited")}</b>` : ""}</span></button>`).join("")}`;
  },

  editor() {
    const s = this.st, l = (window.LEGENDS || []).find(x => x.id === s.id);
    if (!l) { s.id = null; return this.view(); }
    const F = ["name", "place", "legend", "fact", "find"];
    const o = l._orig || {};
    return `<button class="btn" data-txback style="width:auto">${tx("txBack")}</button>
      <h3>${esc(l.name.ko)} <span class="ameta">${esc(l.id)}</span></h3>
      <div class="sub-tabs">${["ko", "ru", "en"].map(g => `<button data-txlang="${g}" aria-pressed="${s.lang === g}">${g.toUpperCase()}</button>`).join("")}</div>
      ${F.map(k => { const v = (l[k] || {})[s.lang] || "", orig = (o[k] || {})[s.lang];
        const big = k === "legend" || k === "fact" || k === "find";
        return `<label class="tx-f">${tx("txF_" + k)}
          ${big ? `<textarea id="tx-${k}" rows="${k === "legend" ? 12 : 6}">${esc(v)}</textarea>` : `<input id="tx-${k}" value="${esc(v)}">`}
          ${l._fixAt && orig != null && orig !== v ? `<details class="ameta"><summary>${tx("txOrig")}</summary>${esc(orig)}</details>` : ""}</label>`; }).join("")}
      <div class="arow"><button class="btn ok" data-txsave>${tx("txSave")}</button>
        ${l._fixAt ? (s.sure ? `<button class="btn no" data-txreset="1">${tx("txResetSure")}</button>` : `<button class="btn" data-txreset>${tx("txReset")}</button>`) : ""}</div>
      <h3 class="sub-h">${tx("txHist")}</h3>
      <div class="card">${s.log === null ? "…" : s.log.length ? s.log.map(h => `<div class="ameta">${dt(h.at)} · ${esc(h.nick || "?")}${h.reset ? " · " + tx("txResetDone") : ""}</div>`).join("") : "—"}</div>`;
  },

  // Поля текущего языка сохраняем, остальные языки берём как есть
  collect(l) {
    const s = this.st, out = {};
    for (const k of ["name", "place", "legend", "fact", "find"]) {
      const el = document.getElementById("tx-" + k);
      const cur = { ...(l[k] || {}) };
      if (el) cur[s.lang] = el.value.trim();
      // в базу кладём только то, что отличается от файла
      const o = (l._orig && l._orig[k]) || l[k] || {};
      const diff = {};
      for (const g of ["ko", "ru", "en"]) if (cur[g] && cur[g] !== (o[g] || "")) diff[g] = cur[g];
      if (Object.keys(diff).length) out[k] = diff;
    }
    return out;
  },

  async openLog() {
    const { data } = await db().rpc("admin_text_log", { p_id: this.st.id });
    this.st.log = data || []; draw();
  },

  handles(d) { return ["txq", "txopen", "txback", "txlang", "txsave", "txreset"].some(k => d[k] !== undefined); },
  async click(b) {
    const d = b.dataset, s = this.st;
    if (d.txq !== undefined) { s.q = (document.getElementById("tx-q") || {}).value || ""; return draw(); }
    if (d.txopen) { s.id = d.txopen; s.lang = admLang === "ko" ? "ko" : "ko"; s.sure = false; s.log = null; draw(); return this.openLog(); }
    if (d.txback !== undefined) { s.id = null; return draw(); }
    const l = (window.LEGENDS || []).find(x => x.id === s.id); if (!l) return;
    if (d.txlang) { const data = this.collect(l); this.apply(l, data); s.lang = d.txlang; return draw(); }
    if (d.txsave !== undefined) {
      const data = this.collect(l);
      if (!Object.keys(data).length) return toast(tx("saved"));
      const { data: ok, error } = await db().rpc("admin_save_text", { p_id: l.id, p_data: data });
      if (error || !ok) return toast(tx("err") + (error ? error.message : ""));
      this.apply(l, data); toast(tx("saved")); return this.openLog();
    }
    if (d.txreset !== undefined) {
      if (d.txreset !== "1") { s.sure = true; return draw(); }
      const { error } = await db().rpc("admin_reset_text", { p_id: l.id });
      if (error) return toast(tx("err") + error.message);
      TextFix.unpatch(l.id); s.sure = false; toast(tx("saved")); return this.openLog();
    }
  },
  // Показать правку сразу (как будто пришла с сервера)
  apply(l, data) {
    TextFix.map = TextFix.map || {};
    const at = new Date().toISOString();
    TextFix.map[l.id] = { place_id: l.id, data, updated_at: at };
    if (l._orig) for (const k of TextFix.FIELDS) if (l._orig[k]) l[k] = { ...l._orig[k] };
    TextFix.patch(l);
  },

  // ---------- Удержание (на вкладке обзора) ----------
  ret: null,
  async loadRet() { const { data } = await db().rpc("admin_retention"); this.ret = data || null; },
  retView() {
    const r = this.ret; if (!r) return "";
    const f = r.funnel || {};
    const k = (n, l) => `<div class="kpi"><b>${n ?? 0}</b><span>${l}</span></div>`;
    const step = (n, l, base) => `<div class="ret-step"><span>${l}</span><b>${n ?? 0}</b><i style="width:${base ? Math.round((n || 0) / base * 100) : 0}%"></i><em>${this.pct(n, base)}</em></div>`;
    return `<h3 class="sub-h">${tx("retH")}</h3>
      <div class="kpis">${k(r.dau, tx("retDau"))}${k(r.wau, tx("retWau"))}${k(r.mau, tx("retMau"))}</div>
      <h3 class="sub-h">${tx("retFunnel")}</h3>
      <div class="card ret-funnel">${step(f.new, tx("retNew"), f.new)}${step(f.kakao, tx("retKakao"), f.new)}${step(f.stamp1, tx("retS1"), f.new)}${step(f.stamp2, tx("retS2"), f.new)}${step(f.back, tx("retBack"), f.new)}</div>
      <h3 class="sub-h">${tx("retCoh")}</h3>
      <div class="card"><table class="rp-table"><thead><tr><th>${tx("retWk")}</th><th>${tx("retN")}</th><th>1</th><th>7</th><th>30</th></tr></thead><tbody>
        ${(r.cohorts || []).map(c => `<tr><td>${esc(String(c.wk).slice(5))}</td><td>${c.n}</td><td>${c.age >= 1 ? this.pct(c.d1, c.n) : "…"}</td><td>${c.age >= 7 ? this.pct(c.d7, c.n) : "…"}</td><td>${c.age >= 28 ? this.pct(c.d30, c.n) : "…"}</td></tr>`).join("") || `<tr><td colspan="5">—</td></tr>`}
      </tbody></table><p class="ameta">${tx("retNote")}</p></div>`;
  }
};
