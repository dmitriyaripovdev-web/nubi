// ============================================================
// Эстафета оберега: возьми оберег у места → за 7 дней отнеси к месту, подходящему по истории
// (не ближе 2 км) → оставь там. Дальше его несёт следующий. Не успел — оберег вернётся сам.
// Сервер: 30_ЭСТАФЕТА_ОБЕРЕГА.sql
// ============================================================
Object.assign(window.Server, {
  async aRpc(fn, args) { const { data, error } = await this.db.rpc(fn, args || {}); if (error) throw error.message; return data; },
  amuletsList() { return this.aRpc("amulets_list"); },
  amuletHistory(id) { return this.aRpc("amulet_history", { p_id: id }); },
  amuletTake(id, h) { return this.aRpc("amulet_take", { p_id: id, p_lat: h.lat, p_lng: h.lng, p_acc: h.acc }); },
  amuletDrop(id, place, h) { return this.aRpc("amulet_drop", { p_id: id, p_place: place, p_lat: h.lat, p_lng: h.lng, p_acc: h.acc }); }
});

window.Amulet = {
  list: null, busy: false,
  async load(force) {
    if (!srv.ready || !Server.db || (this.list && !force)) return;
    if (!this.list) this.list = [];
    try { this.list = (await Server.amuletsList()) || []; } catch (e) { return; }
    render();
  },
  mine() { return (this.list || []).find(a => a.mine) || null; },
  here(id) { return (this.list || []).filter(a => a.place_id === id && !a.carried); },
  daysLeft(a) { return Math.max(0, Math.ceil((new Date(a.due_at) - Date.now()) / 864e5)); },
  goalText(a) { return t("amGoal_" + a.goal); },
  stats(a) { return t("amStats", { p: a.people || 0, l: a.legs || 0, k: a.km || 0 }); },

  // Ближайшие места, куда можно отнести мой оберег
  targetsNear(a, n = 4) {
    const from = Geo.last || (byId(a.from_place) && pos(byId(a.from_place)));
    const fp = byId(a.from_place) && pos(byId(a.from_place));
    return (a.targets || []).filter(id => id !== a.from_place).map(byId).filter(l => l && pos(l))
      .filter(l => !fp || Geo.distance(fp, pos(l)) >= 2000)
      .map(l => ({ l, d: from ? Geo.distance(from, pos(l)) : null })).sort((x, y) => (x.d ?? 1e9) - (y.d ?? 1e9)).slice(0, n);
  },

  // На странице легенды
  legendCard(l) {
    if (!srv.ready || !this.list || l.user) return "";
    const my = this.mine();
    let out = "";
    // мой оберег можно оставить здесь
    if (my && l.id !== my.from_place && (my.targets || []).includes(l.id)) {
      const fp = byId(my.from_place) && pos(byId(my.from_place)), lp = pos(l);
      const far = !fp || !lp || Geo.distance(fp, lp) >= 2000;
      out += `<div class="card am-card drop"><div class="am-head"><span class="am-ico">${Ico("amulet")}</span><div><b>${esc(tr(my.name))}</b>
          <span class="meta">${t("amYouCarry")}</span></div></div>
        ${far ? `<p>${t("amDropHere")}</p><button class="btn" data-am-drop="${esc(my.id)}:${esc(l.id)}" ${this.busy ? "disabled" : ""}>${t("amDropBtn")}</button>`
          : `<p class="meta warn">${t("amTooClose")}</p>`}</div>`;
    }
    // здесь лежит оберег
    for (const a of this.here(l.id)) {
      out += `<div class="card am-card"><div class="am-head"><span class="am-ico">${Ico("amulet")}</span><div><b>${esc(tr(a.name))}</b>
          <span class="meta">${t("amLiesHere")}</span></div></div>
        <p>${esc(tr(a.story))}</p>
        <p class="meta">${Ico("route")} ${t("amCarryTo", { g: this.goalText(a) })} · ${t("amRules")}</p>
        <p class="meta">${esc(this.stats(a))}</p>
        ${my ? `<p class="meta">${t("amHaveOne")}</p>`
          : Server.isKakao() ? `<button class="btn ghost" data-am-take="${esc(a.id)}" ${this.busy ? "disabled" : ""}>${Ico("amulet")} ${t("amTakeBtn")}</button>`
          : `<p class="meta">${t("amNeedKakao")}</p>`}
        <button class="link" data-am-hist="${esc(a.id)}">${t("amHistBtn")}</button></div>`;
    }
    return out;
  },

  // В профиле: мой оберег и куда его нести
  meCard() {
    const a = this.mine(); if (!a) return "";
    const near = this.targetsNear(a);
    const left = this.daysLeft(a);
    return `<div class="card am-card mine"><div class="am-head"><span class="am-ico">${Ico("amulet")}</span><div><b>${esc(tr(a.name))}</b>
        <span class="meta ${left <= 1 ? "warn" : ""}">${t("amLeft", { n: left })}</span></div></div>
      <p class="meta">${t("amCarryTo", { g: this.goalText(a) })}</p>
      ${near.length ? `<div class="nb-body">${near.map(o => `<button class="nb-row" data-open="${esc(o.l.id)}"><span class="nb-ico">${Ico("pin")}</span>
          <span class="nb-txt"><b>${esc(tr(o.l.name))}</b><span class="meta">${esc(regionName(o.l.region))}</span></span>
          ${o.d != null ? `<span class="nb-d">${Geo.format(o.d, lang)}</span>` : ""}</button>`).join("")}</div>` : ""}
      <p class="note">${t("amMineNote")}</p></div>`;
  },

  // История оберега
  async history(id) {
    const a = (this.list || []).find(x => x.id === id); if (!a) return;
    const box = Meet.screen("amh");
    box.innerHTML = `<div class="mtop"><button class="mx" data-mx aria-label="←">${Ico("back")}</button><b>${esc(tr(a.name))}</b><span></span></div>
      <div class="mbody"><p>${esc(tr(a.story))}</p><p class="meta">${esc(this.stats(a))}</p><div id="am-legs"><p class="meta">${t("loading")}</p></div></div>`;
    box.onclick = e => { if (e.target.closest("[data-mx]")) box.close(); };
    let legs = [];
    try { legs = (await Server.amuletHistory(id)) || []; } catch (e) {}
    const name = pid => { const l = byId(pid); return l ? tr(l.name) : pid; };
    const el = box.querySelector("#am-legs"); if (!el) return;
    el.innerHTML = legs.length ? `<ol class="am-legs">${legs.map(g => `<li><b>${esc(name(g.from))} → ${esc(name(g.to))}</b>
        <span class="meta">${g.km} ${t("km")} · ${esc(g.nick || "?")}${g.me ? " (" + t("you") + ")" : ""} · ${esc(cpDay(g.at))}</span></li>`).join("")}</ol>`
      : `<p class="meta">${t("amNoHist")}</p>`;
  },

  ERR: ["need_kakao", "have_one", "taken", "too_far", "low_accuracy", "no_coords", "just_left", "wrong_place", "too_close", "not_yours"],
  handles(d) { return !!(d.amTake || d.amDrop || d.amHist); },
  async click(b) {
    const d = b.dataset;
    if (d.amHist) return this.history(d.amHist);
    if (this.busy) return;
    this.busy = true; render();
    let here;
    try { toast(t("locating")); here = await Geo.locate(true); }
    catch (e) { this.busy = false; render(); return toast(t(e === "denied" ? "gpsDenied" : "gpsErr"), true); }
    try {
      const r = d.amTake ? await Server.amuletTake(d.amTake, here)
        : await Server.amuletDrop(d.amDrop.split(":")[0], d.amDrop.split(":")[1], here);
      if (!r || !r.ok) toast(this.ERR.includes(r && r.reason) ? t("amErr_" + r.reason) : t("errServer"), true);
      else toast(d.amTake ? t("amTaken") : t("amDropped", { k: r.km, n: r.legs }), true);
    } catch (e) { toast(t("errServer"), true); }
    this.busy = false;
    await this.load(true);
  }
};
