// ============================================================
// Карта: Kakao Map (привычная для корейцев). Если Kakao не загрузился — запасная карта Leaflet + OpenStreetMap.
// KMap повторяет ту небольшую часть Leaflet, которой пользуется приложение (метка, кружки, линия, районы),
// поэтому остальной код один и тот же для обеих карт. Библиотека выбирается один раз в MapEngine.load().
// LM — выбранная библиотека (KMap или Leaflet), null — ещё не загружена.
// ============================================================
let LM = null;

window.KMap = (() => {
  const LL = ([lat, lng]) => new kakao.maps.LatLng(lat, lng);
  const el = (html, cls) => { const d = document.createElement("div"); if (cls) d.className = cls; d.innerHTML = html; return d; };
  // Масштаб: у Leaflet больше число — ближе, у Kakao наоборот (1 — ближе всего, 14 — вся страна)
  const toLevel = z => Math.max(1, Math.min(14, 20 - Math.round(z)));
  const toZoom = lv => 20 - lv;
  // Нажатия внутри карты Kakao до документа могут не дойти — передаём их обработчику приложения сами
  const tap = (node, fn) => node.addEventListener("click", e => { e.stopPropagation(); fn(e); });

  // ---------- Метка ----------
  class Marker {
    constructor(at, o = {}) { this.at = at; this.o = o; this.map = null; }
    bindPopup(html) { this.html = html; return this; }
    addTo(m) { this.show(m); return this; }
    show(m) {
      if (this.map === m && this.ov) return;
      const ic = this.o.icon || { html: "", iconSize: [0, 0], iconAnchor: [0, 0] }, [w, h] = ic.iconSize, [ax, ay] = ic.iconAnchor || [w / 2, h / 2];
      if (!this.ov) {
        const d = el(ic.html, "km-pin" + (this.html ? " tap" : "")); d.style.width = w + "px"; d.style.height = h + "px";
        if (this.html) {
          tap(d, () => this.openPopup());
          // для чтения с экрана: метка — кнопка с названием места
          d.setAttribute("role", "button"); d.setAttribute("aria-label", (this.html.match(/<b>(.*?)<\/b>/) || [, d.textContent])[1].replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"'));
        }
        this.ov = new kakao.maps.CustomOverlay({ position: LL(this.at), content: d, xAnchor: ax / w, yAnchor: ay / h,
          zIndex: this.o.zIndexOffset ? 5 : 3, clickable: !!this.html });
      }
      this.map = m; this.ov.setMap(m.k);
    }
    hide() { if (this.ov) this.ov.setMap(null); this.map = null; }
    remove() { this.hide(); return this; }
    openPopup() { const m = this.map || this.host; if (m && this.html) m.popup(this); return this; }
  }

  // ---------- Группа меток: близкие собираются в кружок с числом ----------
  // На экран ставим только то, что видно, поэтому тысячи залов карту не тормозят
  class Group {
    constructor(o = {}) { this.o = { maxClusterRadius: 48, disableClusteringAtZoom: 15, ...o }; this.items = []; this.cache = {}; this.on = new Set(); }
    addTo(m) { this.map = m; m.groups.add(this); this.draw(); return this; }
    addLayer(x) { this.items.push(x); x.host = this.map; this.cache = {}; this.later(); return this; }
    clearLayers() { this.on.forEach(x => x.hide()); this.on.clear(); this.items = []; this.cache = {}; return this; }
    later() { clearTimeout(this.t); this.t = setTimeout(() => this.draw(), 0); }
    // Кружки для масштаба считаем один раз и запоминаем: при сдвиге карты они не прыгают
    clusters(level) {
      if (this.cache[level]) return this.cache[level];
      if (toZoom(level) >= this.o.disableClusteringAtZoom) return this.cache[level] = this.items.slice();
      const mpp = 2 ** (level - 3), R = this.o.maxClusterRadius, grid = new Map(), out = [];
      for (const it of this.items) {
        const x = it.at[1] * 88300 / mpp, y = it.at[0] * 111000 / mpp, gx = Math.floor(x / R), gy = Math.floor(y / R);
        let best = null, bd = R * R;
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const c of grid.get((gx + i) + ":" + (gy + j)) || []) {
          const d = (c.x - x) ** 2 + (c.y - y) ** 2; if (d < bd) { bd = d; best = c; }
        }
        if (best) { best.list.push(it); continue; }
        const c = { x, y, list: [it] }, key = gx + ":" + gy;
        if (!grid.has(key)) grid.set(key, []); grid.get(key).push(c); out.push(c);
      }
      return this.cache[level] = out.map(c => c.list.length === 1 ? c.list[0] : this.bubble(c.list));
    }
    bubble(list) {
      const n = list.length, at = [list.reduce((s, x) => s + x.at[0], 0) / n, list.reduce((s, x) => s + x.at[1], 0) / n];
      const b = new Marker(at, { icon: { html: `<div class="cluster"><span>${n}</span></div>`, iconSize: [46, 46], iconAnchor: [23, 23] } });
      b.html = " "; b.openPopup = () => { if (this.map) this.map.fitBounds(new Bounds(list.map(x => x.at)), 60); return b; };
      return b;
    }
    draw() {
      const m = this.map; if (!m || !m.k) return;
      const b = m.getBounds(), py = (b.getNorth() - b.getSouth()) * .2, px = (b.getEast() - b.getWest()) * .2;
      const see = new Set(this.clusters(m.k.getLevel()).filter(x => x.at[0] > b.getSouth() - py && x.at[0] < b.getNorth() + py && x.at[1] > b.getWest() - px && x.at[1] < b.getEast() + px));
      this.on.forEach(x => { if (!see.has(x)) { x.hide(); this.on.delete(x); } });
      see.forEach(x => { if (!this.on.has(x)) { x.show(m); this.on.add(x); } });
    }
    // Приблизить так, чтобы метка вышла из кружка, и открыть её
    zoomToShowLayer(x, done) {
      const m = this.map; if (!m) return;
      if (toZoom(m.k.getLevel()) < this.o.disableClusteringAtZoom) m.k.setLevel(toLevel(this.o.disableClusteringAtZoom));
      m.k.setCenter(LL(x.at)); this.draw(); x.host = m; done && done();
    }
  }

  class Bounds {
    constructor(pts) { this.p = pts.slice(); }
    getSouth() { return Math.min(...this.p.map(x => x[0])); } getNorth() { return Math.max(...this.p.map(x => x[0])); }
    getWest() { return Math.min(...this.p.map(x => x[1])); } getEast() { return Math.max(...this.p.map(x => x[1])); }
    pad(k) {
      const a = (this.getNorth() - this.getSouth()) * k, b = (this.getEast() - this.getWest()) * k;
      return new Bounds([[this.getSouth() - a, this.getWest() - b], [this.getNorth() + a, this.getEast() + b]]);
    }
  }

  // ---------- Сама карта ----------
  class Map_ {
    constructor(id) { this.box = document.getElementById(id); this.groups = new Set(); this.fn = {}; }
    setView(c, z) {
      if (this.k) { this.k.setLevel(toLevel(z)); this.k.setCenter(LL(c)); return this; }
      this.k = new kakao.maps.Map(this.box, { center: LL(c), level: toLevel(z) });
      kakao.maps.event.addListener(this.k, "idle", () => { this.groups.forEach(g => g.draw()); (this.fn.moveend || []).forEach(f => f()); });
      kakao.maps.event.addListener(this.k, "click", () => this.closePopup());
      return this;
    }
    on(ev, f) { (this.fn[ev] = this.fn[ev] || []).push(f); return this; }
    getZoom() { return toZoom(this.k.getLevel()); }
    getCenter() { const c = this.k.getCenter(); return { lat: c.getLat(), lng: c.getLng() }; }
    getBounds() { const b = this.k.getBounds(), s = b.getSouthWest(), n = b.getNorthEast(); return new Bounds([[s.getLat(), s.getLng()], [n.getLat(), n.getLng()]]); }
    fitBounds(b, pad = 24) { this.k.setBounds(new kakao.maps.LatLngBounds(LL([b.getSouth(), b.getWest()]), LL([b.getNorth(), b.getEast()])), pad, pad, pad, pad); return this; }
    // Карта вернулась на экран или изменила размер
    invalidateSize() { const c = this.k.getCenter(); this.k.relayout(); this.k.setCenter(c); }
    popup(mk) {
      this.closePopup();
      const lift = -((mk.o.icon && mk.o.icon.popupAnchor && mk.o.icon.popupAnchor[1]) || 0);
      const d = el(`<div class="km-pop"><button class="km-x" aria-label="${esc(t("closeBtn"))}">✕</button>${mk.html}</div>`, "km-popwrap");
      d.style.paddingBottom = lift + 8 + "px";
      tap(d, e => { if (e.target.closest(".km-x")) this.closePopup(); else onTap(e); });
      this.pop = new kakao.maps.CustomOverlay({ position: LL(mk.at), content: d, xAnchor: .5, yAnchor: 1, zIndex: 20, clickable: true });
      this.pop.setMap(this.k);
      // Окошко вылезло за край — чуть сдвигаем карту
      const p = this.k.getProjection().containerPointFromCoords(LL(mk.at)), w = this.box.clientWidth, half = 130, top = 190;
      const dx = p.x < half ? p.x - half : p.x > w - half ? p.x - (w - half) : 0, dy = p.y < top ? p.y - top : 0;
      if (dx || dy) this.k.panBy(dx, dy);
    }
    closePopup() { if (this.pop) { this.pop.setMap(null); this.pop = null; } }
    remove() { this.closePopup(); this.groups.forEach(g => g.clearLayers()); this.groups.clear(); this.fn = {}; }
  }

  class Line {
    constructor(pts, o) { this.k = new kakao.maps.Polyline({ path: pts.map(LL), strokeColor: o.color, strokeWeight: o.weight, strokeOpacity: o.opacity, strokeStyle: o.dashArray ? "shortdash" : "solid" }); }
    addTo(m) { this.k.setMap(m.k); return this; }
    remove() { this.k.setMap(null); return this; }
  }
  // Заливка районов из GeoJSON (в файле сначала долгота, потом широта)
  class Shapes {
    constructor(j, o) {
      this.k = j.features.filter(o.filter || (() => true)).flatMap(f => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates)
        .map(poly => new kakao.maps.Polygon({ path: poly.map(r => r.map(([lng, lat]) => LL([lat, lng]))), strokeColor: o.style.color, strokeWeight: o.style.weight,
          strokeOpacity: o.style.opacity, fillColor: o.style.fillColor, fillOpacity: o.style.fillOpacity, zIndex: 0 })));
    }
    addTo(m) { this.k.forEach(x => x.setMap(m.k)); return this; }
    remove() { this.k.forEach(x => x.setMap(null)); return this; }
    bringToBack() { return this; }
  }

  return {
    kakao: true,
    map: id => new Map_(id), divIcon: o => o, marker: (at, o) => new Marker(at, o),
    markerClusterGroup: o => new Group(o), layerGroup: () => new Group({ disableClusteringAtZoom: 0 }),
    polyline: (p, o) => new Line(p, o), geoJSON: (j, o) => new Shapes(j, o), latLngBounds: p => new Bounds(p)
  };
})();

