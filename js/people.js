// ============================================================
// 누비 — фото профиля, «о себе», карточка человека и «Мои люди»
// Сервер: 39_ПРОФИЛЬ_ЛЮДИ_АККАУНТ.sql
// Безопасность: никому не показываем, где и когда человек ставил печати — только сколько.
// «Своими» становятся только после общей встречи или по приглашению, и только взаимно.
// ============================================================

const INTERESTS = ["legend", "hike", "run", "bike", "soccer", "tennis", "badm", "pingpong", "basket", "base",
  "golf", "bowl", "pool", "gym", "climb", "fish", "camp", "photo"];
const INT_ICON = { legend: "📜", hike: "⛰️", run: "🏃", bike: "🚴", soccer: "⚽", tennis: "🎾", badm: "🏸", pingpong: "🏓",
  basket: "🏀", base: "⚾", golf: "🏌️", bowl: "🎳", pool: "🏊", gym: "💪", climb: "🧗", fish: "🎣", camp: "⛺", photo: "📷" };
// Готовые картинки вместо фото — для тех, кто не хочет показывать лицо
const AVA_PRESETS = { tiger: "🐯", magpie: "🐦", crane: "🦢", deer: "🦌", turtle: "🐢", dragon: "🐉",
  fox: "🦊", rabbit: "🐰", bear: "🐻", cat: "🐱", dog: "🐶", owl: "🦉" };

// ---------- Аватар ----------
const Ava = {
  url(path) {
    try { return Server.db ? Server.db.storage.from("avatars").getPublicUrl(path).data.publicUrl : ""; } catch (e) { return ""; }
  },
  // av — 'preset:tiger', путь в хранилище, blob-адрес (предпросмотр) или пусто
  html(av, nick, cls = "") {
    if (av && av.startsWith("preset:") && AVA_PRESETS[av.slice(7)]) return `<span class="ava preset ${cls}">${AVA_PRESETS[av.slice(7)]}</span>`;
    const letter = esc(((nick || "?").trim()[0] || "?").toUpperCase());
    if (av) {
      const src = av.startsWith("blob:") ? av : this.url(av);
      if (src) return `<span class="ava pic ${cls}" data-letter="${letter}"><img src="${esc(src)}" alt="" loading="lazy" onerror="this.parentNode.textContent=this.parentNode.dataset.letter"></span>`;
    }
    return `<span class="ava ${cls}">${letter}</span>`;
  },
  mine(cls) { return this.html(profile && profile.avatar, profile && profile.nick, cls); },
  // Фото → квадрат 320×320 JPEG (обрезаем по центру), чтобы весило ~30 КБ
  async square(file) {
    const bmp = await createImageBitmap(file);
    const s = Math.min(bmp.width, bmp.height);
    const c = document.createElement("canvas"); c.width = c.height = 320;
    c.getContext("2d").drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, 320, 320);
    if (bmp.close) bmp.close();
    return await new Promise(ok => c.toBlob(ok, "image/jpeg", 0.82));
  }
};

// Профиль с сервера → то, что храним на телефоне
function profFrom(sp, keep) {
  return { nick: sp.nick, title: sp.title || (keep && keep.title) || null, avatar: sp.avatar || null,
    home_area: sp.home_area || null, interests: sp.interests || [], bio: sp.bio || null };
}

