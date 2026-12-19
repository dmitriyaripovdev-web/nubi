// ============================================================
// Данные приложения: районы, челленджи, звания.
// Сами легенды и места — в папке data/ по районам (загружает js/datastore.js).
// ============================================================

// Радиус отметки в метрах: ближе — печать ставится
window.CHECKIN_RADIUS = 150;
// Для мест с приблизительной точкой (approx:true) — радиус больше
window.CHECKIN_RADIUS_APPROX = 1000;

// Районы: 31 город и уезд Кёнгидо (код = папка в data/), потом другие провинции.
// Коды — только латинские буквы, и не «u» (u_ — начало id народных легенд).
window.GG_CITIES = ["hs", "sw", "os", "yi", "pt", "asg", "sn", "ay", "uw", "gp", "gc", "gm", "as", "sh", "bc", "gmp",
  "gy", "pj", "yj", "uj", "dd", "yc", "pc", "nyj", "gr", "hn", "gj", "ich", "yz", "ypy", "gpy"];
window.REGIONS = {
  hs:{ko:"화성",ru:"Хвасон",en:"Hwaseong"}, sw:{ko:"수원",ru:"Сувон",en:"Suwon"}, os:{ko:"오산",ru:"Осан",en:"Osan"},
  yi:{ko:"용인",ru:"Ёнъин",en:"Yongin"}, pt:{ko:"평택",ru:"Пхёнтхэк",en:"Pyeongtaek"}, asg:{ko:"안성",ru:"Ансон",en:"Anseong"},
  sn:{ko:"성남",ru:"Соннам",en:"Seongnam"}, ay:{ko:"안양",ru:"Анъян",en:"Anyang"}, uw:{ko:"의왕",ru:"Ыйван",en:"Uiwang"},
  gp:{ko:"군포",ru:"Кунпхо",en:"Gunpo"}, gc:{ko:"과천",ru:"Кваччхон",en:"Gwacheon"}, gm:{ko:"광명",ru:"Кванмён",en:"Gwangmyeong"},
  as:{ko:"안산",ru:"Ансан",en:"Ansan"}, sh:{ko:"시흥",ru:"Сихын",en:"Siheung"}, bc:{ko:"부천",ru:"Пучхон",en:"Bucheon"},
  gmp:{ko:"김포",ru:"Кимпхо",en:"Gimpo"}, gy:{ko:"고양",ru:"Коян",en:"Goyang"}, pj:{ko:"파주",ru:"Пхаджу",en:"Paju"},
  yj:{ko:"양주",ru:"Янджу",en:"Yangju"}, uj:{ko:"의정부",ru:"Ыйджонбу",en:"Uijeongbu"}, dd:{ko:"동두천",ru:"Тондучхон",en:"Dongducheon"},
  yc:{ko:"연천",ru:"Ёнчхон",en:"Yeoncheon"}, pc:{ko:"포천",ru:"Пхочхон",en:"Pocheon"}, nyj:{ko:"남양주",ru:"Намъянджу",en:"Namyangju"},
  gr:{ko:"구리",ru:"Кури",en:"Guri"}, hn:{ko:"하남",ru:"Ханам",en:"Hanam"}, gj:{ko:"광주",ru:"Кванджу",en:"Gwangju"},
  ich:{ko:"이천",ru:"Ичхон",en:"Icheon"}, yz:{ko:"여주",ru:"Ёджу",en:"Yeoju"}, ypy:{ko:"양평",ru:"Янпхён",en:"Yangpyeong"},
  gpy:{ko:"가평",ru:"Капхён",en:"Gapyeong"},
  gg:{ko:"경기 (기타)",ru:"Кёнгидо (другое)",en:"Gyeonggi (other)"}, se:{ko:"서울",ru:"Сеул",en:"Seoul"}, ic:{ko:"인천",ru:"Инчхон",en:"Incheon"},
  gw:{ko:"강원",ru:"Канвондо",en:"Gangwon"}, cc:{ko:"충청",ru:"Чхунчхон",en:"Chungcheong"}, jl:{ko:"전라",ru:"Чолла",en:"Jeolla"},
  gb:{ko:"경북",ru:"Кёнсан-Пукто",en:"N. Gyeongsang"}, gn:{ko:"경남",ru:"Кёнсан-Намдо",en:"S. Gyeongsang"}, jj:{ko:"제주",ru:"Чеджу",en:"Jeju"}
};

