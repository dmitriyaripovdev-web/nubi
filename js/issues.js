// ============================================================
// Сообщить о проблеме на месте: старая табличка, тропа, ошибка в истории,
// мусор/опасность. Фото обязательно (кроме ошибки в тексте).
// Отправить можно только стоя на месте — сервер проверяет GPS, как у печати.
// Сообщения видит команда 밖콕 в админке и собирает из них отчёт для мэрии.
// ============================================================

// Запросы к серверу (добавляем к объекту Server)
Object.assign(window.Server, {
  async reportIssue(it) {
    let photo = null;
    if (it.photo) photo = await this.uploadPhoto("issues", it.id, it.photo);
    const { data, error } = await this.db.rpc("report_site_issue", {
      p_id: it.id, p_place: it.place, p_category: it.cat, p_note: it.note || null,
      p_lat: it.lat, p_lng: it.lng, p_acc: it.acc, p_photo: photo
    });
    if (error) throw error.message;
    if (!data || !data.ok) throw data || { reason: "err" };
    return data;
  }
});

window.Issue = {
  CATS: ["sign", "path", "history", "trash", "other"],
  ICON: { sign: "sign", path: "map", history: "doc", trash: "alert", other: "chat" },

  // Кнопка в карточке места (только для мест из каталога, не для легенд игроков)
  block(l) {
    if (!srv.ready || l.user) return "";
    return `<button class="link issue-row" data-issue="${esc(l.id)}">${Ico("flag")} ${t("issBtn")}</button>`;
  },

  handles(d) { return !!d.issue; },
  click(b) { const l = byId(b.dataset.issue); if (l) this.open(l); },

  // Уменьшаем снимок, чтобы фото легко ушло даже по слабому интернету
  async shrink(dataUrl, max = 1280, q = 0.72) {
    const img = await Share.img(dataUrl);
    const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    const k = Math.min(1, max / Math.max(w, h));
    const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", q);
  },

  // Окно сообщения поверх приложения
  open(l) {
    const st = { cat: null, shot: null, busy: false };
    // то же полноэкранное окно, что и у встреч: светлое, «назад» слева, действие внизу
    const box = Meet.screen("iss");
    const draw = () => {
      const needPhoto = st.cat && st.cat !== "history";
      box.innerHTML = `<div class="mtop"><button class="mx" data-a="x" aria-label="←">${Ico("back")}</button><b>${t("issH")}</b><span></span></div>
        <div class="mbody">
          <p class="mplace">${esc(tr(l.name))}</p>
          <p class="meta">${t("issIntro")}</p>
          <div class="optlist">${this.CATS.map(c => `<button data-c="${c}" aria-pressed="${st.cat === c}">${Ico(this.ICON[c])}<span>${t("issCat_" + c)}</span></button>`).join("")}</div>
          ${st.cat ? `
            ${st.shot ? `<div class="mpic"><img src="${st.shot.photo}" alt=""></div>
                <button class="btn ghost" data-a="shoot">${Ico("camera")} ${t("retake")}</button>`
              : `<button class="btn ghost" data-a="shoot">${Ico("camera")} ${t(needPhoto ? "issShoot" : "issShootOpt")}</button>`}
            <label>${t(st.cat === "history" ? "issNoteHist" : "issNote")}
              <textarea id="iss-note" maxlength="500" rows="3" placeholder="${esc(t(st.cat === "history" ? "issNoteHistPh" : "issNotePh"))}"></textarea></label>
            <p class="meta">${t("issPrivacy")}</p>` : ""}
        </div>
        <div class="mfoot">
          <button class="btn" data-a="send" ${st.cat && !st.busy ? "" : "disabled"}>${st.busy ? t("sending") : t("issSend")}</button>
        </div>`;
    };
    // текст не теряем при перерисовке
    const keepNote = () => { const ta = box.querySelector("#iss-note"); return ta ? ta.value : ""; };
    const redraw = () => { const n = keepNote(); draw(); const ta = box.querySelector("#iss-note"); if (ta) ta.value = n; };
    draw();

    box.onclick = async e => {
      const b = e.target.closest("button"); if (!b || st.busy) return;
      if (b.dataset.c) { st.cat = b.dataset.c; return redraw(); }
      const a = b.dataset.a; if (!a) return;
      if (a === "x") { box.close(); return; }

      if (a === "shoot") {
        let shot;
        try { shot = await Camera.shoot({ cancel: t("cancel"), shutter: t("shutter"), locating: t("locating") }); }
        catch (err) { return toast({ camDenied: t("camDenied"), camErr: t("camErr"), gpsDenied: t("gpsDenied"), gpsErr: t("photoGpsFail") }[err] || t("camErr"), true); }
        if (!shot) return;
        const p = pos(l);
        if (p && !testMode) {
          const d = Geo.distance(shot, p);
          if (d > radius(l)) return toast(t("issTooFar", { d: Geo.format(d, lang), r: Geo.format(radius(l), lang) }), true);
        }
        st.shot = shot; return redraw();
      }

      if (a === "send") {
        const note = keepNote().trim();
        if (st.cat !== "history" && !st.shot) return toast(t("issNeedPhoto"), true);
        if (st.cat === "history" && !note) return toast(t("issNeedNote"), true);
        // где человек сейчас: из снимка, а если фото нет — спрашиваем GPS
        let here = st.shot;
        if (!here) {
          try { here = await Geo.locate(); }
          catch (err) { return toast(t(err === "denied" ? "gpsDenied" : "issErr_need_location"), true); }
          const p = pos(l);
          if (p && !testMode && Geo.distance(here, p) > radius(l)) return toast(t("issTooFar", { d: Geo.format(Geo.distance(here, p), lang), r: Geo.format(radius(l), lang) }), true);
        }
        const n = note; st.busy = true; redraw();
        try {
          const photo = st.shot ? await this.shrink(st.shot.photo) : null;
          await Server.reportIssue({ id: crypto.randomUUID(), place: l.id, cat: st.cat, note: n, lat: here.lat, lng: here.lng, acc: here.acc, photo });
          box.close();
          toast(t("issThanks"), true);
        } catch (err) {
          st.busy = false; redraw();
          const r = err && err.reason;
          if (r === "too_far") toast(t("issTooFar", { d: Geo.format(err.dist, lang), r: err.radius }), true);
          else toast(t("issErr_" + r) !== "issErr_" + r ? t("issErr_" + r) : t("issErr"), true);
          const ta = box.querySelector("#iss-note"); if (ta) ta.value = n;
        }
      }
    };
  }
};
