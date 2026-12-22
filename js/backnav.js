// ============================================================
// Системная кнопка «назад» (Android, жест «назад»).
// Раньше приложение не трогало историю браузера, и «назад» сразу закрывало его.
// Теперь держим одну «сторожевую» запись в истории: нажатие «назад» снимает её,
// мы закрываем верхнее окно (или идём на шаг назад) и ставим запись снова.
// Порядок: окно поверх экрана → выбор города → карточка/маршрут/место → главная вкладка раздела.
// На главной первое нажатие показывает подсказку, второе (в течение 2,5 с) — выход.
// ============================================================
window.BackNav = {
  armed: false,
  exitAt: 0,

  // Ставим сторожевую запись (один раз; после перезагрузки она уже есть)
  arm() {
    if (!history.state || !history.state.nubi) history.pushState({ nubi: 1 }, "");
    if (this.armed) return;
    this.armed = true;
    window.addEventListener("popstate", () => {
      if (this.step()) { history.pushState({ nubi: 1 }, ""); return; }
      // Мы на главной: первое нажатие — подсказка и сторож обратно, второе — выход
      if (Date.now() - this.exitAt < 2500) { history.back(); return; }
      this.exitAt = Date.now();
      toast(t("backExit"));
      history.pushState({ nubi: 1 }, "");
    });
  },

  // Один шаг назад. true — что-то закрыли, false — уже на главной
  step() {
    // 1. Полноэкранные окна (встречи, купоны, подбор, обереги…) — закрываем верхнее
    const boxes = document.querySelectorAll(".mscreen");
    if (boxes.length) { const b = boxes[boxes.length - 1]; b.close ? b.close() : b.remove(); return true; }
    // 2. Знакомство и панель выбора города
    if (ui.join) { ui.join = null; render(); return true; }
    if (ui.citySheet) { ui.citySheet = null; render(); return true; }
    // 3. Карточка легенды, добавление, поиск находки — как кнопка «Назад» на экране
    if (ui.backTo && (ui.openId || ui.openPlace)) { go(ui.backTo); return true; }   // открывали с карты — на карту и вернёмся
    if (ui.openId || ui.adding || ui.finding || ui.viewFind) {
      ui = { ...ui, openId: null, adding: false, finding: false, viewFind: null, checkMsg: null };
      render(); return true;
    }
    // 4. Маршрут и страница места
    if (ui.routeId) { ui.routeId = null; render(); return true; }
    if (ui.openPlace) { ui.openPlace = null; render(); return true; }
    // 5. Другая вкладка → главная вкладка раздела
    const home = sec === "walk" ? "walk" : "plist";
    if (ui.tab !== home) { go(home); return true; }
    return false;
  }
};