// Челленджи: chain — маршрут за N дней; period — между датами; weekend — в субботу/воскресенье
window.CHALLENGES = [
  {id:"jeongjo", type:"chain", ids:["yongju","yungneung","geolleung"], days:7, reward:"t_jeongjo",
   name:{ko:"정조의 길",ru:"Путь Чонджо",en:"Jeongjo's Path"},
   desc:{ko:"용주사 · 융릉 · 건릉을 7일 안에 모두 방문하세요. 아버지를 향한 아들의 길입니다.",
         ru:"Посетите Ёнджуса, Юннын и Гоннын за 7 дней. Это путь сына к отцу — все три места рядом.",
         en:"Visit Yongjusa, Yungneung and Geolleung within 7 days. A son's path to his father; all three are close together."}},
  {id:"monk", type:"chain", ids:["seobongsan","swingil","nunmul"], days:1, reward:"t_monk",
   name:{ko:"스님과 처녀",ru:"Монах и девушка",en:"The Monk and the Girl"},
   desc:{ko:"하루 안에 서봉산 정상, 쉰길바위, 눈물바위를 모두 찾아가세요.",
         ru:"За один день найдите вершину Собонсан, Скалу Шинкиль и Скалу слёз.",
         en:"In one day, visit Seobongsan summit, Swingil Rock and Tear Rock."}},
  {id:"phoenix", type:"chain", ids:["seobongsan","bonghyeol","mubongsan"], days:30, reward:"t_phoenix",
   name:{ko:"화성의 봉황",ru:"Фениксы Хвасона",en:"Phoenixes of Hwaseong"},
   desc:{ko:"30일 안에 봉황 전설이 깃든 세 곳을 모두 찾아가세요.",
         ru:"За 30 дней посетите три места, связанные с легендами о фениксе.",
         en:"Within 30 days, visit three places tied to phoenix legends."}},
  // ----- Пхаджу -----
  {id:"pj_river", type:"chain", ids:["pj_hwaseokjeong","pj_imjinnaru","pj_bangujeong"], days:1, reward:"t_yulgok",
   name:{ko:"화석정의 불빛",ru:"Огонь Хвасокчона",en:"The Light of Hwaseokjeong"},
   desc:{ko:"하루 안에 임진강 가의 화석정, 임진나루, 반구정을 모두 찾아가세요. 율곡과 황희, 나룻배 사공의 이야기가 깃든 길입니다.",
         ru:"За один день посетите павильон Хвасокчон, переправу Имджин и павильон Бангуджон на берегу Имджингана — по следам Юльгока, Хван Хи и хитрого лодочника.",
         en:"In one day, visit Hwaseokjeong, the Imjin ferry and Bangujeong on the Imjin River — in the footsteps of Yulgok, Hwang Hui and a clever ferryman."}},
  {id:"pj_hyeeum", type:"chain", ids:["pj_yongmi","pj_hyeeumwon","pj_hyeeumryeong","pj_bogwangsa"], days:1, reward:"t_pass",
   name:{ko:"혜음령 넘는 길",ru:"Дорога через Хеымнён",en:"Over the Hyeeum Pass"},
   desc:{ko:"하루 안에 용미리 석불, 혜음원지, 혜음령, 보광사를 모두 찾아가세요. 광탄면의 옛길입니다. 석불과 보광사에서는 소원등도 띄울 수 있어요.",
         ru:"За один день посетите каменных будд Ёнми-ри, руины гостиницы Хеымвон, перевал Хеымнён и храм Погванса — старая дорога через Кванталь. У будд и в Погванса можно зажечь фонарик.",
         en:"In one day, visit the Yongmi-ri stone Buddhas, the Hyeeumwon inn ruins, Hyeeum Pass and Bogwangsa — the old road through Gwangtan. You can light a lantern at the Buddhas and Bogwangsa."}},
  {id:"pj_gyoha", type:"chain", ids:["pj_hongrang","pj_jangmyeongsan"], days:1, reward:"t_poet",
   name:{ko:"시와 구절초",ru:"Стихи и хризантемы",en:"Poems and Mountain Daisies"},
   desc:{ko:"하루 안에 최경창과 홍랑의 묘, 장명산을 찾아가세요. 그리움의 시와 간절한 기도가 깃든 두 곳은 2km 남짓 떨어져 있습니다.",
         ru:"За один день посетите могилы поэта Чхве Гёнчхана и Хоннан и гору Чанмёнсан. Стихи о разлуке и молитва о ребёнке — между местами около 2 км.",
         en:"In one day, visit the tombs of poet Choe Gyeong-chang and Hongnang, and Jangmyeongsan. Poems of longing and a prayer for a child — about 2 km apart."}},
  {id:"pj_north", type:"chain", ids:["pj_yongyeon","pj_gungteo","pj_yangmigol","pj_jangjamot"], days:7, reward:"t_north",
   name:{ko:"파주 북녘 길",ru:"Север Пхаджу",en:"Northern Paju"},
   desc:{ko:"7일 안에 파평 용연, 금파리 고려 궁터, 양미골 연자방아, 장자못을 모두 찾아가세요. 장자못에서는 절대 뒤돌아보지 마세요!",
         ru:"За 7 дней посетите пруд дракона Пхапхён, руины корёского дворца, жернов честного министра и пруд Чанджамот. У Чанджамота не оглядывайтесь!",
         en:"Within 7 days, visit the Papyeong dragon pond, the Goryeo palace site, the honest minister's millstone and Jangjamot pond. Don't look back at Jangjamot!"}},
  {id:"sw_market", type:"chain", ids:["sw_paldalsan","hwaseong","sw_paldalsa","sw_geobuk"], days:1, reward:"t_swmarket",
   name:{ko:"팔달산 아랫마을 한 바퀴",ru:"Круг под Пхальдальсаном",en:"Around Paldalsan"},
   desc:{ko:"하루 안에 팔달산, 수원 화성, 팔달사, 영동시장 거북산당을 모두 찾아가세요. 모두 걸어서 갈 수 있고, 시장에서 한 끼 먹기 좋은 길입니다.",
         ru:"За один день посетите гору Пхальдальсан, крепость Хвасон, храм Пхальдальса и святилище Кобуксандан на рынке Ёндон. Всё в пешей доступности — а на рынке можно перекусить.",
         en:"In one day, visit Paldalsan, Hwaseong Fortress, Paldalsa temple and the Geobuksandang shrine in Yeongdong Market. All within walking distance, with lunch at the market."}},
  {id:"sw_water", type:"chain", ids:["sw_manseok","sw_seoho","sw_nosong"], days:7, reward:"t_swwater",
   name:{ko:"정조의 물길",ru:"Вода и сосны Чонджо",en:"Jeongjo's Waters"},
   desc:{ko:"7일 안에 만석거, 서호 축만제, 노송지대를 모두 찾아가세요. 정조가 백성의 농사를 위해 만든 저수지와 손수 심게 한 소나무 길입니다.",
         ru:"За 7 дней посетите водохранилища Мансокко и Чхунманджэ (Сохо) и сосновую аллею Носон — то, что король Чонджо построил и посадил ради крестьян.",
         en:"Within 7 days, visit Manseokgeo, Seoho's Chungmanje reservoir and the Old Pine Road — built and planted by King Jeongjo for the farmers."}},
  {id:"nov", type:"period", from:"2026-11-01", to:"2026-11-30", need:3, reward:"t_autumn",
   name:{ko:"늦가을 전설 주간",ru:"Легенды поздней осени",en:"Late Autumn Legends"},
   desc:{ko:"11월 안에 아무 전설 3곳을 방문하세요.",ru:"Посетите любые 3 легенды до конца ноября.",en:"Visit any 3 legends before the end of November."}},
  {id:"weekend", type:"weekend", need:2, reward:"t_weekend",
   name:{ko:"주말 산책자",ru:"Прогулка выходного дня",en:"Weekend Walker"},
   desc:{ko:"토요일이나 일요일에 도장 2개를 찍으세요.",ru:"Поставьте 2 печати в субботу или воскресенье.",en:"Collect 2 stamps on a Saturday or Sunday."}}
];

