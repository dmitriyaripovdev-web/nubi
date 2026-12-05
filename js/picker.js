// ============================================================
// «Подобрать место» — фильтры как в магазине: время, как добираюсь, с кем, что хочется, о чём желание.
// Всё необязательно. Выбранное видно строкой чипов над списком, снимается одним нажатием.
// Запоминается только до конца дня (желание временное — завтра снова все места).
// Метки тем желаний расставлены по текстам легенд — команда может поправить список ниже.
// ============================================================
window.PICK_TAGS = {
  // о чём желание → места, где по преданию об этом молились или история об этом
  study:    ["pj_palhakgol", "sw_igo", "pj_hwaseokjeong", "sw_paldalsan", "chamseong", "os_gwollisa", "os_pilbongsan", "as_seongho", "yi_munsusan", "as_danwon", "sn_ibaejae", "pt_sudosa", "gp_surisa", "gmp_hyanggyo", "ay_gyohwa", "gmp_jojeon", "nyj_dasan", "gj_cheonjin", "gj_chilsa", "uj_seogye", "uj_suraksan", "yj_bukchang", "yc_heomok"],
  health:   ["geumbul", "sw_nosaegol", "pj_jangmyeongsan", "yeogae", "jeunggeo", "yi_mipyeong", "gp_dangsup", "gm_hoenamu", "gc_chanumul", "hn_deokpung", "yc_bulgyeon", "yj_cheongyeok", "dd_amgakmun"],
  love:     ["hongnang", "pj_hongrang", "swingil", "nunmul", "jebudo", "as_byeolmang", "gp_gamtu", "gy_gobong", "hn_domi", "gj_maehwa", "gj_gamaso", "yj_maebongjae", "dd_yoseok"],
  children: ["pj_jangmyeongsan", "pj_yongmi", "aegineung", "yongju", "as_jeolgol", "sn_bongguksa", "gp_dorae", "gj_gamaso", "yj_biam"],
  work:     ["pj_yongsangsa", "mubongsan", "bonghyeol", "ssangbongsan", "cheondeungsan", "chamseong", "os_omijang", "yi_yangji", "sn_yuldong", "pt_daedong", "pt_mangisa", "ay_manghae", "asg_taepyeong", "gm_ori", "gm_muui", "bc_wonmi", "gy_choeyeong", "gm_jeongwonyong", "nyj_chungnyeong", "gr_ssalbawi", "gj_bunwon", "uj_hoeryong", "yj_baekingeol"],
  family:   ["yongju", "choerubaek", "igon", "hyoja-tiger", "pj_bogwangsa", "jeunggeo", "pj_soryeongwon", "yi_seokdam", "yi_saenggeo", "as_jinejangteo", "as_byeolmang", "yi_halmisanseong", "sn_bongguksa", "gp_dorae", "pt_mangha", "gp_jeong", "sn_manggyeongam", "uw_morak", "ay_manan", "uw_sageun", "sh_gunja", "gmp_jangneung", "gy_bapalmeoni", "uw_obong", "sh_hayeon", "hn_bonghak", "gj_eommi", "gr_mangu", "yc_namsunha", "uj_jeonjwa"],
  // у воды: реки, пруды, колодцы, море
  water:    ["bangamot", "yongsudong", "nangseom", "yukgyodong", "hyeongdo", "jebudo", "geumbul", "yeogae", "salgoji",
             "sw_yongyeon", "sw_manseok", "sw_seoho", "sw_nosaegol", "pj_jangjamot", "pj_yeoeumtan", "pj_gongsumul", "pj_okdollae", "pj_imjinnaru", "pj_yongyeon", "as_jaetmeori", "as_byeolmang", "as_soreung", "as_wangjumul", "as_gubongdo", "yi_yongdeoksa", "as_jinejangteo", "sn_tancheon", "sn_yuldong", "sn_pangyo", "pt_simboksa", "pt_noeul", "pt_sudosa", "gp_galchi", "sn_galmachi", "ay_manghae", "ay_manan", "sh_gwangok", "sh_oido", "gmp_sondol", "gy_haengju", "gmp_yonghwa", "gm_gureum", "nyj_paldang", "nyj_sujongsa", "hn_misa", "gr_jangja", "gr_wangsuk", "hn_deokpung", "gj_gamaso", "gj_gonjiam", "hn_domi", "yc_sungui", "yc_gorangpo", "yj_biam", "dd_jajaeam", "yj_motmal", "uj_suraksan"]
};