// ---------- Редактирование профиля ----------
const Prof = {
  // Черновик: копия полей + новое фото (blob) до сохранения
  start() {
    ui.pd = { avatar: profile.avatar || null, home_area: profile.home_area || null, interests: [...(profile.interests || [])],
      bio: profile.bio || "", nick: profile.nick, blob: null, preview: null, presets: false };
    ui.editing = true; render();
  },
  // Сохраняем то, что уже введено, перед перерисовкой
  keep() {
    const d = ui.pd; if (!d) return;
    const g = id => document.getElementById(id);
    if (g("e-nick")) d.nick = g("e-nick").value;
    if (g("e-bio")) d.bio = g("e-bio").value;
    if (g("e-area")) d.home_area = g("e-area").value || null;
  },
  form() {
    const d = ui.pd;
    const avNow = d.preview || d.avatar;
    const online = srv.ready;
    const areas = GG_CITIES.filter(a => REGIONS[a]);
    return `<form id="editForm" class="profedit">
      <div class="pe-ava">${Ava.html(avNow, d.nick, "big")}
        <div class="pe-ava-btns">${online ? `
          <label class="btn ghost small">${Ico("camera")} ${t("pPhoto")}<input type="file" id="pd-file" accept="image/*" hidden></label>
          <button class="btn ghost small" type="button" data-pd-presets>${t("pPresets")}</button>
          ${avNow ? `<button class="link" type="button" data-pd-noava>${t("pNoAva")}</button>` : ""}` : `<p class="meta">${t("pOfflineAva")}</p>`}
        </div></div>
      ${d.presets ? `<div class="pe-presets">${Object.keys(AVA_PRESETS).map(k =>
        `<button type="button" class="ava preset" data-pd-preset="${k}" aria-pressed="${d.avatar === "preset:" + k && !d.preview}">${AVA_PRESETS[k]}</button>`).join("")}</div>` : ""}
      <p class="note">${t("pPhotoNote")}</p>
      <label for="e-nick">${t("wNick")}<input id="e-nick" maxlength="12" value="${esc(d.nick)}"></label>
      <label for="e-area">${t("pArea")}<select id="e-area"><option value="">${t("pAreaNone")}</option>
        ${areas.map(a => `<option value="${a}" ${d.home_area === a ? "selected" : ""}>${esc(regionName(a))}</option>`).join("")}</select>
        <small class="meta">${t("pAreaHint")}</small></label>
      <div class="pe-int"><b>${t("pInterests")}</b><small class="meta">${t("pInterestsHint")}</small>
        <div class="filters wrap">${INTERESTS.map(k => `<button type="button" class="chip" data-pd-int="${k}" aria-pressed="${d.interests.includes(k)}">${INT_ICON[k]} ${esc(t("int_" + k))}</button>`).join("")}</div></div>
      <label for="e-bio">${t("pBio")}<input id="e-bio" maxlength="60" value="${esc(d.bio || "")}" placeholder="${esc(t("pBioPh"))}"></label>
      <div class="row"><button class="btn" type="submit">${t("save")}</button><button class="btn ghost" type="button" data-cancel>${t("cancel")}</button></div>
    </form>`;
  },
  // Клики внутри формы (вызывает app.js). true — клик обработан
  click(b) {
    const d = b.dataset, pd = ui.pd; if (!pd) return false;
    if (b.hasAttribute("data-pd-presets")) { this.keep(); pd.presets = !pd.presets; render(); return true; }
    if (d.pdPreset) { this.keep(); pd.avatar = "preset:" + d.pdPreset; pd.blob = null; pd.preview = null; render(); return true; }
    if (b.hasAttribute("data-pd-noava")) { this.keep(); pd.avatar = null; pd.blob = null; pd.preview = null; render(); return true; }
    if (d.pdInt) {
      this.keep();
      const i = pd.interests.indexOf(d.pdInt);
      if (i >= 0) pd.interests.splice(i, 1); else if (pd.interests.length < 12) pd.interests.push(d.pdInt);
      render(); return true;
    }
    return false;
  },
  async file(input) {
    const f = input.files && input.files[0]; if (!f) return;
    this.keep();
    try {
      const blob = await Ava.square(f);
      if (ui.pd.preview) URL.revokeObjectURL(ui.pd.preview);
      ui.pd.blob = blob; ui.pd.preview = URL.createObjectURL(blob); ui.pd.presets = false;
      render();
    } catch (e) { toast(t("pPhotoErr"), true); }
  },
  // Сохранение (из submit формы). Возвращает true, если всё хорошо
  async save() {
    this.keep();
    const d = ui.pd;
    const nick = (d.nick || "").trim();
    if (nick.length < 2 || nick.length > 12) { toast(t("nickErr")); return false; }
    const fields = { nick, home_area: d.home_area || null, interests: d.interests, bio: (d.bio || "").trim() || null, avatar: d.avatar };
    if (srv.ready) {
      try {
        if (d.blob) {
          const path = `${Server.user.id}/a-${Date.now()}.jpg`;
          const { error } = await Server.db.storage.from("avatars").upload(path, d.blob, { contentType: "image/jpeg", upsert: true });
          if (error) throw "photo";
          fields.avatar = path;
        }
        await Server.updateProfile(fields);
        // старое фото больше не нужно
        const old = profile.avatar;
        if (old && old !== fields.avatar && !old.startsWith("preset:")) Server.db.storage.from("avatars").remove([old]).catch(() => {});
      } catch (err) {
        toast(err === "taken" ? t("nickTaken") : err === "bad" ? t("nickBad") : /bad_bio/.test(String(err)) ? t("pBioBad")
          : err === "photo" ? t("pPhotoErr") : t("errServer"));
        return false;
      }
    } else { fields.avatar = profile.avatar; }   // без сервера фото не сохранить
    if (d.preview) URL.revokeObjectURL(d.preview);
    Object.assign(profile, fields); store.set("profile", profile);
    ui.pd = null;
    return true;
  },
  // Строка «о себе» под ником в профиле
  about(p) {
    const bits = [];
    if (p.home_area && REGIONS[p.home_area]) bits.push(`${Ico("pin")} ${esc(regionName(p.home_area))}`);
    const ints = (p.interests || []).map(k => INT_ICON[k] || "").join(" ");
    return `${bits.length ? `<div class="meta">${bits.join(" · ")}</div>` : ""}
      ${p.bio ? `<div class="pbio">${esc(p.bio)}</div>` : ""}
      ${ints ? `<div class="pints" title="${esc((p.interests || []).map(k => t("int_" + k)).join(", "))}">${ints}</div>` : ""}`;
  }
};

