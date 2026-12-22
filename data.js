/* =====================================================================
   НАСТРОЙКИ И ДАННЫЕ САЙТА SAT AUTO (ДЕМО)

   Каталог машин берётся из Google Таблицы (лист «Машины»). Как подключить:
   1. Собрать таблицу: python3 sat-auto-tools/make_table.py → таблица .xlsx
   (у Sat Auto своя таблица — общую с Roman/Batyr/Auto Scaut не подключать)
   2. Google Таблицы → Файл → Импорт → загрузить этот файл.
   3. Файл → Поделиться → Опубликовать в интернете → лист «Машины» → CSV →
      Опубликовать. Скопировать ссылку и вставить ниже в sheets.cars.
   Правка в таблице появляется на сайте примерно через 5 минут.

   Пока ссылки нет (или таблица не открылась) — сайт показывает машины из
   FALLBACK ниже. Это УСЛОВНЫЕ машины и цены для демо.
   ===================================================================== */
window.RA_CONFIG = {
  sheets: {
    cars: ''  // ← сюда ссылку CSV своей таблицы Sat Auto (пока пусто = условные машины из списка ниже)
  },

  // WhatsApp цифрами, без +. Сейчас стоит номер разработчика — чтобы на показе заявки
  // реально приходили. Для салона заменить на их номер (в 2ГИС у них WhatsApp 77000207555).
  // Пусто = WhatsApp откроется с готовым текстом и спросит, кому отправить.
  whatsapp: '77474842590',

  // Страница «Добавить машину» (add.html) для сотрудников салона: фото с телефона → Google Диск,
  // строка → лист «Машины». Сюда — ссылка …/exec скрипта sat-auto-tools/add-car.gs
  // (как подключить — в начале того файла). Пусто = страница в демо-режиме, ничего не сохраняет.
  addUrl: '', // ← сюда ссылку …/exec скрипта своей таблицы (пока пусто = админка в демо-режиме)

  // Телефон салона для кнопки «Позвонить» (из их карточки 2ГИС). Пусто = кнопки нет.
  phone: '+7 700 020 75 55',

  // Кредит в калькуляторе и «≈ … ₸/мес» в карточках.
  // ВНИМАНИЕ: ставка условная, для демо. Настоящую дают банки-партнёры салона.
  credit: { rate: 24, months: [12, 24, 36, 48, 60, 72, 84], defaultMonths: 60 },

  // 2ГИС: карточка салона и точка на карте (настоящие, из 2ГИС).
  gis: 'https://2gis.kz/astana/firm/70000001080403596',
  map: { lat: 51.103252, lon: 71.428109 }
};

/* Запасной каталог — копия data/cars.csv. Машины и цены УСЛОВНЫЕ. */
window.RA_FALLBACK = {
  cars: `
марка,модель,год,пробег_км,цена,кузов,двигатель,коробка,привод,цвет,фото,статус,показывать,старая_цена
Changan,X5 Plus,2025,0,8990000,кроссовер,1.5 бензин,робот,передний,белый,img/cars/x5-white.webp,в наличии,да,
Chery,Tiggo 7 Pro,2025,0,11490000,кроссовер,1.6 бензин,робот,полный,белый,img/cars/tiggo7-white.webp,в наличии,да,
Haval,Jolion,2025,0,9290000,кроссовер,1.5 бензин,робот,передний,голубой,img/cars/jolion-blue.webp img/cars/jolion-blue-2.webp,в наличии,да,
Jetour,Dashing,2025,0,12490000,кроссовер,1.6 бензин,робот,передний,красный,img/cars/dashing-red.webp,в наличии,да,
Changan,Deepal S07,2025,0,15990000,кроссовер,электро,автомат,задний,белый,img/cars/s07-white.webp,в наличии,да,
Geely,Monjaro,2024,12000,16900000,кроссовер,2.0 бензин,автомат,полный,серый,img/cars/monjaro-gray.webp,в наличии,да,17500000
Zeekr,001,2024,9000,19900000,хэтчбек,электро,автомат,полный,серый,img/cars/z001-violet.webp img/cars/z001-blue-2.webp,в наличии,да,
Toyota,Camry,2021,64000,14300000,седан,2.5 бензин,автомат,передний,белый,img/cars/camry-white.webp,в наличии,да,14900000
Hyundai,Tucson,2022,41000,13400000,кроссовер,2.0 бензин,автомат,полный,серый,img/cars/tucson-gray.webp,в наличии,да,
Kia,Sportage,2022,52000,12800000,кроссовер,2.0 бензин,автомат,передний,чёрный,img/cars/sportage-black.webp,в наличии,да,
Kia,Rio,2020,87000,6400000,хэтчбек,1.6 бензин,автомат,передний,синий,img/cars/rio-blue.webp,в наличии,да,6900000
Chevrolet,Cobalt,2023,30000,5900000,седан,1.5 бензин,автомат,передний,серый,img/cars/cobalt-gray.webp,в наличии,да,
Volkswagen,Polo,2021,58000,6900000,хэтчбек,1.6 бензин,автомат,передний,белый,img/cars/polo-white.webp,в наличии,да,
Toyota,Land Cruiser Prado,2019,96000,22500000,кроссовер,2.7 бензин,автомат,полный,белый,img/cars/prado-white.webp,в наличии,да,
Hyundai,Staria,2023,35000,19500000,минивэн,2.2 дизель,автомат,полный,серый,img/cars/staria-gray.webp,бронь,да,
Tesla,Model 3,2021,48000,13900000,седан,электро,автомат,задний,красный,img/cars/model3-red.webp,продано,да,
`
};

