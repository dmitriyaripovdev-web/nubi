// ============================================================
// Уведомления на телефон (Web Push) и подписка на места.
// Что приходит: сообщение в чате встречи, отмена встречи, «встреча через час»,
// «купон скоро сгорит», новая акция у места из подписок.
// На iPhone уведомления работают только если 누비 добавлено на экран «Домой» (iOS 16.4+).
// Сервер: 27_УВЕДОМЛЕНИЯ.sql + функция push-send.
// ============================================================

Object.assign(window.Server, {
  async pRpc(fn, args) {
    const { data, error } = await this.db.rpc(fn, args || {});
    if (error) throw error.message;
    return data;
  },
  pushKey() { return this.pRpc("push_public_key"); },
  pushSub(j) { return this.pRpc("push_subscribe", { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth }); },
  pushUnsub(endpoint) { return this.pRpc("push_unsubscribe", { p_endpoint: endpoint }); },
  followPlace(id, on) { return this.pRpc("follow_place", { p_place: id, p_on: on }); },
  myFollows() { return this.pRpc("my_follows"); }
});

window.Push = {
  on: null,            // "on" | "off" | "denied" | "no" — пока не узнали: null
  follows: null,       // Set id мест, на которые подписан человек

  supported() { return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window; },
  ios() { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); },
  standalone() { return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; },

  async sub() {
    const reg = await navigator.serviceWorker.ready;
    return reg.pushManager.getSubscription();
  },
  async check() {
    if (!this.supported()) { this.on = this.ios() && !this.standalone() ? "ios" : "no"; return this.on; }
    if (Notification.permission === "denied") { this.on = "denied"; return this.on; }
    try { this.on = (await this.sub()) ? "on" : "off"; } catch (e) { this.on = "off"; }
    return this.on;
  },
  // При запуске: если уведомления уже включены — заново отдаём подписку серверу
  // (после входа через Kakao у человека другой аккаунт), и загружаем подписки на места.
  async refresh() {
    await this.check();
    if (this.on === "on" && Server.user) { try { const s = await this.sub(); if (s) await Server.pushSub(s.toJSON()); } catch (e) {} }
    if (Server.user) { try { this.follows = new Set((await Server.myFollows()) || []); } catch (e) { this.follows = new Set(); } }
    render();
  },

  async enable() {
    if (this.ios() && !this.standalone()) { toast(t("pushIosHint"), true); return false; }
    if (!this.supported()) { toast(t("pushNo"), true); return false; }
    const perm = await Notification.requestPermission();
    if (perm !== "granted") { this.on = perm === "denied" ? "denied" : "off"; render(); toast(t("pushDenied"), true); return false; }
    try {
      const key = await Server.pushKey();
      if (!key) throw "nokey";
      const reg = await navigator.serviceWorker.ready;
      const s = (await reg.pushManager.getSubscription()) ||
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: this.u8(key) }));
      await Server.pushSub(s.toJSON());
      this.on = "on"; render(); toast(t("pushOnOk"), true);
      return true;
    } catch (e) { toast(t("pushErr"), true); return false; }
  },
  async disable() {
    try { const s = await this.sub(); if (s) { await Server.pushUnsub(s.endpoint).catch(() => {}); await s.unsubscribe(); } } catch (e) {}
    this.on = "off"; render(); toast(t("pushOffOk"));
  },
  u8(b64) {
    const pad = "=".repeat((4 - b64.length % 4) % 4);
    const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(raw, c => c.charCodeAt(0));
  },

  // ---------- Карточка в профиле ----------
  meCard() {
    if (!srv.ready || !Server.user) return "";
    if (this.on === null) { this.check().then(() => { if (ui.tab === "me") render(); }); return ""; }
    const st = this.on;
    return `<div class="card soft push-card"><h3>${Ico("bell")} ${t("pushH")}</h3>
      <p class="meta">${t("pushText")}</p>
      ${st === "on" ? `<p class="meta okline">${Ico("check")} ${t("pushIsOn")}</p><button class="btn ghost" data-push-off>${t("pushOff")}</button>`
        : st === "off" ? `<button class="btn" data-push-on>${Ico("bell")} ${t("pushOn")}</button>`
        : st === "denied" ? `<p class="meta warn">${t("pushDeniedLong")}</p>`
        : st === "ios" ? `<p class="meta">${t("pushIosHint")}</p>`
        : `<p class="meta">${t("pushNo")}</p>`}
    </div>`;
  },
  // Короткая подсказка там, где уведомления особенно нужны (встреча, подписка)
  nudge(key) {
    if (this.on !== "off") return "";
    return `<div class="push-nudge">${Ico("bell")}<span>${t(key)}</span><button class="btn ghost" data-push-on>${t("pushOnShort")}</button></div>`;
  },

  // ---------- Подписка на место ----------
  following(id) { return !!(this.follows && this.follows.has(id)); },
  followBtn(p) {
    const i = Owner.get(p.id);
    if (!srv.ready || !Server.user || !i || !i.owner_id || i.owner_id === Server.user.id) return "";
    const f = this.following(p.id);
    return `<button class="btn ${f ? "ghost" : ""} follow-btn" data-follow="${esc(p.id)}" aria-pressed="${f}">${Ico(f ? "check" : "bell")} ${t(f ? "followOn" : "followOff")}</button>
      ${f ? this.nudge("pushNudgeFollow") : `<p class="meta">${t("followHint")}</p>`}`;
  },

  handles(d) { return d.pushOn !== undefined || d.pushOff !== undefined || !!d.follow; },
  async click(b) {
    const d = b.dataset;
    if (d.pushOn !== undefined) return this.enable();
    if (d.pushOff !== undefined) return this.disable();
    if (d.follow) {
      const id = d.follow, on = !this.following(id);
      b.disabled = true;
      try {
        await Server.followPlace(id, on);
        if (!this.follows) this.follows = new Set();
        on ? this.follows.add(id) : this.follows.delete(id);
        toast(t(on ? "followOnOk" : "followOffOk"));
        if (on && this.on === "off") await this.enable();
      } catch (e) { toast(t("errServer"), true); }
      b.disabled = false; render();
    }
  }
};