// ---------- «Мои люди» ----------
const People = {
  data: null, at: 0,
  async load(force) {
    if (!srv.ready || !Server.isKakao()) return;
    if (!force && this.data && Date.now() - this.at < 60000) return;
    try { this.data = await Server.meetRpc("my_people"); this.at = Date.now(); } catch (e) {}
  },
  friendIds() { return new Set(((this.data && this.data.friends) || []).map(f => f.uid)); },

  // Карточка в профиле
  meCard() {
    if (!srv.ready) return "";
    if (!Server.isKakao()) return `<h3 class="sub-h">${t("pplH")}</h3><div class="card soft"><p class="meta" style="margin:0">${t("pplNeedKakao")}</p></div>`;
    if (!this.data) { this.load().then(() => { if (ui.tab === "me") render(); }); }
    const d = this.data || { friends: [], incoming: [] };
    const fr = d.friends || [], inc = d.incoming || [];
    return `<h3 class="sub-h">${t("pplH")}</h3>
    <button class="card ppl-card" data-ppl-open>
      <span class="ppl-faces">${fr.slice(0, 5).map(f => Ava.html(f.avatar, f.nick)).join("") || `<span class="ava">${Ico("users")}</span>`}</span>
      <span><b>${fr.length ? t("pplN", { n: fr.length }) : t("pplNone")}</b>
        ${inc.length ? `<span class="badge">${t("pplInc", { n: inc.length })}</span>` : ""}<br>
        <small class="meta">${t("pplCardHint")}</small></span><em>›</em></button>`;
  },

  // Полноэкранный список
  async openList() {
    const box = Meet.screen("ppl");
    this.box = box;
    box.innerHTML = `<div class="mtop"><button class="mx" data-pplx aria-label="←">${Ico("back")}</button><b>${t("pplH")}</b><span></span></div><div class="mbody"><p class="meta">${t("loading")}</p></div>`;
    box.onclick = e => this.onClick(e);
    await this.load(true);
    this.draw();
  },
  draw() {
    const box = this.box; if (!box || !box.isConnected) return;
    const d = this.data || {};
    const fr = (d.friends || []).slice().sort((a, b) => b.month - a.month || b.stamps - a.stamps);
    const meRow = { uid: Server.user && Server.user.id, nick: profile.nick, avatar: profile.avatar, month: srv.totals ? srv.totals.points_month || 0 : 0, me: true };
    const board = fr.concat([meRow]).sort((a, b) => b.month - a.month);
    const row = (f, extra) => `<li class="ppl-row">${Ava.html(f.avatar, f.nick)}
      <button class="link ppl-name" data-person="${esc(f.uid)}"><b>${esc(f.nick)}</b>${f.title && titleById(f.title) ? `<small class="meta"> · ${esc(tr(titleById(f.title).name))}</small>` : ""}</button>${extra || ""}</li>`;
    box.querySelector(".mbody").innerHTML = `
      <p class="meta">${t("pplIntro")}</p>
      <button class="btn kakao-btn" data-ppl-invite>${KAKAO_SVG}${t("pplInvite")}</button>
      ${(d.incoming || []).length ? `<h3 class="sub-h">${t("pplIncH")}</h3><ul class="ppl-list">${d.incoming.map(f => row(f,
        `<span class="ppl-act"><button class="btn small" data-ppl-yes="${esc(f.uid)}">${t("pplAccept")}</button><button class="link" data-ppl-no="${esc(f.uid)}">${t("pplDecline")}</button></span>`)).join("")}</ul>` : ""}
      ${(d.meetups || []).length ? `<h3 class="sub-h">${t("pplMeetH")}</h3><div class="list">${d.meetups.map(m => `<button class="item meet-item" data-meet-open="${esc(m.id)}">
          <span class="meet-when"><b>${esc(Meet.fmt(m.starts_at, { hour: "2-digit", minute: "2-digit", hour12: false }))}</b><small>${esc(Meet.fmt(m.starts_at, { month: "numeric", day: "numeric" }))}</small></span>
          <div><h3>${esc(m.title)}</h3><div class="meta">${esc(m.place_name)}</div><div class="meta">${Ico("users")} ${esc(t(m.host ? "pplHosts" : "pplGoes", { n: m.who }))}</div></div><span></span></button>`).join("")}</div>` : ""}
      <h3 class="sub-h">${t("pplBoardH")}</h3>
      ${fr.length ? `<ol class="ppl-board">${board.map((f, i) => `<li class="${f.me ? "me" : ""}"><span class="pos">${i + 1}</span>${Ava.html(f.avatar, f.nick)}
          ${f.me ? `<b>${esc(f.nick)} <small>(${t("mMe")})</small></b>` : `<button class="link ppl-name" data-person="${esc(f.uid)}"><b>${esc(f.nick)}</b></button>`}
          <span class="pts">${num(f.month)}</span>${!f.me && f.week ? `<small class="meta ppl-week">${t("pplWeek", { n: f.week })}</small>` : ""}</li>`).join("")}</ol>
        <p class="note">${t("pplBoardNote")}</p>`
      : `<div class="empty-feed"><span>${Ico("users")}</span><p class="meta">${t("pplEmpty")}</p></div>`}
      ${(d.outgoing || []).length ? `<h3 class="sub-h">${t("pplOutH")}</h3><ul class="ppl-list">${d.outgoing.map(f => row(f,
        `<button class="link" data-ppl-no="${esc(f.uid)}">${t("pplCancelReq")}</button>`)).join("")}</ul>` : ""}
      ${(d.blocked || []).length ? `<details class="ppl-blocked"><summary>${t("pplBlockedH", { n: d.blocked.length })}</summary><ul class="ppl-list">${d.blocked.map(f =>
        `<li class="ppl-row"><b>${esc(f.nick)}</b><button class="link" data-ppl-unblock="${esc(f.uid)}">${t("pplUnblock")}</button></li>`).join("")}</ul></details>` : ""}
      <p class="note">${Ico("lock")} ${t("pplPrivacy")}</p>`;
  },
  async onClick(e) {
    const b = e.target.closest("button"); if (!b) return;
    const d = b.dataset;
    if (d.pplx !== undefined) { this.box.close(); this.box = null; render(); return; }
    if (d.meetOpen) return Meet.open(d.meetOpen);
    if (d.person) return this.card(d.person);
    if (d.pplInvite !== undefined) return this.invite(b);
    const act = async (fn, arg) => {
      b.disabled = true;
      try { const r = await Server.meetRpc(fn, arg); toast(t("pplRes_" + r) || t("saved"), true); }
      catch (err) { toast(t("errServer"), true); }
      await this.load(true); this.draw();
    };
    if (d.pplYes) return act("people_add", { p_other: d.pplYes });
    if (d.pplNo) return act("people_remove", { p_other: d.pplNo });
    if (d.pplUnblock) return act("people_block", { p_other: d.pplUnblock, p_on: false });
  },

  // Приглашение через KakaoTalk (или другое приложение)
  async invite(b) {
    b.disabled = true;
    let tok = null;
    try { tok = await Server.meetRpc("people_invite"); } catch (e) {}
    b.disabled = false;
    if (!tok) return toast(t("errServer"), true);
    const link = location.origin + location.pathname + "?inv=" + encodeURIComponent(tok);
    const text = t("pplInviteText", { n: profile.nick });
    try {
      const K = await Share.kakao();
      K.Share.sendDefault({ objectType: "text", text, link: { mobileWebUrl: link, webUrl: link }, buttonTitle: t("pplInviteBtn") });
      return;
    } catch (e) {}
    try {
      if (navigator.share) await navigator.share({ title: "누비", text, url: link });
      else { await navigator.clipboard.writeText(text + "\n" + link); toast(t("shareLinkCopied"), true); }
    } catch (e) {}
  },
  // Открыли ссылку-приглашение
  async acceptInvite(tok) {
    if (!srv.ready || !Server.isKakao()) { store.set("pplInv", tok); toast(t("pplInvNeedKakao"), true); go("me"); return; }
    store.del("pplInv");
    try {
      const r = await Server.meetRpc("people_invite_accept", { p_token: tok });
      if (r.res === "friend") toast(t("pplInvOk", { n: r.nick }), true);
      else toast(t("pplInv_" + r.res), true);
      await this.load(true);
    } catch (e) { toast(t("errServer"), true); }
  },

  // ---------- Карточка человека ----------
  async card(uid) {
    if (!srv.ready) return;
    const box = Meet.screen("pcard");
    box.innerHTML = `<div class="mtop"><button class="mx" data-pcx aria-label="←">${Ico("back")}</button><b>${t("pcH")}</b><span></span></div><div class="mbody"><p class="meta">${t("loading")}</p></div>`;
    const st = { uid, p: null, sure: null };
    const draw = () => {
      const p = st.p;
      if (!p) { box.querySelector(".mbody").innerHTML = `<p class="meta">${t("pcGone")}</p>`; return; }
      const rel = p.meet || {};
      const title = p.title && titleById(p.title) ? tr(titleById(p.title).name) : "";
      const rs = p.rel_state;
      let act = "";
      if (!p.me && Server.isKakao()) {
        if (rs === "friend") act = `<div class="msg ok">${Ico("users")} ${t("pcFriend")}</div>
          <button class="link" data-pc-remove>${st.sure === "remove" ? t("pcRemoveSure") : t("pcRemove")}</button>`;
        else if (rs === "out") act = `<div class="msg">${t("pcOut")}</div><button class="link" data-pc-remove>${t("pplCancelReq")}</button>`;
        else if (rs === "in") act = `<button class="btn" data-pc-add>${Ico("plus")} ${t("pplAccept")}</button>`;
        else if (rs === "blocked") act = `<div class="msg">${t("pcBlocked")}</div><button class="link" data-pc-unblock>${t("pplUnblock")}</button>`;
        else if (p.can_add) act = `<button class="btn" data-pc-add>${Ico("plus")} ${t("pcAdd")}</button>`;
        else act = `<p class="note">${t("pcCantAdd")}</p>`;
        if (rs !== "blocked") act += `<div class="pc-foot"><button class="link" data-pc-block>${st.sure === "block" ? t("pcBlockSure") : t("pcBlock")}</button>
          ${st.reported ? `<span class="note">${t("reportOk")}</span>` : `<button class="link report" data-pc-report>${st.sure === "report" ? t("mReportSure") : t("pcReport")}</button>`}</div>`;
      }
      box.querySelector(".mbody").innerHTML = p.hidden ? `<div class="pc-head">${Ava.html(null, p.nick, "big")}<h2>${esc(p.nick)}</h2></div><p class="meta">${t("pcHidden")}</p>` : `
        <div class="pc-head">${Ava.html(p.avatar, p.nick, "big")}<div><h2>${esc(p.nick)}${p.kakao ? ` <span class="kcheck" title="${esc(t("pcKakao"))}">${Ico("check")}</span>` : ""}</h2>
          ${title ? `<div class="ttl">${esc(title)}</div>` : ""}${Prof.about(p)}</div></div>
        <div class="stats">
          <div><b>${num(p.stamps || 0)}</b><span>${t("stStamps")}</span></div>
          <div><b>${rel.yes || 0}</b><span>${t("pcCame")}</span></div>
          <div><b class="${rel.no ? "warn" : ""}">${rel.no || 0}</b><span>${t("pcNoShow")}</span></div>
        </div>
        <p class="meta">${t("pcSince", { d: p.since ? new Date(p.since + "-01").toLocaleDateString(t("locale"), { year: "numeric", month: "long" }) : "—" })}${p.kakao ? " · " + t("pcKakao") : ""}</p>
        <div class="mact">${act}</div>
        <p class="note">${Ico("lock")} ${t("pcPrivacy")}</p>`;
    };
    const reload = async () => { try { st.p = await Server.meetRpc("public_profile", { p_user: uid }); } catch (e) { st.p = null; } draw(); };
    box.onclick = async e => {
      const b = e.target.closest("button"); if (!b) return;
      const d = b.dataset;
      if (d.pcx !== undefined) { box.close(); return; }
      const run = async (fn, args) => {
        b.disabled = true;
        try { const r = await Server.meetRpc(fn, args); const msg = t("pplRes_" + r); if (msg) toast(msg, true); }
        catch (err) { toast(t("errServer"), true); }
        st.sure = null; await reload(); await this.load(true); if (this.box) this.draw(); if (Meet.cur) Meet.refresh(true);
      };
      if (d.pcAdd !== undefined) return run("people_add", { p_other: uid });
      if (d.pcUnblock !== undefined) return run("people_block", { p_other: uid, p_on: false });
      if (d.pcRemove !== undefined) { if (st.p.rel_state === "friend" && st.sure !== "remove") { st.sure = "remove"; return draw(); } return run("people_remove", { p_other: uid }); }
      if (d.pcBlock !== undefined) { if (st.sure !== "block") { st.sure = "block"; return draw(); } return run("people_block", { p_other: uid, p_on: true }); }
      if (d.pcReport !== undefined) {
        if (st.sure !== "report") { st.sure = "report"; return draw(); }
        b.disabled = true;
        try { await Server.report("profile", uid); st.reported = true; toast(t("reportOk"), true); } catch (err) { toast(t("errServer"), true); }
        st.sure = null; draw();
      }
    };
    await reload();
  }
};
