// ============================================================
// Плоские значки мест для списков (спорт, рыбалка, кемпинг).
// Раньше в списке стояли маленькие картинки в стиле минхва — в 56 px они были похожи друг на друга.
// Значок рисуется цветом раздела (--c) и тушью (--ink): сразу видно, какой это вид спорта.
// Ключи — как у картинок шапок (KIND_ART в sections.js), плюс fish-r/s/i и camp.
// ============================================================
window.KIcon = (function () {
  const C = "var(--c)", K = "var(--ink)", W = "var(--surface)", Y = "#E9C43B";
  const st = (c, w = 2.6) => `stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
  const D = {
    // футбол: мяч
    soccer: `<circle cx="24" cy="24" r="16" fill="${W}" ${st(C).replace('fill="none"', "")}/><path d="M24 16l7 5-3 8h-8l-3-8z" fill="${C}"/><path d="M24 8v8M31 21l8-3M28 29l5 7M20 29l-5 7M17 21l-8-3" ${st(C, 2.2)}/>`,
    // теннис: ракетка и мяч
    tennis: `<ellipse cx="19" cy="18" rx="9.5" ry="12" transform="rotate(-38 19 18)" fill="${C}"/><ellipse cx="19" cy="18" rx="6" ry="8.3" transform="rotate(-38 19 18)" fill="${W}" opacity=".85"/><path d="M25.5 26.5l11 12.5" ${st(K, 4.2)}/><circle cx="37" cy="13" r="5" fill="${Y}"/>`,
    // баскетбол: щит и кольцо с сеткой, мяч
    basket: `<rect x="10" y="6" width="28" height="18" rx="2.5" fill="${W}" ${st(C, 2.6).replace('fill="none"', "")}/><rect x="19" y="13" width="10" height="7" ${st(C, 2)}/><path d="M17 24h14" ${st(K, 3)}/><path d="M18 24l3 9h6l3-9M22 24l1.5 9M26 24l-1.5 9" ${st(K, 1.6)}/><circle cx="36" cy="37" r="6" fill="${C}"/><path d="M30 37h12M36 31v12" ${st(W, 1.4)}/>`,
    // бадминтон: волан и ракетка
    badm: `<path d="M14 40l14-22" ${st(K, 3.6)}/><ellipse cx="32" cy="12" rx="7" ry="9" transform="rotate(32 32 12)" fill="${C}"/><ellipse cx="32" cy="12" rx="4.2" ry="6" transform="rotate(32 32 12)" fill="${W}" opacity=".85"/><path d="M8 18l6-10 6 4-6 10z" fill="${W}" ${st(C, 2).replace('fill="none"', "")}/><circle cx="12" cy="23" r="3.4" fill="${C}"/>`,
    // бейсбол: бита и мяч
    base: `<path d="M10 38l22-26" ${st(K, 5)}/><path d="M28 16.5l4.5-5" ${st(C, 7)}/><circle cx="33" cy="33" r="7.5" fill="${W}" ${st(C, 2.4).replace('fill="none"', "")}/><path d="M28 30q5 3 0 6.5M38 29.5q-5 3.5 0 7" ${st("#B8352B", 1.4)}/>`,
    // бассейн: пловец над волнами
    pool: `<rect x="4" y="27" width="40" height="15" rx="4" fill="${C}"/><path d="M7 32q4-3 8 0t8 0t8 0t8 0" ${st(W, 2.2)}/><path d="M7 37.5q4-3 8 0t8 0t8 0t8 0" ${st(W, 1.6)} opacity=".7"/><circle cx="31" cy="12" r="4.5" fill="${K}"/><path d="M12 25l9-7 6 5 7-3" ${st(K, 3.6)}/>`,
    // настольный теннис: ракетка и шарик
    pingpong: `<circle cx="20" cy="20" r="12" fill="${C}"/><path d="M28.5 28.5l9 9" ${st(K, 5)}/><circle cx="37" cy="12" r="4.2" fill="${W}" ${st(K, 1.6).replace('fill="none"', "")}/>`,
    // скалодром: стена с зацепками
    climb: `<path d="M8 42L16 6h24v36z" fill="${C}"/><circle cx="22" cy="14" r="2.8" fill="${Y}"/><circle cx="31" cy="20" r="3.2" fill="${W}"/><circle cx="20" cy="27" r="2.6" fill="#B8352B"/><circle cx="33" cy="33" r="3" fill="${Y}"/><circle cx="24" cy="37" r="2.4" fill="${W}"/>`,
    // тренажёрный зал: гантель
    gym: `<rect x="12" y="13" width="6" height="22" rx="2" fill="${C}"/><rect x="30" y="13" width="6" height="22" rx="2" fill="${C}"/><rect x="7" y="18" width="4" height="12" rx="1.5" fill="${K}"/><rect x="37" y="18" width="4" height="12" rx="1.5" fill="${K}"/><rect x="18" y="22" width="12" height="4" fill="${K}"/>`,
    // боулинг: кегля и шар
    bowl: `<path d="M17 6c-3 0-3.5 5-2 8-3 5-4 13-2 26h8c2-13 1-21-2-26 1.5-3 1-8-2-8z" fill="${W}" ${st(C, 2.2).replace('fill="none"', "")}/><path d="M13.6 16h6.8" ${st("#B8352B", 2.2)}/><circle cx="32" cy="33" r="9" fill="${C}"/><circle cx="29.5" cy="30" r="1.4" fill="${W}"/><circle cx="33.5" cy="29" r="1.4" fill="${W}"/><circle cx="32" cy="33" r="1.4" fill="${W}"/>`,
    // гольф: флажок на лунке и мяч
    golf: `<ellipse cx="24" cy="39" rx="17" ry="4" fill="${C}" opacity=".35"/><path d="M22 39V7" ${st(K, 2.6)}/><path d="M22 8l14 5-14 5z" fill="#B8352B"/><circle cx="33" cy="36" r="3.4" fill="${W}" ${st(K, 1.4).replace('fill="none"', "")}/>`,
    // спортзал / центр: здание с крышей-аркой
    indoor: `<path d="M6 20q18-14 36 0v20H6z" fill="${C}"/><rect x="11" y="24" width="7" height="6" rx="1" fill="${W}" opacity=".9"/><rect x="30" y="24" width="7" height="6" rx="1" fill="${W}" opacity=".9"/><rect x="20" y="28" width="8" height="12" rx="1" fill="${K}"/>`,
    // чокку: низкая сетка и мяч
    jokgu: `<path d="M6 38h36" ${st(K, 2.6)}/><rect x="8" y="27" width="32" height="7" fill="${C}" opacity=".3"/><path d="M8 27h32M8 34h32M14 27v7M20 27v7M26 27v7M32 27v7" ${st(C, 1.6)}/><path d="M8 24v14M40 24v14" ${st(K, 2.6)}/><circle cx="24" cy="14" r="7" fill="${Y}" ${st(K, 1.6).replace('fill="none"', "")}/><path d="M17.5 13q6.5 3 13 0" ${st(K, 1.3)}/>`,
    // гейтбол: молоток и шар у воротец
    gate: `<path d="M30 8l-14 22" ${st(K, 3)}/><rect x="9" y="27" width="16" height="7" rx="2" transform="rotate(-33 17 30)" fill="${C}"/><path d="M30 40v-8a5 5 0 0 1 10 0v8" ${st(K, 2.4)}/><circle cx="35" cy="22" r="4.2" fill="#B8352B"/>`,
    // ролики: ролик-конёк
    inline: `<path d="M12 8h10l2 14 14 6v6H12z" fill="${C}"/><path d="M12 34h26" ${st(K, 2.6)}/><circle cx="16" cy="39" r="3.4" fill="${K}"/><circle cx="25" cy="39" r="3.4" fill="${K}"/><circle cx="34" cy="39" r="3.4" fill="${K}"/><path d="M14 14h8M14 19h9" ${st(W, 1.8)}/>`,
    // стрельба из лука: мишень и стрела
    archery: `<circle cx="22" cy="26" r="15" fill="${W}" ${st(C, 2.4).replace('fill="none"', "")}/><circle cx="22" cy="26" r="10" fill="${C}"/><circle cx="22" cy="26" r="5" fill="${W}"/><circle cx="22" cy="26" r="2.2" fill="#B8352B"/><path d="M22 26L42 8" ${st(K, 2.4)}/><path d="M36 8h6v6" ${st(K, 2.4)}/>`,
    // прочее: уличные тренажёры (турник)
    etc: `<path d="M10 40V12M38 40V12M10 14h28" ${st(K, 3)}/><circle cx="24" cy="21" r="3.4" fill="${C}"/><path d="M19 14l3 5M29 14l-3 5M24 24.5v9M24 33.5l-4 6M24 33.5l4 6" ${st(C, 3)}/><path d="M6 40h36" ${st(C, 2.6)}/>`,
    // рыбалка: река (поплавок и рыба), море (маяк), крытая (бассейн с удочкой)
    "fish-r": `<rect x="4" y="30" width="40" height="12" rx="4" fill="${C}" opacity=".35"/><path d="M27 34q7-8 15 0q-8 8-15 0l-5-4v8z" fill="${C}"/><circle cx="37" cy="33" r="1.3" fill="${W}"/><path d="M14 4v18a6 6 0 0 0 12 0v-3" ${st(K, 2.6)}/>`,
    "fish-s": `<rect x="4" y="32" width="40" height="10" rx="4" fill="${C}"/><path d="M7 36q4-3 8 0t8 0t8 0t8 0" ${st(W, 1.8)}/><path d="M16 32l2-20h6l2 20z" fill="${W}" ${st(K, 1.8).replace('fill="none"', "")}/><path d="M17 24h8M17.6 18h6.8" ${st("#B8352B", 3)}/><path d="M18 12h6l-3-4z" fill="${K}"/><path d="M30 10l-4 2M30 16l-4-1" ${st(Y, 2)}/>`,
    "fish-i": `<path d="M6 18l18-11 18 11" ${st(K, 2.6)}/><rect x="8" y="18" width="32" height="22" rx="2" fill="${W}" ${st(K, 2).replace('fill="none"', "")}/><rect x="12" y="29" width="24" height="8" rx="2" fill="${C}"/><path d="M16 22l12 6v4" ${st(K, 1.8)}/>`,
    // кемпинг: палатка
    camp: `<path d="M8 38l16-26 16 26z" fill="${C}"/><path d="M24 12v26h-6l6-10 6 10z" fill="${K}" opacity=".85"/><path d="M5 38h38" ${st(K, 2.6)}/><circle cx="38" cy="10" r="4" fill="${Y}"/>`
  };
  // Значок по ключу; неизвестный ключ — значок «прочее»
  const svg = key => `<svg viewBox="0 0 48 48" aria-hidden="true">${D[key] || D.etc}</svg>`;
  return { svg, keys: Object.keys(D) };
})();
