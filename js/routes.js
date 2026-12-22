// ============================================================
// Маршруты на полдня: 2–4 места с историями рядом друг с другом.
// Составлены вручную по расстояниям между точками (соседние — до ~2,5 км).
// Длина считается по прямой ×1,3 (пешеходный путь длиннее прямой), время — 4 км/ч + 20 минут на месте.
// Прогресс: печати, поставленные после нажатия «Начать маршрут».
// ============================================================
window.ROUTES = [
  { id: "r_hs_jeongjo", region: "hs", stops: ["yongju", "yungneung", "geolleung"],
    name: { ko: "정조의 효심길", ru: "Путь сыновней любви Чонджо", en: "Jeongjo's Path of Devotion" },
    desc: { ko: "아버지를 그리워한 정조가 세운 절과 두 왕릉을 잇는 숲길입니다.", ru: "Храм, который Чонджо построил в память об отце, и два царских кургана в сосновом лесу.", en: "The temple Jeongjo built for his father and two royal tombs in a pine forest." } },
  { id: "r_hs_wells", region: "hs", stops: ["samjokri", "yeogae", "geumbul", "geumdang"],
    name: { ko: "송산 우물과 황금불상 이야기길", ru: "Колодцы Сонсана и золотой Будда", en: "Songsan Wells and the Golden Buddha" },
    desc: { ko: "말무덤, 마르지 않는 우물, 사라진 황금불상 — 송산의 옛이야기를 따라 걷습니다.", ru: "Могила коня, неиссякаемый колодец и пропавший золотой Будда — старые истории Сонсана.", en: "A horse's grave, a never-dry well and a lost golden Buddha — old tales of Songsan." } },
  { id: "r_hs_dangseong", region: "hs", stops: ["yukgyodong", "dangseong", "hongnang"],
    name: { ko: "당성과 홍랑각시 길", ru: "Крепость Тансон и дева Хоннан", en: "Dangseong Fortress and Lady Hongnang" },
    desc: { ko: "바다를 지키던 옛 성과 홍법사의 슬픈 사랑 이야기.", ru: "Старая крепость, сторожившая море, и грустная история любви у храма Хонбопса.", en: "An old fortress that guarded the sea and a sad love story at Hongbeopsa." } },
  { id: "r_sw_fortress", region: "sw", stops: ["sw_paldalsan", "hwaseong", "sw_yongyeon", "sw_manseok"],
    name: { ko: "수원 화성 한 바퀴", ru: "Вокруг крепости Хвасон", en: "Around Hwaseong Fortress" },
    desc: { ko: "팔달산에서 성곽을 따라 용연과 만석거까지.", ru: "С горы Пхальдальсан вдоль стен крепости к пруду Ёнъён и водохранилищу Мансокко.", en: "From Paldalsan along the walls to Yongyeon pond and Manseokgeo." } },
  { id: "r_sw_gwanggyo", region: "sw", stops: ["sw_gwanggyo", "sw_sinbal", "sw_igo"],
    name: { ko: "광교산 옛이야기 길", ru: "Истории горы Кванъгёсан", en: "Tales of Gwanggyosan" },
    desc: { ko: "산 이름의 유래, 신발에서 자란 느티나무, 이고 선생의 묘.", ru: "Откуда имя горы, дзельква, выросшая из сандалии, и могила учёного Иго.", en: "The mountain's name, a zelkova grown from a shoe, and scholar Igo's tomb." } },
  { id: "r_pj_paepyeong", region: "pj", stops: ["pj_gungteo", "pj_yongyeon", "pj_yeoeumtan"],
    name: { ko: "파평 용연과 고려 궁터", ru: "Пхапхён: драконий пруд и дворец Корё", en: "Papyeong: Dragon Pond and Goryeo Palace" },
    desc: { ko: "파평 윤씨 시조가 태어난 용연과 임진강 여울.", ru: "Пруд, где родился предок рода Юн из Пхапхёна, и перекаты реки Имджин.", en: "The pond where the Papyeong Yun ancestor was born and the Imjin rapids." } },
  { id: "r_pj_imjin", region: "pj", stops: ["pj_hwaseokjeong", "pj_imjinnaru"],
    name: { ko: "화석정과 임진나루", ru: "Хвасокчон и переправа Имджин", en: "Hwaseokjeong and Imjin Ferry" },
    desc: { ko: "율곡의 정자와 선조가 강을 건넌 밤의 나루 — 짧은 강변 산책.", ru: "Беседка Юльгока и переправа, где король ночью переходил реку. Короткая прогулка у реки.", en: "Yulgok's pavilion and the ferry where the king crossed at night. A short riverside walk." } },
  { id: "r_pj_wollong", region: "pj", stops: ["pj_yongsangsa", "pj_okseokdong", "pj_okdollae"],
    name: { ko: "월롱산 옥돌 이야기", ru: "Гора Воллонсан и нефритовый ручей", en: "Wollongsan and the Jade Stream" },
    desc: { ko: "월롱산의 절, 옥석동의 묘, 옥돌이 굴러 내려온 냇가.", ru: "Храм на Воллонсане, могила в Оксокдоне и ручей, где катились нефритовые камни.", en: "A temple on Wollongsan, a tomb in Okseokdong and the stream of jade stones." } },
  { id: "r_pj_yungwan", region: "pj", stops: ["pj_yongmi", "pj_yungwan", "pj_cheosabawi"],
    name: { ko: "용미리 석불과 윤관 장군", ru: "Каменные Будды Ёнмири и генерал Юн Гван", en: "Yongmi-ri Buddhas and General Yun Gwan" },
    desc: { ko: "바위에 새긴 두 부처와 고려 명장의 묘.", ru: "Два Будды, высеченные в скале, и могила великого полководца Корё.", en: "Two Buddhas carved in rock and the tomb of a great Goryeo general." } },
  { id: "r_pj_hyeeum", region: "pj", stops: ["pj_hyeeumryeong", "pj_hyeeumwon"],
    name: { ko: "혜음령 고갯길", ru: "Перевал Хеымнён", en: "Hyeeumnyeong Pass" },
    desc: { ko: "도적을 피해 넘던 고개와 나그네를 지켜 준 고려 혜음원 터.", ru: "Перевал, где путники боялись разбойников, и руины приюта Хеымвон эпохи Корё.", en: "The pass travellers feared for bandits and the ruins of Goryeo's Hyeeumwon inn." } },
  { id: "r_yi_halmi", region: "yi", stops: ["yi_halmisanseong", "yi_seokseongsan"],
    name: { ko: "할미성과 석성산 봉수", ru: "Бабушкина крепость и сигнальный огонь", en: "Grandmother's Fortress and the Beacon" },
    desc: { ko: "마고할미가 하룻밤에 쌓았다는 성에서 능선을 따라 봉수대가 있던 석성산 꼭대기까지.", ru: "От крепости, которую бабушка Маго построила за ночь, по хребту к сигнальному посту на вершине Соксонсан.", en: "From the fortress Grandmother Mago built in a night along the ridge to the beacon on Seokseongsan." } },
  { id: "r_yi_wonsam", region: "yi", stops: ["yi_yagwangju", "yi_munsusan"],
    name: { ko: "원삼 들판과 문수산", ru: "Поля Вонсама и гора Мунсусан", en: "Wonsam Fields and Munsusan" },
    desc: { ko: "무학대사가 본 '빛나는 구슬'의 들판에서 지혜의 보살이 새겨진 문수산 바위까지.", ru: "От полей «светящейся жемчужины» монаха Мухака к скале с бодхисаттвами мудрости на Мунсусане.", en: "From the 'shining pearl' fields Muhak saw to the rock bodhisattvas of wisdom on Munsusan." } },
  { id: "r_as_sea", region: "as", stops: ["as_byeolmang", "as_soreung", "as_jaetmeori"],
    name: { ko: "바다를 바라보던 언덕들", ru: "Холмы, что смотрели на море", en: "Hills That Watched the Sea" },
    desc: { ko: "기다린 아내의 별망산, 관우물 이야기, 서희의 꿈이 깃든 잿머리 성황당 — 옛 바닷가를 따라 걷습니다.", ru: "Пёльмансан ждавшей жены, «колодец гроба» и святилище Джэтмори из сна посла Со Хи — вдоль старого берега.", en: "The waiting wife's hill, the coffin well and Jaetmeori shrine from Seo Hui's dream — along the old shore." } },
  { id: "r_as_danwon", region: "as", stops: ["as_danwon", "as_jinejangteo", "as_jeolgol"],
    name: { ko: "단원과 성포·고잔 옛이야기", ru: "Тханвон и сказки Сонпхо и Коджана", en: "Danwon and the Tales of Seongpo and Gojan" },
    desc: { ko: "김홍도가 그림을 배운 고장, 두꺼비가 은혜를 갚은 지네장터, 대를 잇게 해 준 절골.", ru: "Край, где учился Ким Хондо, благодарная жаба из Чине-джантхо и долина храма Чольголь.", en: "Where Kim Hong-do learned to paint, the grateful toad of Jinejangteo and the temple valley of Jeolgol." } },
  { id: "r_os_doksan", region: "os", stops: ["os_semadae", "os_geumam"],
    name: { ko: "세마대와 고인돌 길", ru: "Семадэ и дольмены", en: "Semadae and the Dolmens" },
    desc: { ko: "쌀로 말을 씻긴 독산성에서 숲길을 내려와 금암동 고인돌공원까지 — 경기옛길 독산성길 구간입니다.", ru: "От крепости Токсан, где «мыли коня рисом», лесом вниз к парку дольменов Кымам — часть старой тропы Токсансон.", en: "From Doksan fortress, where the horse was 'washed' with rice, down through the woods to the Geumam dolmens." } },
  { id: "r_os_town", region: "os", stops: ["os_gwollisa", "os_omijang", "os_pilbongsan"],
    name: { ko: "궐리사에서 필봉산까지", ru: "От Квольриса к Пхильбонсану", en: "From Gwollisa to Pilbongsan" },
    desc: { ko: "공자를 모신 궐리사의 은행나무, 오미장의 옛 장터, 정조가 이름 지은 붓 봉우리.", ru: "Гинкго святилища Конфуция, старый рынок Оми и «вершина-кисть», названная Чонджо.", en: "Gwollisa's ginkgo, the old Omi market and the brush peak Jeongjo named." } },
  { id: "r_sn_yeongjang", region: "sn", stops: ["sn_bongguksa", "sn_manggyeongam"],
    name: { ko: "영장산 두 절", ru: "Два храма Ёнджансана", en: "Two Temples of Yeongjangsan" },
    desc: { ko: "두 공주를 위해 다시 세운 봉국사에서 숲길을 올라 서울이 내려다보이는 망경암 칠성대까지.", ru: "От Понгуксы, отстроенного ради двух принцесс, лесом вверх к алтарю Семи звёзд Манкёнама с видом на Сеул.", en: "From Bongguksa, rebuilt for two princesses, up through the woods to Manggyeongam's Seven Stars terrace overlooking Seoul." } },
  { id: "r_gp_dangsup", region: "gp", stops: ["gp_galchi", "gp_dangsup", "gp_jeong", "gp_surisa"],
    name: { ko: "당숲길과 수리사", ru: "Дорога священной рощи и Суриса", en: "The Sacred Grove Trail to Surisa" },
    desc: { ko: "갈대가 많던 갈치저수지에서 삼백 년 된 덕고개 당숲, 정난종 묘역을 지나 수리산의 천년 고찰까지.", ru: "От «тростникового» водохранилища Кальчхи через трёхсотлетнюю рощу Токкоге и могилы Чон Нанджона к тысячелетнему храму Сурисана.", en: "From the once-reedy Galchi Reservoir past the 300-year-old Deokgogae grove and Jeong Nan-jong's tombs to Surisan's ancient temple." } },
  { id: "r_gp_suri", region: "gp", stops: ["gp_gwangjeong", "gp_norang", "gp_suri"],
    name: { ko: "거북과 독수리의 산", ru: "Гора черепахи и орла", en: "Mountain of the Turtle and the Eagle" },
    desc: { ko: "안양군 묘의 거북 받침돌에서 노랑바위가 있는 관모봉을 지나, 독수리 머리만큼 남았다는 태을봉 정상까지.", ru: "От каменной черепахи у могилы принца Анъяна мимо Квамобона с Жёлтой скалой к вершине Тхэыльбон «размером с голову орла».", en: "From the stone turtle at Prince Anyang's tomb past Gwanmobong and Norang Rock to Taeeulbong, 'the size of an eagle's head'." } },
  { id: "r_pt_sea", region: "pt", stops: ["pt_noeul", "pt_simboksa", "pt_jamisan", "pt_sudosa"],
    name: { ko: "서평택 바닷길", ru: "Морской путь западного Пхёнтхэка", en: "The Sea Road of West Pyeongtaek" },
    desc: { ko: "동요 '노을'의 평택호, 바다에서 건진 심복사 부처님, 임경업 누이의 자미산성, 원효가 해골물을 마신 수도사 — 차로 도는 길입니다.", ru: "Озеро песни «Закат», Будда Симбоксы из моря, крепость сестры Им Гёнопа и Судоса, где Вонхё пил из черепа, — маршрут на машине.", en: "The lake of 'Sunset Glow', Simboksa's Buddha from the sea, the general's sister's fortress and Sudosa of Wonhyo's skull water — a driving route." } },
  { id: "r_ay_seoksu", region: "ay", stops: ["ay_manan", "ay_anyangsa"],
    name: { ko: "석수동 옛길", ru: "Старая дорога Соксу-дона", en: "The Old Road of Seoksu-dong" },
    desc: { ko: "정조의 무지개 다리 만안교에서 삼성천을 따라 안양예술공원의 안양사 터와 바위에 새긴 종까지 걸어갑니다.", ru: "От радужного моста Чонджо вдоль ручья Самсончхон к месту храма Анъянса и колоколу на скале в художественном парке.", en: "From Jeongjo's rainbow bridge along Samseongcheon to the Anyangsa site and the rock-carved bell in Anyang Art Park." } },
  { id: "r_uw_samnam", region: "uw", stops: ["uw_morak", "uw_omaegi", "uw_sageun"],
    name: { ko: "모락산길 — 삼남길 제3길", ru: "Тропа Моракссан — 3-й участок 삼남길", en: "The Moraksan Trail — Samnam-gil Section 3" },
    desc: { ko: "한양을 그리던 임영대군 묘역에서 다섯 말이 달리는 오매기마을을 지나 정조가 쉬어 가던 사근행궁 터까지.", ru: "От гробницы принца, тосковавшего по столице, через деревню «пяти коней» Омэги к месту дворца, где отдыхал Чонджо.", en: "From the tomb of the prince who longed for the capital, through Omaegi of the five horses, to the palace site where Jeongjo rested." } },
  { id: "r_asg_juksan", region: "asg", stops: ["asg_jukju", "asg_taepyeong", "asg_gisol"],
    name: { ko: "죽산 미륵길", ru: "Дорога Мирыков Чуксана", en: "The Maitreya Road of Juksan" },
    desc: { ko: "오누이가 쌓았다는 죽주산성에서 길손의 태평미륵, 궁예미륵과 쌍미륵까지 — 차로 도는 길입니다.", ru: "От крепости, построенной в споре брата и сестры, к Мирыку путников Тхэпхён, «Мирыку Кунъе» и двойному Мирыку — маршрут на машине.", en: "From the fortress of the sibling contest to the travellers' Taepyeong Maitreya, Gungye's Maitreya and the twin pair — a driving route." } },
  { id: "r_gm_soha", region: "gm", stops: ["gm_ori", "gm_muui"],
    name: { ko: "소하동·일직동 두 사람의 길", ru: "Дорога двух людей: Соха-дон и Ильджик-дон", en: "The Road of Two Men: Soha-dong to Iljik-dong" },
    desc: { ko: "임금이 집을 지어 준 청백리 이원익의 관감당에서 충무공 곁을 지킨 무의공 이순신의 묘까지 걸어갑니다.", ru: "От дома Кванкамдан честного министра Ли Вонъика пешком к гробнице Мууйгона Ли Сунсина, стоявшего рядом с адмиралом.", en: "From Gwangamdang, the honest minister Yi Won-ik's house, on foot to the tomb of Muuigong Yi Sun-sin, who stood by the admiral." } },
  { id: "r_sh_west", region: "sh", stops: ["sh_gwangok", "sh_gunja", "sh_oido"],
    name: { ko: "연꽃에서 바다까지", ru: "От лотосов к морю", en: "From Lotuses to the Sea" },
    desc: { ko: "강희맹의 연꽃 연못 관곡지, 신라 마지막 왕을 모신 군자봉, 까마귀 귀 섬 오이도의 노을 — 차로 도는 길입니다.", ru: "Пруд лотосов Кан Химэна, гора Кунджабон с почитанием последнего короля Силлы и закат на «острове вороньих ушей» — маршрут на машине.", en: "Gang Hui-maeng's lotus pond, Gunjabong honouring Silla's last king and sunset at 'crow's ear' Oido — a driving route." } },
  { id: "r_gmp_geumneung", region: "gmp", stops: ["gmp_jangneung", "gmp_hyanggyo"],
    name: { ko: "금릉옛길 — 장릉에서 향교까지", ru: "Старая дорога Кымнын — от Чаннына к хянгё", en: "Geumneung Old Road — Jangneung to the Hyanggyo" },
    desc: { ko: "아들 인조가 옮겨 모신 원종의 능 장릉에서, 1,200년 넘은 이름 '김포'의 옛 중심 향교까지 걸어갑니다.", ru: "От гробницы Чаннын, куда король Инджо перенёс отца, пешком к конфуцианской школе в старом центре Кимпхо.", en: "From Jangneung, where King Injo reburied his father, on foot to the hyanggyo in the old heart of Gimpo." } },
  { id: "r_gr_donggu", region: "gr", stops: ["gr_donggureung", "gr_geonwon"],
    name: { ko: "동구릉 — 억새 덮인 왕릉까지", ru: "Тонгурын — к королевскому кургану под тростником", en: "Donggureung — to the Royal Tomb Under Silver Grass" },
    desc: { ko: "소와 말의 경주로 정해졌다는 능 자리 입구에서 태조의 억새 무덤 건원릉까지 숲길을 걸어갑니다.", ru: "От входа в Тонгурын, место которого «решил» бег вола и коня, лесной тропой к кургану Тхэджо под тростником.", en: "From the entrance of the site 'decided' by the ox-and-horse race, along forest paths to Taejo's grass-covered Geonwolleung." } },
  { id: "r_gr_acha", region: "gr", stops: ["gr_achasan", "gr_ssalbawi"],
    name: { ko: "아차산 — '아차'에서 쌀바위까지", ru: "Ачхасан — от «ачха!» к рисовому камню", en: "Achasan — From 'Oops!' to the Rice Rock" },
    desc: { ko: "장사가 산을 놓친 아차산 해맞이공원에서 사람 수만큼 쌀이 나왔다는 대성암까지 걸어갑니다.", ru: "От парка рассвета на Ачхасане, где силач уронил гору, пешком к скиту Тэсонам с рисовым камнем.", en: "From Achasan Sunrise Park, where the strongman dropped the mountain, on foot to Daeseongam's rice rock." } },
  { id: "r_gj_sanseong", region: "gj", stops: ["gj_maehwa", "gj_maebawi", "gj_sungnyeol"],
    name: { ko: "남한산성 서쪽 성곽길", ru: "Западная стена Намхансансона", en: "Namhansanseong's West Wall" },
    desc: { ko: "구렁이 처녀의 매화터가 내려다보이는 서문에서 매바위와 청량당을 지나 온조왕과 이서를 모신 숭렬전까지 걸어갑니다.", ru: "От Западных ворот, где видно место сливы девы-змеи, мимо Мэбави и Чхоннянданга к святилищу Онджо и И Со.", en: "From the West Gate overlooking the serpent maiden's plum site, past Hawk Rock and Cheongnyangdang to the shrine of Onjo and Yi Seo." } },
  { id: "r_hn_chungung", region: "hn", stops: ["hn_iseong", "hn_godujeol"],
    name: { ko: "위례의 언덕 — 이성산성과 생이고개", ru: "Холмы Вирё — Исонсансон и перевал Сэнъи", en: "Wirye Hills — Iseongsanseong and Saengi Pass" },
    desc: { ko: "온조가 고른 강 남쪽 땅을 굽어보는 이성산성에서 빈대 때문에 사라진 고두절 고개까지 걸어갑니다.", ru: "От крепости над землёй, выбранной Онджо, пешком к перевалу храма, исчезнувшего из-за клопов.", en: "From the fortress above Onjo's chosen land south of the river, on foot to the pass of the temple undone by bedbugs." } },
  { id: "r_hn_domi", region: "hn", stops: ["hn_domi", "hn_geomdan"],
    name: { ko: "도미나루에서 검단산으로", ru: "От переправы Томи к Комдансану", en: "From Domi Ferry to Geomdansan" },
    desc: { ko: "도미 부인이 배를 탄 나루에서 검단선사의 산 정상까지 — 두 강이 만나는 풍경을 향해 오르는 산길입니다.", ru: "От переправы жены Томи к вершине горы отшельника Комдана — подъём к виду на слияние двух рек.", en: "From Lady Domi's ferry to the hermit Geomdan's summit — a climb toward the view of two rivers meeting." } },
  { id: "r_nyj_jojan", region: "nyj", stops: ["nyj_dasan", "nyj_sujongsa"],
    name: { ko: "두물머리 언덕 — 다산에서 수종사까지", ru: "У слияния рек — от Тасана к Сучжонса", en: "Above Dumulmeori — From Dasan to Sujongsa" },
    desc: { ko: "책 한 짐을 열흘 만에 다 읽었다는 정약용의 집에서 물방울이 종소리를 낸 운길산 수종사까지 — 차로 도는 길입니다.", ru: "От дома Чон Якёна, прочитавшего воз книг за десять дней, к храму водяного колокола на Унгильсане — маршрут на машине.", en: "From the home of Jeong Yak-yong, who read a horseload of books in ten days, to the water-bell temple on Ungilsan — a driving route." } },
  { id: "r_dd_soyo", region: "dd", stops: ["dd_yoseok", "dd_jajaeam"],
    name: { ko: "소요산 — 요석공주에서 원효까지", ru: "Сойосан — от принцессы Ёсок к Вонхё", en: "Soyosan — From Princess Yoseok to Wonhyo" },
    desc: { ko: "원효를 기다렸다는 요석공주의 별궁 터에서 단풍 숲길을 따라 원효가 관음보살을 만난 자재암까지 걸어 오릅니다.", ru: "От места дворца принцессы Ёсок, ждавшей Вонхё, по кленовой тропе вверх к скиту Чаджэам, где Вонхё встретил Гваныма.", en: "From the palace site of Princess Yoseok, who waited for Wonhyo, up the maple path to Jajaeam, where Wonhyo met Gwaneum." } },
  { id: "r_uj_hoeryong", region: "uj", stops: ["uj_jeonjwa", "uj_hoeryong", "uj_angol"],
    name: { ko: "태조의 길 — 전좌마을에서 회룡사로", ru: "Путь Тхэджо — от Чонджва к Хверёнсе", en: "Taejo's Road — From Jeonjwa to Hoeryongsa" },
    desc: { ko: "두 임금이 마주 앉은 전좌마을에서 '용이 돌아온' 회룡사를 지나, 천리마 표동의 이야기가 남은 안골 계곡까지 걷습니다.", ru: "От места встречи двух королей к храму «вернувшегося дракона» и дальше в долину Анголь с историей коня Пхёдона.", en: "From where two kings sat face to face, past the temple of 'the returning dragon', on to Angol valley and the tale of the horse Pyodong." } },
  { id: "r_uj_surak", region: "uj", stops: ["uj_seogye", "uj_suraksan"],
    name: { ko: "수락산 선비길", ru: "Тропа учёных на Сураксане", en: "The Scholars' Path on Suraksan" },
    desc: { ko: "벼슬을 버리고 농사를 지은 박세당의 고택에서 김시습의 글씨가 남은 석림사 계곡까지 걸어갑니다.", ru: "От дома Пак Седана, сменившего чин на плуг, к долине Соклимса с надписью Ким Сисыпа.", en: "From the house of Bak Se-dang, who traded office for the plough, to Seongnimsa valley with Kim Si-seup's writing." } },
  { id: "r_yc_misan", region: "yc", stops: ["yc_sungui", "yc_jeongbal", "yc_heomok"],
    name: { ko: "임진강 북쪽 길 — 돌배, 투구, 비석", ru: "Северный берег Имджингана — лодка, шлем и стела", en: "North of the Imjin — Boat, Helmet and Stele" },
    desc: { ko: "돌배가 머문 숭의전에서 말이 투구를 물고 온 정발 장군 묘, 축지법을 썼다는 허목의 묘까지 — 차로 도는 길입니다.", ru: "От Сунъичона с каменной лодкой к могиле Чон Баля, куда конь принёс шлем, и к могиле Хо Мока, «сжимавшего землю», — маршрут на машине.", en: "From Sungeuijeon of the stone boat to Jeong Bal's tomb, where the horse brought the helmet, and Heo Mok's tomb — a driving route." } },
  { id: "r_yj_hyochon", region: "yj", stops: ["yj_surenemi", "yj_baekingeol"],
    name: { ko: "효촌리 옛길", ru: "Старая дорога Хёчхон-ри", en: "The Old Road of Hyochon-ri" },
    desc: { ko: "쉰 명이 모여야 넘던 수레네미고개 마을에서 꿩이 알을 품은 명당, 청백리 백인걸의 묘까지 걸어갑니다.", ru: "От деревни у перевала, который переходили по пятьдесят, к могиле честного Пэк Ингеля на месте «фазанихи на яйцах».", en: "From the village of the pass crossed fifty at a time to honest Baek In-geol's tomb on the 'pheasant on eggs' site." } }
];