/* Фото для примера из Wikimedia Commons (обрезаны, чужие номера размыты). Автора и лицензию надо показывать - они в окне машины.
   Когда салон даст свои снимки, заменить и фото, и строки здесь. Формат - файл: [автор, лицензия, страница фото, текст лицензии] */
window.RA_CREDITS = {
  "x5-white": ["JustAnotherCarDesigner", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Oshan_X5_Plus_003.jpg", "https://creativecommons.org/licenses/by-sa/4.0"],
  "tiggo7-white": ["Quzhouliulian", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Chery_Tiggo_7_II_012.jpg", "https://creativecommons.org/licenses/by-sa/4.0"],
  "jolion-blue": ["Ilya Plekhanov", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Haval_Jolion_in_Tomsk_03.jpg", "https://creativecommons.org/licenses/by-sa/4.0"],
  "jolion-blue-2": ["Ilya Plekhanov", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Haval_Jolion_in_Tomsk_02.jpg", "https://creativecommons.org/licenses/by-sa/4.0"],
  "dashing-red": ["RL GNZLZ from Chile", "CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:Jetour_Dashing_1.5T_Limited_2024_(54587140781).jpg", "https://creativecommons.org/licenses/by-sa/2.0"],
  "s07-white": ["Sulthan Naufal", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:Changan_Deepal_S07_at_GJAW_2025_in_Indonesia.jpg", "https://creativecommons.org/licenses/by/4.0"],
  "monjaro-gray": ["Alexander Migl", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Geely_Monjaro_EM-i_Auto_Zuerich_2026_IMG_9050.jpg", "https://creativecommons.org/licenses/by-sa/4.0"],
  "z001-violet": ["JustAnotherCarDesigner", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Zeekr_001_001.jpg", "https://creativecommons.org/licenses/by-sa/4.0"],
  "z001-blue-2": ["JustAnotherCarDesigner", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Zeekr_001_002.jpg", "https://creativecommons.org/licenses/by-sa/4.0"],
  "camry-white": ["Ethan Llamas", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Toyota_Camry_(XV70)_2.5_V_HEV_2022_(1).jpg", "https://creativecommons.org/licenses/by-sa/4.0"],
  "tucson-gray": ["OWS Photography", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:Hyundai_Tucson_(NX4)_Washington_DC_Metro_Area,_USA.jpg", "https://creativecommons.org/licenses/by/4.0"],
  "sportage-black": ["Damian B Oh", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Kia_Sportage_NQ5_black_(1).jpg", "https://creativecommons.org/licenses/by-sa/4.0"],
  "rio-blue": ["Jakub CA", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Kia_Rio_(YB,SC;_2020)_01.jpg", "https://creativecommons.org/licenses/by-sa/4.0"],
  "cobalt-gray": ["Milhouse35", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Chevrolet_Cobalt_2013_in_Russia.JPG", "https://creativecommons.org/licenses/by-sa/3.0"],
  "polo-white": ["Alexander Migl", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Volkswagen_Polo_VI_(2021)_IMG_5320.jpg", "https://creativecommons.org/licenses/by-sa/4.0"],
  "prado-white": ["Ethan Llamas", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Toyota_Land_Cruiser_Prado_J150_FL2_VX_Modellista_White_Pearl_Crystal_Shine_01.jpg", "https://creativecommons.org/licenses/by-sa/4.0"],
  "staria-gray": ["Alexander Migl", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Hyundai_Staria_Auto_Zuerich_2021_IMG_0079.jpg", "https://creativecommons.org/licenses/by-sa/4.0"],
  "model3-red": ["ROCostiTheBunnyCZ", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:2021_Tesla_Model_3_(Front_Angle_view).jpg", "https://creativecommons.org/licenses/by-sa/4.0"]
};
