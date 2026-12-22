// ============================================================
// «Мои районы»: где человек поставил хотя бы одну печать.
// Ничего не прячем — все места видны всегда. Свои районы просто закрашиваются на карте,
// в профиле — мини-карта Кёнгидо и счётчик «3 из 31».
// Границы 31 города и уезда — data/gg-areas.json (KOSTAT, упрощены до ~200 м).
// ============================================================
window.Areas = {
  geo: null, busy: null,
  TOTAL: 31,

  load() {
    if (this.geo || this.busy) return this.busy;
    this.busy = fetch("data/gg-areas.json").then(r => r.json()).then(j => { this.geo = j; this.busy = null; })
      .catch(() => { this.busy = null; });
    return this.busy;
  },
  regionOf(id) { const l = byId(id); return (l && l.region) || (Data.areaOf ? Data.areaOf(id) : null); },
  // Районы Кёнгидо, где есть печать (тестовые печати не считаем)
  mine() {
    const s = new Set();
    for (const [id, v] of Object.entries(visits)) {
      if (v && v.test) continue;
      const r = this.regionOf(id);
      if (r && GG_CITIES.includes(r)) s.add(r);
    }
    return s;
  },

  // На карте легенд: свои районы — лёгкая заливка и граница
  draw(m) {
    if (!m) return;
    if (!this.geo) { this.load()?.then(() => { if (map === m) this.draw(m); }); return; }
    const mine = this.mine(); if (!mine.size) return;
    if (m._areas) m._areas.remove();
    m._areas = LM.geoJSON(this.geo, {
      filter: f => mine.has(f.properties.r),
      style: { color: "#C8402F", weight: 1.5, opacity: .55, fillColor: "#C8402F", fillOpacity: .07, interactive: false }
    }).addTo(m);
    m._areas.bringToBack();
  },

  // Первая печать в новом районе: «Вы открыли Пхаджу»
  before(id) { const r = this.regionOf(id); return r && GG_CITIES.includes(r) && !this.mine().has(r) ? r : null; },
  newText(r) { return t("areaOpened", { r: regionName(r), n: this.mine().size, m: this.TOTAL }); },

  // Профиль: мини-карта Кёнгидо (SVG) и счётчик
  card() {
    if (!this.geo) { this.load()?.then(() => { if (ui.tab === "me") render(); }); return ""; }
    const mine = this.mine();
    // простая проекция: долгота сжата на cos(37.5°), чтобы карта не была «растянутой»
    const k = Math.cos(37.5 * Math.PI / 180), W = 300, H = 330;
    const x0 = 126.35, x1 = 127.85, y0 = 36.88, y1 = 38.3;
    const sx = W / ((x1 - x0) * k), sy = H / (y1 - y0), s = Math.min(sx, sy);
    const P = ([lng, lat]) => `${((lng - x0) * k * s).toFixed(1)},${((y1 - lat) * s).toFixed(1)}`;
    const ring = r => "M" + r.map(P).join("L") + "Z";
    const path = g => (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map(poly => poly.map(ring).join("")).join("");
    const shapes = this.geo.features.map(f => {
      const on = mine.has(f.properties.r);
      return `<path d="${path(f.geometry)}" class="${on ? "on" : ""}"><title>${esc(regionName(f.properties.r))}</title></path>`;
    }).join("");
    const labels = this.geo.features.filter(f => mine.has(f.properties.r)).map(f => {
      const [lat, lng] = f.properties.c; const [x, y] = P([lng, lat]).split(",");
      return `<text x="${x}" y="${y}">${esc(regionName(f.properties.r))}</text>`;
    }).join("");
    return `<div class="card soft areas-card"><h3>${Ico("map")} ${t("areasH")}</h3>
      <div class="areas-num"><b>${mine.size}</b><span>${t("areasOf", { n: this.TOTAL })}</span></div>
      <svg class="areas-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t("areasH"))}">${shapes}${labels}</svg>
      <p class="meta">${t(mine.size ? "areasHint" : "areasEmpty")}</p></div>`;
  }
};