window.Routes = {
  LEG: 1.3,        // пешком путь длиннее прямой
  KMH: 4,          // скорость пешком
  STOP_MIN: 20,    // минут на каждом месте

  stops(r) { return r.stops.map(byId).filter(l => l && pos(l)); },
  info(r) {
    const s = this.stops(r);
    let m = 0;
    for (let i = 1; i < s.length; i++) m += Geo.distance(pos(s[i - 1]), pos(s[i])) * this.LEG;
    const min = Math.round(m / 1000 / this.KMH * 60 + s.length * this.STOP_MIN);
    return { s, km: m / 1000, min };
  },
  started() { return store.get("route", null); },
  done(r) {
    const st = this.started();
    const since = st && st.id === r.id ? st.at : null;
    return r.stops.filter(id => visits[id] && !visits[id].test && (since ? visits[id].t >= since : false)).length;
  },
  dur(min) { const h = Math.floor(min / 60), m = min % 60; return t("rtDur", { h, m: String(m).padStart(2, "0") }); },

  // Полоса маршрутов над списком легенд (только районы, которые уже загружены)
  strip() {
    const list = ROUTES.filter(r => (ui.region === "all" || ui.region === r.region) && this.stops(r).length >= 2);
    if (!list.length || ui.region === "wish") return "";
    const st = this.started();
    return `<h3 class="sub-h">${Ico("route")} ${t("rtH")}</h3><div class="rt-strip">${list.map(r => {
      const i = this.info(r), first = i.s[0];
      const on = st && st.id === r.id;
      return `<button class="rt-card ${on ? "on" : ""}" data-route="${esc(r.id)}">
        ${first ? thumbHtml(first, "rt-img") : ""}
        <b>${esc(tr(r.name))}</b>
        <span class="meta">${t("rtStops", { n: i.s.length })} · ${i.km.toFixed(1)} ${t("km")} · ${this.dur(i.min)}</span>
        ${on ? `<span class="rt-prog">${t("rtProg", { a: this.done(r), b: r.stops.length })}</span>` : ""}
      </button>`;
    }).join("")}</div>`;
  },

  view(id) {
    const r = ROUTES.find(x => x.id === id); if (!r) { ui.routeId = null; return walkView(); }
    const i = this.info(r), st = this.started(), on = st && st.id === r.id;
    const got = this.done(r), total = r.stops.length;
    const walkLink = (a, b) => `https://map.kakao.com/link/by/walk/${encodeURIComponent(tr(a.name))},${pos(a).lat},${pos(a).lng}/${encodeURIComponent(tr(b.name))},${pos(b).lat},${pos(b).lng}`;
    return topBar() + `<button class="back" data-route-back>${t("back")}</button>
    <article class="detail route">
      <div class="meta">${esc(regionName(r.region))} · ${t("rtH")}</div>
      <h2>${esc(tr(r.name))}</h2>
      <p>${esc(tr(r.desc))}</p>
      <div class="rt-facts"><span>${Ico("pin")} ${t("rtStops", { n: i.s.length })}</span><span>${Ico("route")} ${i.km.toFixed(1)} ${t("km")}</span><span>${Ico("clock")} ${this.dur(i.min)}</span></div>
      <div id="map" class="rt-map"></div>
      ${on ? `<div class="rt-progbar"><i style="width:${Math.round(got / total * 100)}%"></i></div>
        <p class="meta">${got >= total ? `<b class="okline">${t("rtDone")}</b>` : t("rtProg", { a: got, b: total })}</p>` : ""}
      <ol class="rt-stops">${i.s.map((l, k) => {
        const leg = k > 0 ? Geo.distance(pos(i.s[k - 1]), pos(l)) * this.LEG : 0;
        return `${k > 0 ? `<li class="rt-leg"><span>${Ico("route")} ${Geo.format(leg, lang)} · ${Math.max(1, Math.round(leg / 1000 / this.KMH * 60))} ${t("min")}</span>
            <a href="${walkLink(i.s[k - 1], l)}" target="_blank" rel="noopener">${t("rtKakaoWalk")}</a></li>` : ""}
          <li class="rt-stop ${visits[l.id] ? "got" : ""}"><button data-open="${esc(l.id)}"><span class="rt-n">${k + 1}</span>
            <span class="nb-txt"><b>${esc(tr(l.name))}</b><span class="meta">${esc(tr(l.place))}</span></span>
            ${visits[l.id] ? `<span class="okmark">${Ico("check")}</span>` : ""}</button></li>`;
      }).join("")}</ol>
      <p class="note">${t("rtFoodHint")}</p>
      ${on ? `<button class="btn ghost" data-route-stop>${t("rtStop")}</button>`
        : `<button class="btn" data-route-start="${esc(r.id)}">${Ico("route")} ${t("rtStart")}</button>`}
      <p class="note">${t("rtNote")}</p>
    </article>`;
  },

  // Карта маршрута: линия и номера точек
  initMap(id) {
    const r = ROUTES.find(x => x.id === id); if (!r || !document.getElementById("map") || !needMap()) return;
    const s = this.stops(r); if (!s.length) return;
    const ll = s.map(l => [pos(l).lat, pos(l).lng]);
    baseMap(ll[0], 13);
    LM.polyline(ll, { color: "#2B4C86", weight: 4, opacity: .8, dashArray: "8 8" }).addTo(map);
    s.forEach((l, k) => {
      const icon = LM.divIcon({ className: "", html: `<div class="rt-pin ${visits[l.id] ? "got" : ""}">${k + 1}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] });
      LM.marker(ll[k], { icon }).addTo(map).bindPopup(`<b>${esc(tr(l.name))}</b><br><button class="popbtn" data-open-map="${esc(l.id)}">${t("secOpen")} →</button>`);
    });
    map.fitBounds(LM.latLngBounds(ll).pad(0.25));
    if (Geo.last) drawMe();
  },

  handles(d, b) { return !!(d.route || d.routeStart) || b.hasAttribute("data-route-back") || b.hasAttribute("data-route-stop"); },
  click(b) {
    const d = b.dataset;
    if (d.route) { ui = { ...ui, routeId: d.route, openId: null }; render(); return window.scrollTo(0, 0); }
    if (d.routeStart) { store.set("route", { id: d.routeStart, at: Date.now() }); toast(t("rtStarted"), true); return render(); }
    if (b.hasAttribute("data-route-stop")) { store.del("route"); return render(); }
    if (b.hasAttribute("data-route-back")) { ui.routeId = null; render(); }
  }
};
