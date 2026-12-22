// ============================================================
// Геолокация: получить координаты телефона и посчитать расстояние
// ============================================================
window.Geo = {
  last: null, // последнее известное местоположение {lat, lng, acc, time}

  // Получить текущее местоположение. Возвращает Promise.
  // Ошибки: "denied" — пользователь запретил доступ, "error" — не удалось определить.
  // fresh = true: не брать сохранённую точку (нужна новая — для второй точки печати)
  // quiet = true: тихое определение только для расстояний на экране (на сервер не уходит) — без окна согласия
  locate(fresh, quiet) {
    if (!quiet && !this.agreed()) return this.ask().then(ok => ok ? this.locate(fresh, true) : Promise.reject("denied"));
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject("error");
      navigator.geolocation.getCurrentPosition(
        p => {
          Geo.last = { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy, time: Date.now() };
          resolve(Geo.last);
        },
        err => reject(err.code === 1 ? "denied" : "error"),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: fresh ? 0 : 10000 }
      );
    });
  },

  // ===== Согласие на использование местоположения (закон о геоданных, 위치정보법) =====
  // Спрашиваем один раз перед первым действием, которое отправляет место на сервер
  // (печать, желание, замок, «Я здесь» и т.д.). Дату согласия храним на телефоне.
  agreed() { try { return !!localStorage.getItem("nubi_loc_ok"); } catch (e) { return true; } },
  ask() {
    return new Promise(resolve => {
      const box = document.createElement("div");
      box.className = "locask";
      box.innerHTML = `<div class="locask-card" role="dialog" aria-modal="true">
        <h3>${t("locH")}</h3><p>${t("locText")}</p>
        <p class="note"><a href="location-terms.html" target="_blank" rel="noopener">${t("locTerms")}</a> · <a href="privacy.html" target="_blank" rel="noopener">${t("locPrivacy")}</a></p>
        <div class="row"><button class="btn" data-loc-yes>${t("locAgree")}</button><button class="btn ghost" data-loc-no>${t("locNo")}</button></div></div>`;
      const done = ok => {
        if (ok) try { localStorage.setItem("nubi_loc_ok", new Date().toISOString()); } catch (e) {}
        box.remove(); resolve(ok);
      };
      box.addEventListener("click", e => {
        e.stopPropagation();
        if (e.target.closest("[data-loc-yes]")) done(true);
        else if (e.target.closest("[data-loc-no]")) done(false);
      });
      document.body.appendChild(box);
    });
  },

  // Расстояние между двумя точками в метрах (формула гаверсинуса)
  distance(a, b) {
    const R = 6371000, rad = x => x * Math.PI / 180;
    const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  },

  // Красивая запись расстояния: 850 m / 2.3 km (ko, en) или 850 м / 2,3 км (ru)
  format(m, lang) {
    const ru = lang === "ru";
    if (m < 1000) return Math.round(m) + (ru ? " м" : " m");
    let km = (m / 1000).toFixed(m < 10000 ? 1 : 0).replace(/\.0$/, "");
    if (ru) km = km.replace(".", ",");          // в русском десятичная запятая
    return km + (ru ? " км" : " km");
  }
};