// Звания: count — за число печатей, region — все места региона, challenge — за челлендж, submit — за добавленные легенды
window.TITLES = [
  {id:"t_first", kind:"count", need:1, name:{ko:"첫 발걸음",ru:"Первый шаг",en:"First Step"}, desc:{ko:"전설 1곳 방문",ru:"Посетить 1 легенду",en:"Visit 1 legend"}},
  {id:"t_hunter", kind:"count", need:3, name:{ko:"이야기 사냥꾼",ru:"Охотник за историями",en:"Story Hunter"}, desc:{ko:"전설 3곳 방문",ru:"Посетить 3 легенды",en:"Visit 3 legends"}},
  {id:"t_collector", kind:"count", need:10, name:{ko:"전설 수집가",ru:"Собиратель легенд",en:"Legend Collector"}, desc:{ko:"전설 10곳 방문",ru:"Посетить 10 легенд",en:"Visit 10 legends"}},
  {id:"t_master", kind:"count", need:25, name:{ko:"전설의 대가",ru:"Мастер легенд",en:"Legend Master"}, desc:{ko:"전설 25곳 방문",ru:"Посетить 25 легенд",en:"Visit 25 legends"}},
  {id:"t_hs", kind:"region", region:"hs", need:10, name:{ko:"화성 토박이",ru:"Знаток Хвасона",en:"Hwaseong Local"}, desc:{ko:"화성 전설 10곳 방문",ru:"Посетить 10 легенд Хвасона",en:"Visit 10 Hwaseong legends"}},
  {id:"t_pj", kind:"region", region:"pj", need:10, name:{ko:"파주 토박이",ru:"Знаток Пхаджу",en:"Paju Local"}, desc:{ko:"파주 전설 10곳 방문",ru:"Посетить 10 легенд Пхаджу",en:"Visit 10 Paju legends"}},
  {id:"t_sw", kind:"region", region:"sw", need:8, name:{ko:"수원 토박이",ru:"Знаток Сувона",en:"Suwon Local"}, desc:{ko:"수원 전설 8곳 방문",ru:"Посетить 8 легенд Сувона",en:"Visit 8 Suwon legends"}},
  {id:"t_swmarket", kind:"challenge", ch:"sw_market", name:{ko:"시장골목 나그네",ru:"Бродяга рыночных улочек",en:"Market Lane Wanderer"}, desc:{ko:"챌린지 ‘팔달산 아랫마을 한 바퀴’ 완료",ru:"Челлендж «Круг под Пхальдальсаном»",en:"Complete “Around Paldalsan”"}},
  {id:"t_swwater", kind:"challenge", ch:"sw_water", name:{ko:"정조의 농부",ru:"Крестьянин Чонджо",en:"Jeongjo's Farmer"}, desc:{ko:"챌린지 ‘정조의 물길’ 완료",ru:"Челлендж «Вода и сосны Чонджо»",en:"Complete “Jeongjo's Waters”"}},
  {id:"t_yulgok", kind:"challenge", ch:"pj_river", name:{ko:"율곡의 벗",ru:"Друг Юльгока",en:"Friend of Yulgok"}, desc:{ko:"챌린지 ‘화석정의 불빛’ 완료",ru:"Челлендж «Огонь Хвасокчона»",en:"Complete “The Light of Hwaseokjeong”"}},
  {id:"t_pass", kind:"challenge", ch:"pj_hyeeum", name:{ko:"고개 지킴이",ru:"Страж перевала",en:"Keeper of the Pass"}, desc:{ko:"챌린지 ‘혜음령 넘는 길’ 완료",ru:"Челлендж «Дорога через Хеымнён»",en:"Complete “Over the Hyeeum Pass”"}},
  {id:"t_poet", kind:"challenge", ch:"pj_gyoha", name:{ko:"시를 품은 나그네",ru:"Хранитель стихов",en:"Keeper of Poems"}, desc:{ko:"챌린지 ‘시와 구절초’ 완료",ru:"Челлендж «Стихи и хризантемы»",en:"Complete “Poems and Mountain Daisies”"}},
  {id:"t_north", kind:"challenge", ch:"pj_north", name:{ko:"북녘 나그네",ru:"Северный странник",en:"Northern Wanderer"}, desc:{ko:"챌린지 ‘파주 북녘 길’ 완료",ru:"Челлендж «Север Пхаджу»",en:"Complete “Northern Paju”"}},
  {id:"t_jeongjo", kind:"challenge", ch:"jeongjo", name:{ko:"정조의 벗",ru:"Друг Чонджо",en:"Friend of Jeongjo"}, desc:{ko:"챌린지 ‘정조의 길’ 완료",ru:"Челлендж «Путь Чонджо»",en:"Complete “Jeongjo's Path”"}},
  {id:"t_monk", kind:"challenge", ch:"monk", name:{ko:"서봉산의 증인",ru:"Свидетель Собонсана",en:"Witness of Seobongsan"}, desc:{ko:"챌린지 ‘스님과 처녀’ 완료",ru:"Челлендж «Монах и девушка»",en:"Complete “The Monk and the Girl”"}},
  {id:"t_phoenix", kind:"challenge", ch:"phoenix", name:{ko:"봉황을 본 자",ru:"Видевший феникса",en:"Phoenix Seeker"}, desc:{ko:"챌린지 ‘화성의 봉황’ 완료",ru:"Челлендж «Фениксы Хвасона»",en:"Complete “Phoenixes of Hwaseong”"}},
  {id:"t_autumn", kind:"challenge", ch:"nov", name:{ko:"늦가을 나그네",ru:"Осенний странник",en:"Autumn Wanderer"}, desc:{ko:"챌린지 ‘늦가을 전설 주간’ 완료",ru:"Челлендж «Легенды поздней осени»",en:"Complete “Late Autumn Legends”"}},
  {id:"t_weekend", kind:"challenge", ch:"weekend", name:{ko:"주말 산책자",ru:"Гуляка выходного дня",en:"Weekend Walker"}, desc:{ko:"챌린지 ‘주말 산책자’ 완료",ru:"Челлендж «Прогулка выходного дня»",en:"Complete “Weekend Walker”"}},
  {id:"t_lights", kind:"cheer", need:100, name:{ko:"불빛 지킴이",ru:"Хранитель огней",en:"Keeper of Lights"}, desc:{ko:"소원 100개 응원",ru:"Поддержать 100 желаний",en:"Cheer 100 wishes"}},
  {id:"t_scribe", kind:"submit", need:1, name:{ko:"이야기꾼",ru:"Сказитель",en:"Storyteller"}, desc:{ko:"전설 1개 제보",ru:"Добавить 1 легенду",en:"Submit 1 legend"}}
];