window.MapEngine = {
  busy: null,
  addScript(src) {
    return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(src); document.head.appendChild(s); });
  },
  // Kakao Maps SDK — один на всё приложение (карта и «Что рядом»)
  sdk: null,
  kakaoSdk() {
    if (this.sdk) return this.sdk;
    this.sdk = this.addScript(`https://dapi.kakao.com/v2/maps/sdk.js?appkey=${Share.KAKAO_KEY}&libraries=services&autoload=false`)
      .then(() => new Promise((ok, no) => { const late = setTimeout(() => no("late"), 8000); kakao.maps.load(() => { clearTimeout(late); ok(); }); }))
      .catch(e => { this.sdk = null; throw e; });
    return this.sdk;
  },
  async leaflet() {
    if (typeof L === "undefined") {
      if (!document.getElementById("lf-css")) { const l = document.createElement("link"); l.id = "lf-css"; l.rel = "stylesheet"; l.href = "css/leaflet-1.9.4.css"; document.head.appendChild(l); }
      await this.addScript("js/vendor/leaflet-1.9.4.js");
      await this.addScript("js/vendor/leaflet.markercluster-1.5.3.js").catch(() => {});
    }
    return L;
  },
  // Сначала Kakao; нет сети, ключ не принят или кончился лимит — запасная карта
  load() {
    if (LM) return Promise.resolve(LM);
    if (!this.busy) this.busy = (navigator.onLine === false ? Promise.reject("offline") : this.kakaoSdk()).then(() => KMap)
      .catch(() => this.leaflet()).then(x => { LM = x; }).catch(() => {}).then(() => { this.busy = null; return LM; });
    return this.busy;
  }
};
