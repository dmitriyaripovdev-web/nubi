// ============================================================
// Оценки и отзывы — только от тех, кто был на месте.
// Легенды: оценить можно после печати. Залы, рыбалка, кемпинги: после отметки
// «Я здесь» по GPS (сервер проверяет расстояние до места).
// Так рейтинг нельзя накрутить с дивана — это наше отличие от обычных карт.
// ============================================================

Object.assign(Server, {
  async rateRpc(fn, args) {
    const { data, error } = await this.db.rpc(fn, args);
    if (error) throw error.message;
    return data;
  }
});

window.Rate = {
  data: {},      // id места -> {avg, n, can, mine, list}
  edit: {},      // id места -> открыта форма
  pick: {},      // id места -> выбранные звёзды в форме
  more: {},      // id места -> показать все отзывы

  async load(target) {
    if ((!srv.ready && !srv.guest) || !Server.db) return;
    try { this.data[target] = await Server.rateRpc("place_ratings", { p_target: target }); } catch (e) { this.data[target] = null; }
    render();
  },

  stars(n, cls = "") { const k = Math.round(n || 0); return `<span class="stars ${cls}" aria-label="${n}">${"★".repeat(k)}${"☆".repeat(5 - k)}</span>`; },

  // Блок на странице места. kind: "legend" — легенда (печать), иначе зал/рыбалка/кемпинг (GPS)
  block(target, kind) {
    if (!srv.ready && !srv.guest) return "";
    const r = this.data[target];
    if (r === undefined) { this.data[target] = null; this.load(target); }
    const id = esc(target);
    const head = r && r.n
      ? `<div class="rhead">${this.stars(r.avg, "big")} <b>${r.avg}</b> <span class="meta">${t("rateN", { n: r.n })}</span></div>`
      : `<p class="meta">${t("rateNone")}</p>`;
    let form = "";
    // Оценки — только со входом через Kakao: иначе отзывы легко накрутить временными аккаунтами
    if (r && !r.mine && profile && !Server.isKakao()) form = `<p class="note">${t("rateNeedKakao")}</p>
        <button class="kakao-btn" data-kakao-link>${KAKAO_SVG}${t("kakaoLink")}</button>`;
    else if (r && (r.can || this.edit[target])) {
      if (r.mine && !this.edit[target]) form = `<div class="rmine">${t("rateMine")} ${this.stars(r.mine.stars)}
          ${r.mine.status === "pending" ? `<span class="meta">${t("ratePending")}</span>` : ""}
          <button class="link" data-rate-edit="${id}">${t("rateChange")}</button></div>`;
      else {
        const s = this.pick[target] || (r.mine && r.mine.stars) || 0;
        form = `<div class="rform"><div class="rpick">${[1, 2, 3, 4, 5].map(i =>
            `<button class="rstar ${i <= s ? "on" : ""}" data-rate-star="${i}" data-rate-t="${id}" aria-label="${i}">★</button>`).join("")}</div>
          <textarea id="rate-body" maxlength="200" rows="2" placeholder="${esc(t("ratePh"))}">${esc((r.mine && r.mine.body) || "")}</textarea>
          <button class="btn" data-rate-send="${id}" ${ui.busy ? "disabled" : ""}>${t("rateSend")}</button></div>`;
      }
    } else if (r) {
      form = kind === "legend"
        ? `<p class="note">🔒 ${t("rateNeedStamp")}</p>`
        : `<button class="btn ghost" data-rate-here="${id}" ${ui.busy ? "disabled" : ""}>${Ico("pin")} ${t("rateHere")}</button>
           <p class="note">${t("rateHereNote")}</p>`;
    }
    const list = r && r.list ? r.list : [];
    const shown = this.more[target] ? list : list.slice(0, 3);
    return `<section class="card rbox"><h3>${t("rateH")}</h3>${head}
      <p class="note">✔ ${t("rateOnly")}</p>
      ${form}
      ${shown.map(x => `<div class="ritem">${this.stars(x.stars)} <b>${esc(x.nick || "—")}</b>
          <span class="meta">${new Date(x.at).toLocaleDateString(t("locale"))}</span>
          <p>${esc(x.body)}</p>${x.mine ? "" : `<button class="link faint" data-rate-report="${esc(x.id)}" data-rate-t="${id}">${t("rateReport")}</button>`}</div>`).join("")}
      ${list.length > 3 && !this.more[target] ? `<button class="link" data-rate-more="${id}">${t("rateMore", { n: list.length })}</button>` : ""}
    </section>`;
  },

  handles(d) { return !!(d.rateEdit || d.rateStar || d.rateSend || d.rateHere || d.rateReport || d.rateMore); },

  async click(b) {
    const d = b.dataset;
    if (d.rateMore) { this.more[d.rateMore] = true; render(); return; }
    if (d.rateEdit) { this.edit[d.rateEdit] = true; render(); return; }
    if (d.rateStar) { this.pick[d.rateT] = +d.rateStar; const txt = document.getElementById("rate-body"); const keep = txt && txt.value; render(); const t2 = document.getElementById("rate-body"); if (t2 && keep) t2.value = keep; return; }
    if (d.rateReport) {
      try { await Server.rateRpc("report_rating", { p_id: d.rateReport }); toast(t("rateReported")); } catch (e) { toast(t("errServer"), true); }
      return;
    }
    if (d.rateHere) {
      ui.busy = true; render();
      try {
        const h = await Geo.locate(true);
        const r = await Server.rateRpc("venue_here", { p_id: d.rateHere, p_lat: h.lat, p_lng: h.lng, p_acc: h.acc });
        if (r && r.ok) { toast(t("rateHereOk")); this.edit[d.rateHere] = true; await this.load(d.rateHere); }
        else if (r && r.reason === "too_far") toast(t("rateTooFar", { d: Geo.format(r.dist, lang), r: Geo.format(r.radius, lang) }), true);
        else toast((I18N[lang].rateErr || I18N.ko.rateErr)[r && r.reason] || t("errServer"), true);
      } catch (err) { toast(err === "denied" ? t("gpsDenied") : t("gpsErr"), true); }
      ui.busy = false; render(); return;
    }
    if (d.rateSend) {
      const target = d.rateSend, s = this.pick[target] || (this.data[target] && this.data[target].mine && this.data[target].mine.stars);
      if (!s) { toast(t("rateNeedStars")); return; }
      const body = ((document.getElementById("rate-body") || {}).value || "").trim();
      ui.busy = true; b.disabled = true;
      try {
        const r = await Server.rateRpc("rate_place", { p_target: target, p_stars: s, p_body: body });
        if (r && r.ok) { toast(r.status === "pending" ? t("ratePending") : t("rateOk"), true); this.edit[target] = false; delete this.pick[target]; await this.load(target); }
        else toast((I18N[lang].rateErr || I18N.ko.rateErr)[r && r.reason] || t("errServer"), true);
      } catch (e) { toast(t("errServer"), true); }
      ui.busy = false; render();
    }
  }
};