// Игроки-примеры для рейтинга (заменятся данными с сервера)
window.SAMPLE_PLAYERS = [
  {nick:"산바람", stamps:9, title:"t_collector"}, {nick:"Minji", stamps:7, title:"t_jeongjo"},
  {nick:"화성토박이", stamps:5, title:"t_hs"}, {nick:"Алексей", stamps:2, title:"t_first"}
];

// Японские и китайские названия районов, челленджей и титулов
(() => {
  Object.assign(REGIONS["hs"], { ja: "華城", zh: "华城" });
  Object.assign(REGIONS["sw"], { ja: "水原", zh: "水原" });
  Object.assign(REGIONS["os"], { ja: "烏山", zh: "乌山" });
  Object.assign(REGIONS["yi"], { ja: "龍仁", zh: "龙仁" });
  Object.assign(REGIONS["pt"], { ja: "平沢", zh: "平泽" });
  Object.assign(REGIONS["asg"], { ja: "安城", zh: "安城" });
  Object.assign(REGIONS["sn"], { ja: "城南", zh: "城南" });
  Object.assign(REGIONS["ay"], { ja: "安養", zh: "安养" });
  Object.assign(REGIONS["uw"], { ja: "義王", zh: "义王" });
  Object.assign(REGIONS["gp"], { ja: "軍浦", zh: "军浦" });
  Object.assign(REGIONS["gc"], { ja: "果川", zh: "果川" });
  Object.assign(REGIONS["gm"], { ja: "光明", zh: "光明" });
  Object.assign(REGIONS["as"], { ja: "安山", zh: "安山" });
  Object.assign(REGIONS["sh"], { ja: "始興", zh: "始兴" });
  Object.assign(REGIONS["bc"], { ja: "富川", zh: "富川" });
  Object.assign(REGIONS["gmp"], { ja: "金浦", zh: "金浦" });
  Object.assign(REGIONS["gy"], { ja: "高陽", zh: "高阳" });
  Object.assign(REGIONS["pj"], { ja: "坡州", zh: "坡州" });
  Object.assign(REGIONS["yj"], { ja: "楊州", zh: "杨州" });
  Object.assign(REGIONS["uj"], { ja: "議政府", zh: "议政府" });
  Object.assign(REGIONS["dd"], { ja: "東豆川", zh: "东豆川" });
  Object.assign(REGIONS["yc"], { ja: "漣川", zh: "涟川" });
  Object.assign(REGIONS["pc"], { ja: "抱川", zh: "抱川" });
  Object.assign(REGIONS["nyj"], { ja: "南楊州", zh: "南杨州" });
  Object.assign(REGIONS["gr"], { ja: "九里", zh: "九里" });
  Object.assign(REGIONS["hn"], { ja: "河南", zh: "河南" });
  Object.assign(REGIONS["gj"], { ja: "広州", zh: "广州（京畿）" });
  Object.assign(REGIONS["ich"], { ja: "利川", zh: "利川" });
  Object.assign(REGIONS["yz"], { ja: "驪州", zh: "骊州" });
  Object.assign(REGIONS["ypy"], { ja: "楊平", zh: "杨平" });
  Object.assign(REGIONS["gpy"], { ja: "加平", zh: "加平" });
  Object.assign(REGIONS["gg"], { ja: "京畿道（その他）", zh: "京畿道（其他）" });
  Object.assign(REGIONS["se"], { ja: "ソウル", zh: "首尔" });
  Object.assign(REGIONS["ic"], { ja: "仁川", zh: "仁川" });
  Object.assign(REGIONS["gw"], { ja: "江原", zh: "江原" });
  Object.assign(REGIONS["cc"], { ja: "忠清", zh: "忠清" });
  Object.assign(REGIONS["jl"], { ja: "全羅", zh: "全罗" });
  Object.assign(REGIONS["gb"], { ja: "慶尚北道", zh: "庆尚北道" });
  Object.assign(REGIONS["gn"], { ja: "慶尚南道", zh: "庆尚南道" });
  Object.assign(REGIONS["jj"], { ja: "済州", zh: "济州" });
  Object.assign(CHALLENGES[0]["name"], { ja: "正祖の道", zh: "正祖之路" });
  Object.assign(CHALLENGES[0]["desc"], { ja: "7日以内に龍珠寺、隆陵、健陵を訪れよう。父へ向かう息子の道。3か所とも近くにあります。", zh: "7天内探访龙珠寺、隆陵和健陵。儿子走向父亲的路，三处相距很近。" });
  Object.assign(CHALLENGES[1]["name"], { ja: "僧と娘", zh: "僧人与姑娘" });
  Object.assign(CHALLENGES[1]["desc"], { ja: "1日で西峰山の山頂、スウィンギル岩、涙岩を訪れよう。", zh: "一天内探访西峰山山顶、歇脚岩和眼泪岩。" });
  Object.assign(CHALLENGES[2]["name"], { ja: "華城の鳳凰", zh: "华城的凤凰" });
  Object.assign(CHALLENGES[2]["desc"], { ja: "30日以内に鳳凰伝説ゆかりの3か所を訪れよう。", zh: "30天内探访三处与凤凰传说有关的地方。" });
  Object.assign(CHALLENGES[3]["name"], { ja: "花石亭の灯", zh: "花石亭之光" });
  Object.assign(CHALLENGES[3]["desc"], { ja: "1日で花石亭、臨津の渡し、臨津江の伴鷗亭を訪れよう。栗谷、黄喜、賢い渡し守の足跡をたどって。", zh: "一天内探访花石亭、临津渡口和临津江畔的伴鸥亭——追寻栗谷、黄喜和聪明船夫的足迹。" });
  Object.assign(CHALLENGES[4]["name"], { ja: "恵陰嶺を越えて", zh: "翻越惠阴岭" });
  Object.assign(CHALLENGES[4]["desc"], { ja: "1日で龍尾里の石仏、恵陰院跡、恵陰嶺、普光寺を訪れよう。広灘を通る古い道。石仏と普光寺ではランタンを灯せます。", zh: "一天内探访龙尾里石佛、惠阴院遗址、惠阴岭和普光寺——穿过广滩的古道。可在石佛和普光寺点灯笼。" });
  Object.assign(CHALLENGES[5]["name"], { ja: "詩と山菊", zh: "诗与山菊" });
  Object.assign(CHALLENGES[5]["desc"], { ja: "1日で詩人崔慶昌と洪娘の墓、長命山を訪れよう。恋しさの詩と子宝の祈り。約2km離れています。", zh: "一天内探访诗人崔庆昌与洪娘之墓以及长命山。思念之诗与求子之祷，相距约2公里。" });
  Object.assign(CHALLENGES[6]["name"], { ja: "北の坡州", zh: "北坡州" });
  Object.assign(CHALLENGES[6]["desc"], { ja: "7日以内に坡平の龍の池、高麗の宮殿跡、清廉な宰相の石臼、長者池を訪れよう。長者池では振り返らないで！", zh: "7天内探访坡平龙潭、高丽宫殿遗址、清官的石磨和长者池。在长者池可别回头！" });
  Object.assign(CHALLENGES[7]["name"], { ja: "八達山めぐり", zh: "八达山一圈" });
  Object.assign(CHALLENGES[7]["desc"], { ja: "1日で八達山、水原華城、八達寺、栄洞市場の亀山堂を訪れよう。すべて歩いて回れ、昼食は市場で。", zh: "一天内探访八达山、水原华城、八达寺和荣洞市场的龟山堂。步行可达，午饭就在市场吃。" });
  Object.assign(CHALLENGES[8]["name"], { ja: "正祖の水", zh: "正祖之水" });
  Object.assign(CHALLENGES[8]["desc"], { ja: "7日以内に万石渠、西湖の祝万堤、老松の道を訪れよう。正祖が農民のために築き、植えたもの。", zh: "7天内探访万石渠、西湖祝万堤和老松路——都是正祖为农民修建和种植的。" });
  Object.assign(CHALLENGES[9]["name"], { ja: "晩秋の伝説", zh: "晚秋传说" });
  Object.assign(CHALLENGES[9]["desc"], { ja: "11月末までに伝説を3つ訪れよう。", zh: "11月底前探访任意3个传说。" });
  Object.assign(CHALLENGES[10]["name"], { ja: "週末ウォーカー", zh: "周末行者" });
  Object.assign(CHALLENGES[10]["desc"], { ja: "土曜か日曜にスタンプを2つ集めよう。", zh: "在周六或周日收集2个印章。" });
  Object.assign(TITLES[0]["name"], { ja: "はじめの一歩", zh: "第一步" });
  Object.assign(TITLES[0]["desc"], { ja: "伝説を1つ訪れる", zh: "探访1个传说" });
  Object.assign(TITLES[1]["name"], { ja: "物語ハンター", zh: "故事猎人" });
  Object.assign(TITLES[1]["desc"], { ja: "伝説を3つ訪れる", zh: "探访3个传说" });
  Object.assign(TITLES[2]["name"], { ja: "伝説コレクター", zh: "传说收藏家" });
  Object.assign(TITLES[2]["desc"], { ja: "伝説を10個訪れる", zh: "探访10个传说" });
  Object.assign(TITLES[3]["name"], { ja: "伝説マスター", zh: "传说大师" });
  Object.assign(TITLES[3]["desc"], { ja: "伝説を25個訪れる", zh: "探访25个传说" });
  Object.assign(TITLES[4]["name"], { ja: "華城の地元民", zh: "华城通" });
  Object.assign(TITLES[4]["desc"], { ja: "華城の伝説を10個訪れる", zh: "探访10个华城传说" });
  Object.assign(TITLES[5]["name"], { ja: "坡州の地元民", zh: "坡州通" });
  Object.assign(TITLES[5]["desc"], { ja: "坡州の伝説を10個訪れる", zh: "探访10个坡州传说" });
  Object.assign(TITLES[6]["name"], { ja: "水原の地元民", zh: "水原通" });
  Object.assign(TITLES[6]["desc"], { ja: "水原の伝説を8個訪れる", zh: "探访8个水原传说" });
  Object.assign(TITLES[7]["name"], { ja: "市場の路地の旅人", zh: "市场小巷漫游者" });
  Object.assign(TITLES[7]["desc"], { ja: "「八達山めぐり」を達成", zh: "完成“八达山一圈”" });
  Object.assign(TITLES[8]["name"], { ja: "正祖の農夫", zh: "正祖的农夫" });
  Object.assign(TITLES[8]["desc"], { ja: "「正祖の水」を達成", zh: "完成“正祖之水”" });
  Object.assign(TITLES[9]["name"], { ja: "栗谷の友", zh: "栗谷之友" });
  Object.assign(TITLES[9]["desc"], { ja: "「花石亭の灯」を達成", zh: "完成“花石亭之光”" });
  Object.assign(TITLES[10]["name"], { ja: "峠の守り人", zh: "山岭守护者" });
  Object.assign(TITLES[10]["desc"], { ja: "「恵陰嶺を越えて」を達成", zh: "完成“翻越惠阴岭”" });
  Object.assign(TITLES[11]["name"], { ja: "詩の守り人", zh: "诗歌守护者" });
  Object.assign(TITLES[11]["desc"], { ja: "「詩と山菊」を達成", zh: "完成“诗与山菊”" });
  Object.assign(TITLES[12]["name"], { ja: "北の旅人", zh: "北方漫游者" });
  Object.assign(TITLES[12]["desc"], { ja: "「北の坡州」を達成", zh: "完成“北坡州”" });
  Object.assign(TITLES[13]["name"], { ja: "正祖の友", zh: "正祖之友" });
  Object.assign(TITLES[13]["desc"], { ja: "「正祖の道」を達成", zh: "完成“正祖之路”" });
  Object.assign(TITLES[14]["name"], { ja: "西峰山の証人", zh: "西峰山见证者" });
  Object.assign(TITLES[14]["desc"], { ja: "「僧と娘」を達成", zh: "完成“僧人与姑娘”" });
  Object.assign(TITLES[15]["name"], { ja: "鳳凰を探す者", zh: "寻凤人" });
  Object.assign(TITLES[15]["desc"], { ja: "「華城の鳳凰」を達成", zh: "完成“华城的凤凰”" });
  Object.assign(TITLES[16]["name"], { ja: "秋の旅人", zh: "秋日漫游者" });
  Object.assign(TITLES[16]["desc"], { ja: "「晩秋の伝説」を達成", zh: "完成“晚秋传说”" });
  Object.assign(TITLES[17]["name"], { ja: "週末ウォーカー", zh: "周末行者" });
  Object.assign(TITLES[17]["desc"], { ja: "「週末ウォーカー」を達成", zh: "完成“周末行者”" });
  Object.assign(TITLES[18]["name"], { ja: "灯の守り人", zh: "灯火守护者" });
  Object.assign(TITLES[18]["desc"], { ja: "願いを100件応援する", zh: "为100个愿望加油" });
  Object.assign(TITLES[19]["name"], { ja: "語り部", zh: "讲述者" });
  Object.assign(TITLES[19]["desc"], { ja: "伝説を1つ投稿する", zh: "投稿1个传说" });
})();