window.Pick = {
  Q: {
    time: ["h1", "half", "day"],
    how: ["walk", "bus", "car"],
    who: ["solo", "two", "kids", "friends"],
    want: ["wish", "history", "nature", "sport", "fish", "camp"],
    topic: ["study", "health", "love", "children", "work", "family"]
  },
  // радиус поиска (км) по способу передвижения и времени
  R: { walk: { h1: 1.5, half: 3, day: 5 }, bus: { h1: 5, half: 12, day: 20 }, car: { h1: 12, half: 30, day: 50 } },

  get() {
    const s = store.get("pick", null);
    if (!s || s.day !== kstDay(Date.now())) return {};   // вчерашний подбор не тащим
    return s.v || {};
  },
  set(v) { store.set("pick", { day: kstDay(Date.now()), v }); },
  on() { return Object.keys(this.get()).length > 0; },

  mountain(l) { return difficulty(l) >= 30; },
  hour() { return +new Date().toLocaleString("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", hour12: false }); },

  // Подходит ли место и насколько (больше — лучше)
  score(l, v) {
    let s = 0;
    const tags = id => Object.entries(PICK_TAGS).filter(([, ids]) => ids.includes(id)).map(([k]) => k);
    const tg = tags(l.id), wish = Wish.is(l.id), mount = this.mountain(l);
    if (v.want === "wish") { if (!wish && !(v.topic && tg.includes(v.topic))) return null; s += wish ? 2 : 0; }
    if (v.topic) { if (tg.includes(v.topic)) s += 3; else if (v.want === "wish") s -= 1; }
    if (v.want === "nature") { if (!mount && !tg.includes("water")) return null; s += 2; }
    if (v.want === "history" && typeof STORY_TYPE !== "undefined" && ["history", "legend"].includes(STORY_TYPE[l.id])) s += 1;
    // с детьми и «на час» — без тяжёлых подъёмов; вечером в горы не отправляем
    if (mount && (v.who === "kids" || v.time === "h1" || this.hour() >= 17)) return null;
    if (v.who === "two" && (tg.includes("love") || wish)) s += 1;
    if (!visits[l.id]) s += 1.5;   // где ещё не был — выше
    return s;
  },

  apply(list) {
    const v = this.get();
    const km = this.R[v.how || "walk"][v.time || "half"] * (v.how ? 1 : 2);
    const out = [];
    for (const l of list) {
      const p = pos(l);
      if (Geo.last && p && Geo.distance(Geo.last, p) > km * 1000) continue;
      const s = this.score(l, v); if (s === null) continue;
      out.push({ l, s, d: Geo.last && p ? Geo.distance(Geo.last, p) : 1e9 });
    }
    out.sort((a, b) => b.s - a.s || a.d - b.d);
    this.last = out.map(o => o.l);
    return this.last;
  },

  // Почему это место подходит (для первой карточки)
  why(l) {
    const v = this.get(), r = [];
    const tg = Object.entries(PICK_TAGS).filter(([, ids]) => ids.includes(l.id)).map(([k]) => k);
    if (v.topic && tg.includes(v.topic)) r.push(t("pkWhy_" + v.topic));
    else if (Wish.is(l.id) && v.want === "wish") r.push(t("pkWhyWish"));
    if (!this.mountain(l)) r.push(t("pkWhyFlat")); else r.push(t("pkWhyMount"));
    if (tg.includes("water")) r.push(t("pkWhyWater"));
    if (!visits[l.id]) r.push(t("pkWhyNew"));
    const cp = (Coupon.list || []).find(c => pos(l) && Geo.distance(pos(l), c) <= 1500);
    if (cp) r.push(t("pkWhyCoupon"));
    return r.join(" · ");
  },

  // Кнопка и строка выбранных фильтров над списком легенд
  // plain — без счётчика (в разделах спорт / рыбалка / кемпинг фильтры легенд не действуют)
  bar(plain) {
    const v = plain ? {} : this.get(), keys = Object.keys(v);
    return `<button class="chip pick-chip ${keys.length ? "on" : ""}" data-pick-open>${Ico("target")} ${t(keys.length ? "pkEdit" : "pkBtn")}${keys.length ? ` <b>${keys.length}</b>` : ""}</button>`;
  },
  chips() {
    const v = this.get(), keys = Object.keys(v);
    if (!keys.length) return "";
    return `<div class="filters pick-row">${keys.map(k => `<button class="chip on" data-pick-del="${k}">${esc(t("pk_" + k + "_" + v[k]))} ✕</button>`).join("")}
      <button class="link" data-pick-reset>${t("pkReset")}</button></div>`;
  },
  // Лучшее место сверху списка
  top(list) {
    if (!this.on()) return "";
    if (!Geo.last) return `<div class="msg">${t("pkNeedGps")} <button class="link" data-near>${t("nearMe").replace(/^📍\s*/, "")}</button></div>`;
    const l = list[0];
    if (!l) return `<div class="empty-feed"><span>${Ico("target")}</span><p class="meta">${t("pkNone")}</p></div>`;
    const d = distTo(l);
    return `<div class="card pick-top"><span class="eyebrow">${t("pkBest")}</span>
      <button class="pick-hit" data-open="${esc(l.id)}">${thumbHtml(l, "thumb")}<span class="nb-txt"><b>${esc(tr(l.name))}</b>
        <span class="meta">${d != null ? Geo.format(d, lang) + " · " : ""}${esc(this.why(l))}</span></span>${Ico("next")}</button>
      <div class="row"><a class="btn ghost" href="https://map.kakao.com/link/to/${encodeURIComponent(tr(l.name))},${pos(l).lat},${pos(l).lng}" target="_blank" rel="noopener">${Ico("route")} ${t("pkGo")}</a>
        <button class="btn ghost" data-pick-share="${esc(l.id)}">${Ico("share")} ${t("pkShare")}</button></div></div>
      ${list.length > 1 ? `<h3 class="sub-h">${t("pkMore", { n: list.length - 1 })}</h3>` : ""}`;
  },

  // Панель фильтров (снизу)
  open() {
    const box = Meet.screen("pick");
    const st = { ...this.get() };
    const draw = () => {
      const sec2 = ["sport", "fish", "camp"].includes(st.want);
      const n = sec2 ? null : (() => { const save = this.get(); this.set(st); const c = this.apply(all()).length; this.set(save); return c; })();
      box.innerHTML = `<div class="mtop"><button class="mx" data-mx aria-label="←">${Ico("close")}</button><b>${t("pkH")}</b><button class="link" data-pk-clear>${t("pkReset")}</button></div>
        <div class="mbody">
          <p class="meta">${t("pkLead")}</p>
          ${["want", "time", "how", "who"].concat(st.want === "wish" ? ["topic"] : []).map(q => `<span class="od-lbl">${t("pkQ_" + q)}</span>
            <div class="filters wrap">${this.Q[q].map(a => `<button class="chip" data-pk="${q}:${a}" aria-pressed="${st[q] === a}">${esc(t("pk_" + q + "_" + a))}</button>`).join("")}</div>`).join("")}
        </div>
        <div class="mfoot"><button class="btn" data-pk-go>${sec2 ? t("pkGoSec", { s: I18N[lang].secs[st.want][0] }) : t("pkShow", { n })}</button></div>`;
    };
    draw();
    box.onclick = e => {
      if (e.target.closest("[data-mx]")) return box.close();
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.pk) { const [q, a] = b.dataset.pk.split(":"); if (st[q] === a) delete st[q]; else st[q] = a; if (q === "want" && a !== "wish") delete st.topic; return draw(); }
      if (b.hasAttribute("data-pk-clear")) { for (const k in st) delete st[k]; return draw(); }
      if (b.hasAttribute("data-pk-go")) {
        box.close();
        // спорт / рыбалка / кемпинг — в свой раздел, ближние сверху
        if (["sport", "fish", "camp"].includes(st.want)) {
          sec = st.want; store.set("sec", sec);
          ui = { ...ui, tab: "plist", openPlace: null, openId: null }; render(); window.scrollTo(0, 0);
          if (!Geo.last) Geo.locate().then(() => render()).catch(() => {});
          return;
        }
        this.set(st);
        ui = { ...ui, tab: "walk", openId: null, routeId: null, region: "all" }; render(); window.scrollTo(0, 0);
        if (!Geo.last) Geo.locate().then(async () => { await Data.loadMany(Data.areasAt(Geo.last)); render(); }).catch(() => {});
      }
    };
  },

  async share(id) {
    const l = byId(id); if (!l) return;
    const url = location.origin + location.pathname.replace(/[^/]*$/, "") + "?l=" + encodeURIComponent(id);
    const text = t("pkShareText", { p: tr(l.name) });
    try {
      if (navigator.share) await navigator.share({ title: "누비", text, url });
      else { await navigator.clipboard.writeText(text + " " + url); toast(t("pkCopied")); }
    } catch (e) {}
  },

  handles(d, b) { return ["pickOpen", "pickDel", "pickReset", "pickShare"].some(k => d[k] !== undefined); },
  click(b) {
    const d = b.dataset;
    if (d.pickOpen !== undefined) return this.open();
    if (d.pickShare) return this.share(d.pickShare);
    if (d.pickReset !== undefined) { store.del("pick"); return render(); }
    if (d.pickDel) { const v = this.get(); delete v[d.pickDel]; if (d.pickDel === "want") delete v.topic; this.set(v); return render(); }
  }
};
