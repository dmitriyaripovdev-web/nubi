// ============================================================
// Исправления текстов мест из админки: накладываем поверх текстов из файлов районов.
// Если сервер недоступен — просто остаются тексты из файлов.
// ============================================================
window.TextFix = {
  map: null,   // id места -> {data, updated_at}
  FIELDS: ["name", "place", "legend", "fact", "find"],

  async load() {
    if (this.map || !window.Server || !Server.db) return;
    this.map = {};
    try {
      const { data, error } = await Server.db.from("legend_texts").select("place_id, data, updated_at").limit(2000);
      if (error) throw error;
      for (const r of data || []) this.map[r.place_id] = r;
    } catch (e) { return; }
    let changed = false;
    for (const l of (window.LEGENDS || [])) changed = this.patch(l) || changed;
    // в приложении — перерисовать (в админке функции render нет)
    if (changed && typeof render === "function" && typeof app !== "undefined") render();
  },
  // Наложить исправление на одну легенду (исходный текст запоминаем, чтобы админка могла показать разницу)
  patch(l) {
    const r = this.map && this.map[l.id];
    if (!r || l._fixAt === r.updated_at) return false;
    if (!l._orig) l._orig = Object.fromEntries(this.FIELDS.map(k => [k, l[k] ? { ...l[k] } : null]));
    for (const k of this.FIELDS) {
      const base = l._orig[k] || {};
      l[k] = r.data[k] ? { ...base, ...r.data[k] } : (l._orig[k] ? { ...l._orig[k] } : l[k]);
    }
    l._fixAt = r.updated_at;
    return true;
  },
  // Админка: вернули исходный текст
  unpatch(id) {
    const l = (window.LEGENDS || []).find(x => x.id === id);
    if (this.map) delete this.map[id];
    if (l && l._orig) { for (const k of this.FIELDS) if (l._orig[k]) l[k] = { ...l._orig[k] }; l._fixAt = null; }
  }
};
