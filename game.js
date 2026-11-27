/* ============================================================================
   SAND CITY: ПЕСОЧНЫЙ ЧЕЛОВЕК (2D Top-Down Crime Game в духе GTA 1–2)
   Чистый HTML5 Canvas + JS, без внешних зависимостей.
   ============================================================================ */

(() => {
  'use strict';

  // ==========================================================================
  // 1. КОНФИГУРАЦИЯ И JSON-СЦЕНАРИЙ МИССИЙ
  // ==========================================================================
  const CONFIG = {
    CANVAS_W: 480,
    CANVAS_H: 270,
    TILE_SIZE: 16,
    MAP_W: 120, // 1920 px
    MAP_H: 90,  // 1440 px
    FIXED_DT: 1 / 60,
    SAVE_KEY: 'sand_city_save_v1',
    WORKER_COST: 200,
    MAX_WORKERS: 10,
    BALACLAVA_COST: 80,
    BAT_COST: 120,
    FOOD_COST: 35,
    TICKET_COST: 300,
    POCKET_LIMIT_KG: 0.5, // За ходку/день вручную можно натаскать до 0.5 кг
    DAYS_OF_WEEK: ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС']
  };

  // Редактируемый JSON-объект сюжетных миссий и диалогов
  const MISSIONS_DATA = [
    {
      id: 'm0_sand_start',
      title: '1. Пыль в глаза',
      caller: 'МЫСЛИ ПЕСОЧНОГО',
      reward: 80,
      targetZone: 'quarry',
      altTargetZone: 'factory',
      briefing:
        'Аким Сергеевка осталась позади. В аэропорту Sand City мутные посредники обещали деловой разговор, затащили в тачку, отжали тонну песка и выкинули в трущобах SandGrave.\n\n' +
        'Ты чудом угнал колымагу, сбыл её барыгам и снял халупу на окраине нищего района SandFlats. Пора начинать с нуля: набери песок в карьере (50–100 г за раз) и сдай на Стекольный завод.',
      objective: 'Набери песок в Карьере SandFlats [E] и сдай на Стекольный завод (северо-запад).'
    },
    {
      id: 'm1_gear_robbery',
      title: '2. Джентльменский набор',
      caller: 'БАРЫГА СЭМ',
      reward: 150,
      targetZone: 'dealer',
      altTargetZone: 'shop_flats',
      briefing:
        'На одном песке аренду в 500–700 SM в неделю не потянешь — в карманах больше 0.5 кг не унесёшь.\n\n' +
        'Загляни к Барыге в SandFlats: купи балаклаву (80 SM) и бейсбольную биту (120 SM), а затем обнеси местный ларёк «SandFlats 24/7». Там нет ни камер, ни стволов.',
      objective: 'Купи Балаклаву и Биту у Барыги, затем ограбь магазин в SandFlats [E].'
    },
    {
      id: 'm2_sandcastle',
      title: '3. Банда «Sandcastle»',
      caller: 'ПЕЙДЖЕР // СВЯЗНОЙ',
      reward: 250,
      targetZone: 'warehouse',
      altTargetZone: 'factory',
      briefing:
        'О тебе заговорили на районе — твоя новая банда теперь зовётся «Sandcastle»! Пора масштабировать бизнес.\n\n' +
        'Открой Пейджер [P], найми минимум 2 рабочих (по 200 SM каждый — они крадут по 1.5–2 кг в день), поспи дома до нового дня, забери их добычу со Склада и сдай на Стекольный завод.',
      objective: 'Найми 2+ рабочих в Пейджере, собери песок со Склада у дома и сдай 1.5+ кг на завод.'
    },
    {
      id: 'm3_center_heist',
      title: '4. Большой куш в Центре',
      caller: 'СОВЕТНИК БАНДЫ',
      reward: 350,
      targetZone: 'shop_center_1',
      altTargetZone: 'home',
      briefing:
        'В SandFlats остались одни копейки. Пора идти в Центр Sand City — там в кассах лежит по 200–400 SM.\n\n' +
        'Но будь готов: в Центре стоят тревожные кнопки, а некоторые кассиры держат под прилавком обрез! И не забудь вовремя оплатить аренду дома.',
      objective: 'Ограбь магазин в Центре Sand City и оплати аренду дома (у двери дома).'
    },
    {
      id: 'm4_sandgrave_raid',
      title: '5. Крыша SandGrave',
      caller: 'ИНФОРМАТОР',
      reward: 400,
      targetZone: 'shop_grave_green',
      altTargetZone: 'shop_grave_purple',
      briefing:
        'Самые жирные кассы города (600–1000 SM) прячутся в криминальном районе SandGrave.\n\n' +
        'Но каждый ларёк там крышуют банды: Зелёные, Фиолетовые или Красные. Кассир сразу жмёт тревогу — будь готов махать битой или уносить ноги!',
      objective: 'Ограбь любой магазин в районе SandGrave и переживи налёт крыши.'
    },
    {
      id: 'm5_green_betrayal',
      title: '6. Зелёный беспредел',
      caller: 'ТРЕВОГА // СКЛАД',
      reward: 0,
      targetZone: 'warehouse',
      briefing:
        'ЧЁРТ! Один из твоих подчинённых по тупости ограбил магазин в SandGrave, который крышует самая крупная банда города — ЗЕЛЁНЫЕ!\n\n' +
        'Боевики Зелёных перехватили твоих людей прямо у Склада песка и ставят тебя на жёсткую дань! Половина банды Sandcastle бунтует и винит во всём тебя. Беги к Складу!',
      objective: 'Доберись до Склада песка у дома и разберись с засадой Зелёных!'
    },
    {
      id: 'm6_airport_escape',
      title: '7. Билет в Аким Сергеевку',
      caller: 'СТАРЫЙ ДРУГ (АКИМ СЕРГЕЕВКА)',
      reward: 0,
      targetZone: 'airport',
      briefing:
        'СООБЩЕНИЕ НА ПЕЙДЖЕР:\n«Песочный, срочно! Тебя полностью сняли с розыска в Аким Сергеевке! Дело закрыто, можешь спокойно возвращаться домой!»\n\n' +
        'К чёрту этот песок, дань и разборки! Хватай 300 SM на билет, прорывайся мимо Фиолетовых к Аэропорту Sand City (юго-восток) и улетай на родину!',
      objective: 'Прорвись в Аэропорт Sand City (юго-восток) и купи билет домой за 300 SM [E].'
    }
  ];

  // ==========================================================================
  // 2. ЗВУКОВОЙ СИНТЕЗАТОР (WEB AUDIO API БЕЗ ВНЕШНИХ ФАЙЛОВ)
  // ==========================================================================
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    play(type) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      switch (type) {
        case 'hit':
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(160, now);
          osc.frequency.exponentialRampToValueAtTime(45, now + 0.12);
          gain.gain.setValueAtTime(0.22, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
          osc.start(now);
          osc.stop(now + 0.12);
          break;
        case 'cash':
          osc.type = 'square';
          osc.frequency.setValueAtTime(587, now);
          osc.frequency.setValueAtTime(880, now + 0.07);
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
          osc.start(now);
          osc.stop(now + 0.22);
          break;
        case 'sand':
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(240, now);
          osc.frequency.linearRampToValueAtTime(360, now + 0.09);
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
          osc.start(now);
          osc.stop(now + 0.1);
          break;
        case 'alarm':
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(720, now);
          osc.frequency.linearRampToValueAtTime(460, now + 0.18);
          osc.frequency.linearRampToValueAtTime(720, now + 0.36);
          gain.gain.setValueAtTime(0.18, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.38);
          osc.start(now);
          osc.stop(now + 0.38);
          break;
        case 'pager':
          osc.type = 'square';
          osc.frequency.setValueAtTime(1046, now);
          osc.frequency.setValueAtTime(1318, now + 0.08);
          osc.frequency.setValueAtTime(1046, now + 0.16);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.24);
          osc.start(now);
          osc.stop(now + 0.24);
          break;
        case 'shoot':
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(320, now);
          osc.frequency.exponentialRampToValueAtTime(55, now + 0.16);
          gain.gain.setValueAtTime(0.25, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
          osc.start(now);
          osc.stop(now + 0.16);
          break;
      }
    }
  }

  const sfx = new SoundFX();

  // ==========================================================================
  // 3. ПРОЦЕДУРНЫЙ ГЕНЕРАТОР ПИКСЕЛЬ-АРТ ТАЙЛОВ И СПРАЙТОВ
  // ==========================================================================
  const TILES = {
    DIRT: 0,
    ASPHALT: 1,
    ROAD_H: 2,
    ROAD_V: 3,
    SIDEWALK: 4,
    SAND_PILE: 5,
    WALL_SLUM: 6,
    WALL_CITY: 7,
    WALL_GRAVE: 8,
    WALL_FACTORY: 9,
    WALL_AIRPORT: 10,
    RUNWAY: 11,
    GRASS_DEAD: 12
  };

  const SOLID_TILES = new Set([
    TILES.WALL_SLUM,
    TILES.WALL_CITY,
    TILES.WALL_GRAVE,
    TILES.WALL_FACTORY,
    TILES.WALL_AIRPORT
  ]);

  class PixelArtBank {
    constructor() {
      this.tiles = {};
      this.sprites = {};
      this.buildTiles();
      this.buildSprites();
    }

    makeCanvas(w, h) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      return { c, ctx };
    }

    buildTiles() {
      const S = CONFIG.TILE_SIZE;

      // 0: Грязь / земля SandFlats
      this.tiles[TILES.DIRT] = this.paintTile(S, (ctx) => {
        ctx.fillStyle = '#3b332b';
        ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = '#2e2720';
        ctx.fillRect(2, 3, 2, 2);
        ctx.fillRect(10, 11, 3, 2);
        ctx.fillStyle = '#4a4036';
        ctx.fillRect(11, 3, 2, 1);
      });

      // 1: Тёмный асфальт
      this.tiles[TILES.ASPHALT] = this.paintTile(S, (ctx) => {
        ctx.fillStyle = '#222228';
        ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = '#1b1b20';
        ctx.fillRect(3, 5, 2, 1);
        ctx.fillRect(12, 12, 2, 2);
        ctx.fillStyle = '#2c2c34';
        ctx.fillRect(8, 2, 1, 1);
      });

      // 2: Дорога горизонтальная
      this.tiles[TILES.ROAD_H] = this.paintTile(S, (ctx) => {
        ctx.fillStyle = '#202026';
        ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = '#d4a72c';
        ctx.fillRect(2, 7, 5, 2);
        ctx.fillRect(10, 7, 4, 2);
      });

      // 3: Дорога вертикальная
      this.tiles[TILES.ROAD_V] = this.paintTile(S, (ctx) => {
        ctx.fillStyle = '#202026';
        ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = '#d4a72c';
        ctx.fillRect(7, 2, 2, 5);
        ctx.fillRect(7, 10, 2, 4);
      });

      // 4: Тротуар
      this.tiles[TILES.SIDEWALK] = this.paintTile(S, (ctx) => {
        ctx.fillStyle = '#4c4a52';
        ctx.fillRect(0, 0, S, S);
        ctx.strokeStyle = '#38363d';
        ctx.strokeRect(0.5, 0.5, S - 1, S - 1);
      });

      // 5: Золотистый песок (Карьер)
      this.tiles[TILES.SAND_PILE] = this.paintTile(S, (ctx) => {
        ctx.fillStyle = '#c99e42';
        ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = '#e0b758';
        ctx.fillRect(2, 2, 5, 3);
        ctx.fillRect(9, 9, 4, 3);
        ctx.fillStyle = '#9e7829';
        ctx.fillRect(4, 11, 3, 2);
      });

      // 6: Крыши трущоб SandFlats
      this.tiles[TILES.WALL_SLUM] = this.paintRoof(S, '#4a3c35', '#332823', '#635147');
      // 7: Крыши Центра с неоновым оттенком
      this.tiles[TILES.WALL_CITY] = this.paintRoof(S, '#2e3546', '#1e2330', '#485470');
      // 8: Крыши криминального SandGrave
      this.tiles[TILES.WALL_GRAVE] = this.paintRoof(S, '#3a2633', '#24161f', '#57364b');
      // 9: Крыши Стекольного завода
      this.tiles[TILES.WALL_FACTORY] = this.paintRoof(S, '#394240', '#232928', '#546360');
      // 10: Терминал Аэропорта
      this.tiles[TILES.WALL_AIRPORT] = this.paintRoof(S, '#34495e', '#1f2d3b', '#5dade2');

      // 11: Взлётная полоса
      this.tiles[TILES.RUNWAY] = this.paintTile(S, (ctx) => {
        ctx.fillStyle = '#181a1f';
        ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = '#dce4ec';
        ctx.fillRect(1, 7, 6, 2);
        ctx.fillStyle = '#00e5ff';
        ctx.fillRect(0, 0, 2, 2);
      });

      // 12: Выжженная трава/пустырь
      this.tiles[TILES.GRASS_DEAD] = this.paintTile(S, (ctx) => {
        ctx.fillStyle = '#2d3325';
        ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = '#3b4230';
        ctx.fillRect(3, 4, 2, 2);
        ctx.fillRect(11, 10, 2, 2);
      });
    }

    paintTile(S, drawFn) {
      const { c, ctx } = this.makeCanvas(S, S);
      drawFn(ctx);
      return c;
    }

    paintRoof(S, base, dark, light) {
      return this.paintTile(S, (ctx) => {
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = dark;
        ctx.fillRect(0, S - 3, S, 3);
        ctx.fillRect(S - 2, 0, 2, S);
        ctx.fillStyle = light;
        ctx.fillRect(0, 0, S, 2);
        ctx.fillRect(3, 4, 4, 4);
      });
    }

    buildSprites() {
      // Генерация персонажей 14x14 (вид сверху в стиле GTA 1-2)
      this.sprites.player_normal = this.makeCharSprite('#d9a760', '#f1c27d', '#3a2e25', false);
      this.sprites.player_mask = this.makeCharSprite('#d9a760', '#18181c', '#18181c', true);
      this.sprites.cashier = this.makeCharSprite('#3498db', '#f1c27d', '#5d4037', false);
      this.sprites.worker = this.makeCharSprite('#e67e22', '#f1c27d', '#2c3e50', false);
      this.sprites.gang_green = this.makeCharSprite('#27ae60', '#2ecc71', '#145a32', true);
      this.sprites.gang_purple = this.makeCharSprite('#8e44ad', '#9b59b6', '#4a235a', true);
      this.sprites.gang_red = this.makeCharSprite('#c0392b', '#e74c3c', '#641e16', true);
      this.sprites.civ = this.makeCharSprite('#7f8c8d', '#e0ac69', '#2c3e50', false);

      // Машины декоративные на обочинах (24x14)
      this.sprites.car_rust = this.makeCarSprite('#8c4a27', '#592e16');
      this.sprites.car_neon = this.makeCarSprite('#2980b9', '#1a5276');
      this.sprites.car_gang = this.makeCarSprite('#27ae60', '#196f3d');
    }

    makeCharSprite(coatColor, headColor, hairOrMask, isMasked) {
      const { c, ctx } = this.makeCanvas(14, 14);
      // Тень
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(2, 3, 10, 10);
      // Плечи / куртка
      ctx.fillStyle = coatColor;
      ctx.fillRect(2, 4, 10, 6);
      // Руки
      ctx.fillRect(1, 5, 2, 4);
      ctx.fillRect(11, 5, 2, 4);
      // Голова
      ctx.fillStyle = headColor;
      ctx.fillRect(4, 3, 6, 6);
      // Волосы или балаклава
      ctx.fillStyle = hairOrMask;
      if (isMasked) {
        ctx.fillRect(4, 3, 6, 6);
        // Прорези для глаз
        ctx.fillStyle = '#f5cba7';
        ctx.fillRect(5, 5, 1, 1);
        ctx.fillRect(8, 5, 1, 1);
      } else {
        ctx.fillRect(4, 3, 6, 2);
      }
      return c;
    }

    makeCarSprite(body, roof) {
      const { c, ctx } = this.makeCanvas(24, 14);
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(1, 2, 23, 12);
      ctx.fillStyle = body;
      ctx.fillRect(1, 1, 22, 11);
      ctx.fillStyle = '#85c1e9'; // Стёкла
      ctx.fillRect(5, 2, 13, 9);
      ctx.fillStyle = roof;
      ctx.fillRect(7, 2, 9, 9);
      // Фары
      ctx.fillStyle = '#f9e79f';
      ctx.fillRect(22, 2, 1, 2);
      ctx.fillRect(22, 9, 1, 2);
      return c;
    }
  }

  // ==========================================================================
  // 4. КАРТА ГОРОДА SAND CITY И ИНТЕРАКТИВНЫЕ ОБЪЕКТЫ
  // ==========================================================================
  class WorldMap {
    constructor() {
      this.w = CONFIG.MAP_W;
      this.h = CONFIG.MAP_H;
      this.grid = new Uint8Array(this.w * this.h);
      this.zones = [];
      this.cars = [];
      this.generate();
    }

    setTile(x, y, type) {
      if (x >= 0 && y >= 0 && x < this.w && y < this.h) {
        this.grid[y * this.w + x] = type;
      }
    }

    getTile(x, y) {
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return TILES.WALL_SLUM;
      return this.grid[y * this.w + x];
    }

    fillRect(x, y, w, h, type) {
      for (let yy = y; yy < y + h; yy++) {
        for (let xx = x; xx < x + w; xx++) {
          this.setTile(xx, yy, type);
        }
      }
    }

    buildBuilding(x, y, w, h, wallTile, doorSide = 'bottom') {
      this.fillRect(x, y, w, h, wallTile);
      // Тротуар вокруг
      for (let xx = x - 1; xx <= x + w; xx++) {
        if (this.getTile(xx, y - 1) === TILES.DIRT) this.setTile(xx, y - 1, TILES.SIDEWALK);
        if (this.getTile(xx, y + h) === TILES.DIRT) this.setTile(xx, y + h, TILES.SIDEWALK);
      }
      // Вход (углубление в стене)
      const midX = x + Math.floor(w / 2);
      if (doorSide === 'bottom') {
        this.setTile(midX, y + h - 1, TILES.SIDEWALK);
      } else if (doorSide === 'top') {
        this.setTile(midX, y, TILES.SIDEWALK);
      }
    }

    generate() {
      // 1. Базовый фон районов
      for (let y = 0; y < this.h; y++) {
        for (let x = 0; x < this.w; x++) {
          let t = TILES.DIRT;
          if (x < 42 && y < 40) t = TILES.ASPHALT; // Промзона завода
          else if (x >= 42 && x < 78 && y >= 22 && y < 64) t = TILES.SIDEWALK; // Центр Sand City
          else if (x >= 78 && y < 52) t = TILES.ASPHALT; // SandGrave
          else if (x >= 72 && y >= 55) t = TILES.GRASS_DEAD; // Аэропорт
          this.setTile(x, y, t);
        }
      }

      // Внешние границы карты
      this.fillRect(0, 0, this.w, 2, TILES.WALL_SLUM);
      this.fillRect(0, this.h - 2, this.w, 2, TILES.WALL_SLUM);
      this.fillRect(0, 0, 2, this.h, TILES.WALL_SLUM);
      this.fillRect(this.w - 2, 0, 2, this.h, TILES.WALL_SLUM);

      // 2. Главные магистрали города
      this.fillRect(4, 46, 112, 3, TILES.ROAD_H); // Главный проспект Запад-Восток
      this.fillRect(4, 72, 85, 3, TILES.ROAD_H);  // Южная дорога SandFlats -> Аэропорт
      this.fillRect(24, 12, 3, 64, TILES.ROAD_V); // Западная трасса Завод <-> SandFlats
      this.fillRect(58, 12, 3, 64, TILES.ROAD_V); // Центральный бульвар
      this.fillRect(92, 12, 3, 64, TILES.ROAD_V); // Восточная трасса SandGrave <-> Аэропорт

      // 3. РАЙОН: SANDFLATS (Юго-Запад: x 4..40, y 50..86)
      this.buildBuilding(7, 54, 9, 7, TILES.WALL_SLUM);   // Дом игрока
      this.buildBuilding(19, 54, 7, 6, TILES.WALL_SLUM);  // Склад банды Sandcastle
      this.buildBuilding(30, 54, 8, 7, TILES.WALL_SLUM);  // Ларёк Барыги
      this.buildBuilding(8, 77, 11, 7, TILES.WALL_SLUM);  // Магазин SandFlats 24/7
      this.buildBuilding(30, 77, 9, 7, TILES.WALL_SLUM);  // Жилой барак

      // Песчаный карьер в SandFlats
      this.fillRect(28, 63, 10, 7, TILES.SAND_PILE);

      // 4. РАЙОН: СТЕКОЛЬНЫЙ ЗАВОД (Северо-Запад: x 4..40, y 4..42)
      this.buildBuilding(8, 10, 14, 12, TILES.WALL_FACTORY); // Главный цех
      this.buildBuilding(28, 14, 10, 10, TILES.WALL_FACTORY); // Приёмка песка
      this.fillRect(10, 26, 8, 6, TILES.SAND_PILE);

      // 5. РАЙОН: ЦЕНТР SAND CITY (Центр: x 42..76, y 14..68)
      this.buildBuilding(45, 22, 10, 9, TILES.WALL_CITY);  // Супермаркет Центр-1
      this.buildBuilding(63, 22, 11, 9, TILES.WALL_CITY);  // Неон-Маркет Центр-2
      this.buildBuilding(45, 53, 10, 8, TILES.WALL_CITY);  // Офис/Бизнес-центр
      this.buildBuilding(63, 53, 11, 8, TILES.WALL_CITY);  // Казино/Клуб

      // 6. РАЙОН: SANDGRAVE (Северо-Восток: x 78..116, y 4..44)
      this.buildBuilding(80, 12, 10, 9, TILES.WALL_GRAVE);  // Магазин Зелёных
      this.buildBuilding(98, 12, 11, 9, TILES.WALL_GRAVE);  // Магазин Фиолетовых
      this.buildBuilding(80, 30, 10, 9, TILES.WALL_GRAVE);  // Магазин Красных
      this.buildBuilding(98, 30, 12, 10, TILES.WALL_GRAVE); // Притон SandGrave

      // 7. РАЙОН: АЭРОПОРТ SAND CITY (Юго-Восток: x 78..116, y 54..86)
      this.buildBuilding(82, 56, 16, 9, TILES.WALL_AIRPORT); // Терминал вылета
      this.fillRect(78, 76, 36, 5, TILES.RUNWAY);            // Взлётная полоса

      // 8. ИНТЕРАКТИВНЫЕ ТОЧКИ (Триггеры)
      const T = CONFIG.TILE_SIZE;
      this.zones = [
        {
          id: 'home',
          type: 'home',
          name: 'ДОМ ПЕСОЧНОГО',
          hint: '[E] Поспать (новый день) / Оплатить аренду',
          x: 11.5 * T,
          y: 61.5 * T,
          r: 22,
          color: '#f3c623'
        },
        {
          id: 'warehouse',
          type: 'warehouse',
          name: 'СКЛАД SANDCASTLE',
          hint: '[E] Забрать песок рабочих со склада',
          x: 22.5 * T,
          y: 60.5 * T,
          r: 22,
          color: '#00e5ff'
        },
        {
          id: 'quarry',
          type: 'quarry',
          name: 'ПЕСЧАНЫЙ КАРЬЕР',
          hint: '[E] Набрать мешок песка (50–100 г)',
          x: 33 * T,
          y: 66.5 * T,
          r: 36,
          color: '#f5b041'
        },
        {
          id: 'dealer',
          type: 'dealer',
          name: 'БАРЫГА СЭМ',
          hint: '[E] Купить снарягу (Балаклава / Бита / Еда)',
          x: 34 * T,
          y: 61.5 * T,
          r: 22,
          color: '#e67e22'
        },
        {
          id: 'factory',
          type: 'factory',
          name: 'СТЕКОЛЬНЫЙ ЗАВОД',
          hint: '[E] Сдать весь песок по курсу дня',
          x: 33 * T,
          y: 24.5 * T,
          r: 26,
          color: '#58d68d'
        },
        // Магазины для ограбления
        {
          id: 'shop_flats',
          type: 'shop',
          district: 'SandFlats',
          name: 'ЛАРЁК SANDFLATS 24/7',
          hint: '[E] Ограбить ларёк (~100 SM, без охраны)',
          x: 13.5 * T,
          y: 84.5 * T,
          r: 22,
          minLoot: 85,
          maxLoot: 135,
          alarmChance: 0,
          armedChance: 0,
          gang: null,
          color: '#ff5252'
        },
        {
          id: 'shop_center_1',
          type: 'shop',
          district: 'Центр Sand City',
          name: 'СУПЕРМАРКЕТ ЦЕНТР',
          hint: '[E] Ограбить (200–400 SM, тревога/ствол)',
          x: 50 * T,
          y: 31.5 * T,
          r: 22,
          minLoot: 210,
          maxLoot: 390,
          alarmChance: 0.65,
          armedChance: 0.5,
          gang: 'guard',
          color: '#ff5252'
        },
        {
          id: 'shop_center_2',
          type: 'shop',
          district: 'Центр Sand City',
          name: 'НЕОН-МАРКЕТ',
          hint: '[E] Ограбить (220–420 SM, тревога/ствол)',
          x: 68.5 * T,
          y: 31.5 * T,
          r: 22,
          minLoot: 220,
          maxLoot: 420,
          alarmChance: 0.7,
          armedChance: 0.6,
          gang: 'guard',
          color: '#ff5252'
        },
        {
          id: 'shop_grave_green',
          type: 'shop',
          district: 'SandGrave',
          name: 'ТОЧКА ЗЕЛЁНЫХ (SANDGRAVE)',
          hint: '[E] Ограбить (600–950 SM, крыша: Зелёные)',
          x: 85 * T,
          y: 21.5 * T,
          r: 22,
          minLoot: 600,
          maxLoot: 950,
          alarmChance: 1.0,
          armedChance: 0.7,
          gang: 'green',
          color: '#2ecc71'
        },
        {
          id: 'shop_grave_purple',
          type: 'shop',
          district: 'SandGrave',
          name: 'ТОЧКА ФИОЛЕТОВЫХ (SANDGRAVE)',
          hint: '[E] Ограбить (650–1000 SM, крыша: Фиолетовые)',
          x: 103.5 * T,
          y: 21.5 * T,
          r: 22,
          minLoot: 650,
          maxLoot: 1000,
          alarmChance: 1.0,
          armedChance: 0.7,
          gang: 'purple',
          color: '#9b59b6'
        },
        {
          id: 'shop_grave_red',
          type: 'shop',
          district: 'SandGrave',
          name: 'ТОЧКА КРАСНЫХ (SANDGRAVE)',
          hint: '[E] Ограбить (650–1000 SM, крыша: Красные)',
          x: 85 * T,
          y: 39.5 * T,
          r: 22,
          minLoot: 650,
          maxLoot: 1000,
          alarmChance: 1.0,
          armedChance: 0.75,
          gang: 'red',
          color: '#e74c3c'
        },
        {
          id: 'airport',
          type: 'airport',
          name: 'КАССА АЭРОПОРТА SAND CITY',
          hint: '[E] Купить билет в Аким Сергеевку (300 SM)',
          x: 90 * T,
          y: 65.5 * T,
          r: 26,
          color: '#5dade2'
        }
      ];

      // Декоративные машины у обочин
      this.cars = [
        { x: 15 * T, y: 71 * T, sprite: 'car_rust' },
        { x: 52 * T, y: 45 * T, sprite: 'car_neon' },
        { x: 88 * T, y: 45 * T, sprite: 'car_gang' },
        { x: 96 * T, y: 71 * T, sprite: 'car_neon' }
      ];
    }

    getDistrictName(px, py) {
      const tx = Math.floor(px / CONFIG.TILE_SIZE);
      const ty = Math.floor(py / CONFIG.TILE_SIZE);
      if (tx < 42 && ty < 44) return 'СТЕКОЛЬНЫЙ ЗАВОД';
      if (tx < 42 && ty >= 44) return 'SANDFLATS (НИЩИЙ)';
      if (tx >= 42 && tx < 78) return 'ЦЕНТР SAND CITY';
      if (tx >= 78 && ty < 52) return 'SANDGRAVE (КРИМИНАЛ)';
      return 'АЭРОПОРТ SAND CITY';
    }
  }

  // ==========================================================================
  // 5. УПРАВЛЕНИЕ (ПК + СЕНСОРНЫЙ ДЖОЙСТИК)
  // ==========================================================================
  class InputManager {
    constructor(canvas) {
      this.keys = {};
      this.moveX = 0;
      this.moveY = 0;
      this.joyX = 0;
      this.joyY = 0;
      this.touchMode = 'auto'; // 'auto' | 'on' | 'off'
      this.activeTouchId = null;

      this.onInteract = null;
      this.onAttack = null;
      this.onPager = null;
      this.onPause = null;
      this.onMission = null;

      this.bindKeyboard(canvas);
      this.bindTouch();
      this.updateTouchVisibility();
    }

    isTouchDevice() {
      if (this.touchMode === 'on') return true;
      if (this.touchMode === 'off') return false;
      return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }

    cycleTouchMode() {
      if (this.touchMode === 'auto') this.touchMode = 'on';
      else if (this.touchMode === 'on') this.touchMode = 'off';
      else this.touchMode = 'auto';
      this.updateTouchVisibility();
      const label =
        this.touchMode === 'auto' ? 'АВТО' : this.touchMode === 'on' ? 'ВКЛ' : 'ВЫКЛ';
      return label;
    }

    updateTouchVisibility() {
      const el = document.getElementById('touch-controls');
      const isPlaying = !document.getElementById('top-controls').classList.contains('hidden');
      if (this.isTouchDevice() && isPlaying) {
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    }

    bindKeyboard(canvas) {
      window.addEventListener('keydown', (e) => {
        const code = e.code;
        this.keys[code] = true;

        if (code === 'KeyE') {
          if (this.onInteract) this.onInteract();
        } else if (code === 'Space') {
          e.preventDefault();
          if (this.onAttack) this.onAttack();
        } else if (code === 'KeyP') {
          if (this.onPager) this.onPager();
        } else if (code === 'KeyM') {
          if (this.onMission) this.onMission();
        } else if (code === 'Escape') {
          if (this.onPause) this.onPause();
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keys[e.code] = false;
      });

      canvas.addEventListener('mousedown', (e) => {
        if (e.button === 0 && this.onAttack) {
          this.onAttack();
        }
      });
    }

    bindTouch() {
      const zone = document.getElementById('joystick-zone');
      const stick = document.getElementById('joystick-stick');
      const maxDist = 34;

      const handleMove = (touch) => {
        const rect = zone.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = touch.clientX - cx;
        let dy = touch.clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxDist) {
          dx = (dx / dist) * maxDist;
          dy = (dy / dist) * maxDist;
        }
        stick.style.transform = `translate(${dx}px, ${dy}px)`;
        this.joyX = dx / maxDist;
        this.joyY = dy / maxDist;
      };

      zone.addEventListener('touchstart', (e) => {
        e.preventDefault();
        sfx.init();
        const t = e.changedTouches[0];
        this.activeTouchId = t.identifier;
        handleMove(t);
      });

      zone.addEventListener('touchmove', (e) => {
        e.preventDefault();
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (t.identifier === this.activeTouchId) {
            handleMove(t);
          }
        }
      });

      const resetStick = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === this.activeTouchId) {
            this.activeTouchId = null;
            this.joyX = 0;
            this.joyY = 0;
            stick.style.transform = 'translate(0px, 0px)';
          }
        }
      };

      zone.addEventListener('touchend', resetStick);
      zone.addEventListener('touchcancel', resetStick);

      document.getElementById('btn-touch-hit').addEventListener('touchstart', (e) => {
        e.preventDefault();
        sfx.init();
        if (this.onAttack) this.onAttack();
      });

      document.getElementById('btn-touch-act').addEventListener('touchstart', (e) => {
        e.preventDefault();
        sfx.init();
        if (this.onInteract) this.onInteract();
      });

      document.getElementById('btn-touch-pager').addEventListener('touchstart', (e) => {
        e.preventDefault();
        sfx.init();
        if (this.onPager) this.onPager();
      });
    }

    updateVector() {
      let kx = 0;
      let ky = 0;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) kx -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) kx += 1;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) ky -= 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) ky += 1;

      if (kx !== 0 || ky !== 0) {
        const len = Math.hypot(kx, ky);
        this.moveX = kx / len;
        this.moveY = ky / len;
      } else {
        this.moveX = this.joyX;
        this.moveY = this.joyY;
      }
    }
  }

  // ==========================================================================
  // 6. ОСНОВНОЙ ДВИЖОК ИГРЫ (ЭКОНОМИКА, БОЁВКА, МИССИИ, СОХРАНЕНИЯ)
  // ==========================================================================
  class SandCityGame {
    constructor() {
      this.canvas = document.getElementById('gameCanvas');
      this.ctx = this.canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;

      this.art = new PixelArtBank();
      this.map = new WorldMap();
      this.input = new InputManager(this.canvas);

      this.mode = 'menu'; // 'menu' | 'playing' | 'briefing' | 'pager' | 'pause' | 'end'
      this.camera = { x: 0, y: 0 };
      this.enemies = [];
      this.bullets = [];
      this.particles = [];
      this.floatingTexts = [];
      this.toasts = [];
      this.shopCooldowns = {};

      this.state = this.createDefaultState();
      this.bindUI();
      this.checkSavedGame();

      // Запуск цикла с фиксированным шагом
      this.lastTime = performance.now();
      this.accumulator = 0;
      requestAnimationFrame((t) => this.loop(t));
    }

    createDefaultState() {
      const T = CONFIG.TILE_SIZE;
      return {
        money: 40, // После угона и продажи тачки в SandGrave и аренды халупы осталось 40 SM
        day: 1,
        sandPrice: 205, // SM за 1 кг
        rentDue: 580,   // Аренда за неделю (500-700 SM)
        rentPaidThisWeek: false,
        pocketSandKg: 0,
        dailyHandSandKg: 0,
        warehouseSandKg: 0,
        workers: 0,
        tributeDebt: 0, // Дань бандам SandGrave
        inv: {
          balaclava: false,
          bat: false
        },
        player: {
          x: 11.5 * T,
          y: 63 * T,
          hp: 100,
          maxHp: 100,
          dir: 0, // Угол взгляда
          attackTimer: 0,
          attackCooldown: 0,
          walkAnim: 0
        },
        missionIndex: 0,
        storyFlags: {
          greensSpawned: false,
          greensResolved: false,
          purplesSpawned: false
        },
        stats: {
          sandSoldTotal: 0,
          robberiesFlats: 0,
          robberiesCenter: 0,
          robberiesGrave: 0,
          warehouseCollected: 0,
          rentsPaid: 0
        }
      };
    }

    // ------------------------------------------------------------------------
    // СОХРАНЕНИЕ В LOCALSTORAGE
    // ------------------------------------------------------------------------
    saveGame(silent = true) {
      try {
        localStorage.setItem(CONFIG.SAVE_KEY, JSON.stringify(this.state));
        if (!silent) this.addToast('ПРОГРЕСС СОХРАНЁН В БРАУЗЕРЕ', '#39ff14');
        this.checkSavedGame();
      } catch (err) {
        console.warn('Не удалось сохранить в localStorage:', err);
      }
    }

    loadGame() {
      try {
        const raw = localStorage.getItem(CONFIG.SAVE_KEY);
        if (!raw) return false;
        const loaded = JSON.parse(raw);
        this.state = Object.assign(this.createDefaultState(), loaded);
        this.enemies = [];
        this.bullets = [];
        this.shopCooldowns = {};
        return true;
      } catch (err) {
        console.warn('Ошибка загрузки сохранения:', err);
        return false;
      }
    }

    checkSavedGame() {
      const hasSave = !!localStorage.getItem(CONFIG.SAVE_KEY);
      document.getElementById('btn-continue').disabled = !hasSave;
      document.getElementById('btn-end-load').disabled = !hasSave;
    }

    // ------------------------------------------------------------------------
    // ПРИВЯЗКА КНОПОК ИНТЕРФЕЙСА
    // ------------------------------------------------------------------------
    bindUI() {
      this.input.onInteract = () => {
        if (this.mode === 'briefing') {
          this.closeBriefing();
        } else if (this.mode === 'playing') {
          this.handleInteract();
        }
      };

      this.input.onAttack = () => {
        if (this.mode === 'briefing') {
          this.closeBriefing();
        } else if (this.mode === 'playing') {
          this.performAttack();
        }
      };

      this.input.onPager = () => {
        if (this.mode === 'playing') this.openPager();
        else if (this.mode === 'pager') this.closePager();
      };

      this.input.onMission = () => {
        if (this.mode === 'playing') this.showCurrentMissionBriefing();
      };

      this.input.onPause = () => {
        if (this.mode === 'playing') this.openPause();
        else if (this.mode === 'pause') this.closePause();
        else if (this.mode === 'pager') this.closePager();
      };

      // Главное меню
      document.getElementById('btn-new-game').addEventListener('click', () => {
        sfx.init();
        this.state = this.createDefaultState();
        this.enemies = [];
        this.bullets = [];
        this.shopCooldowns = {};
        this.startPlaying();
        this.showCurrentMissionBriefing();
        this.saveGame(true);
      });

      document.getElementById('btn-continue').addEventListener('click', () => {
        sfx.init();
        if (this.loadGame()) {
          this.startPlaying();
          this.addToast(`С ВОЗВРАЩЕНИЕМ, ПЕСОЧНЫЙ! ДЕНЬ ${this.state.day}`, '#f3c623');
        }
      });

      const toggleTouchHandler = (btn) => {
        const lbl = this.input.cycleTouchMode();
        btn.textContent = `ТАЧ-УПРАВЛЕНИЕ: ${lbl}`;
        document.getElementById('btn-toggle-touch-menu').textContent = `ТАЧ-УПРАВЛЕНИЕ: ${lbl}`;
        document.getElementById('btn-toggle-touch-pause').textContent = `ТАЧ-КНОПКИ: ${lbl}`;
      };

      document.getElementById('btn-toggle-touch-menu').addEventListener('click', (e) => {
        toggleTouchHandler(e.target);
      });
      document.getElementById('btn-toggle-touch-pause').addEventListener('click', (e) => {
        toggleTouchHandler(e.target);
      });

      // Верхняя панель
      document.getElementById('btn-top-mission').addEventListener('click', () => {
        if (this.mode === 'playing') this.showCurrentMissionBriefing();
      });
      document.getElementById('btn-top-pager').addEventListener('click', () => {
        if (this.mode === 'playing') this.openPager();
      });
      document.getElementById('btn-top-sound').addEventListener('click', (e) => {
        sfx.muted = !sfx.muted;
        e.target.textContent = sfx.muted ? 'ЗВУК: ВЫКЛ' : 'ЗВУК: ВКЛ';
      });
      document.getElementById('btn-top-pause').addEventListener('click', () => {
        if (this.mode === 'playing') this.openPause();
      });

      // Брифинг
      document.getElementById('btn-briefing-ok').addEventListener('click', () => {
        this.closeBriefing();
      });

      // Пейджер
      document.getElementById('btn-pager-close').addEventListener('click', () => {
        this.closePager();
      });
      document.getElementById('btn-hire-worker').addEventListener('click', () => {
        this.hireWorker();
      });
      document.getElementById('btn-pay-tribute').addEventListener('click', () => {
        this.payGangTribute();
      });

      // Пауза
      document.getElementById('btn-resume').addEventListener('click', () => this.closePause());
      document.getElementById('btn-save-now').addEventListener('click', () => this.saveGame(false));
      document.getElementById('btn-exit-menu').addEventListener('click', () => {
        this.saveGame(true);
        this.showScreen('screen-menu');
        document.getElementById('top-controls').classList.add('hidden');
        this.input.updateTouchVisibility();
        this.mode = 'menu';
      });

      // Финал / Конец игры
      document.getElementById('btn-end-load').addEventListener('click', () => {
        if (this.loadGame()) {
          this.startPlaying();
          this.addToast('ЗАГРУЖЕНО ПОСЛЕДНЕЕ СОХРАНЕНИЕ', '#f3c623');
        }
      });
      document.getElementById('btn-end-restart').addEventListener('click', () => {
        this.state = this.createDefaultState();
        this.enemies = [];
        this.bullets = [];
        this.startPlaying();
        this.showCurrentMissionBriefing();
      });
    }

    showScreen(id) {
      ['screen-menu', 'screen-briefing', 'screen-pager', 'screen-pause', 'screen-end'].forEach(
        (s) => {
          document.getElementById(s).classList.toggle('hidden', s !== id);
        }
      );
    }

    startPlaying() {
      this.showScreen(null);
      document.getElementById('top-controls').classList.remove('hidden');
      this.mode = 'playing';
      this.input.updateTouchVisibility();
      this.checkMissionTriggersOnEnter();
    }

    // ------------------------------------------------------------------------
    // СИСТЕМА МИССИЙ И СЮЖЕТА
    // ------------------------------------------------------------------------
    getCurrentMission() {
      return MISSIONS_DATA[this.state.missionIndex] || null;
    }

    showCurrentMissionBriefing() {
      const m = this.getCurrentMission();
      if (!m) {
        this.addToast('ВСЕ СЮЖЕТНЫЕ МИССИИ ПРОЙДЕНЫ!', '#39ff14');
        return;
      }
      sfx.play('pager');
      document.getElementById('briefing-title').textContent = m.title;
      document.getElementById('briefing-tag').textContent = `ВХОДЯЩИЙ ВЫЗОВ // ${m.caller}`;
      document.getElementById('briefing-reward').textContent =
        m.reward > 0 ? `НАГРАДА: +${m.reward} SM` : 'СЮЖЕТНОЕ ЗАДАНИЕ';
      document.getElementById('briefing-text').textContent = m.briefing;
      document.getElementById('briefing-objective').textContent = `ЦЕЛЬ: ${m.objective}`;
      this.showScreen('screen-briefing');
      this.mode = 'briefing';
    }

    closeBriefing() {
      this.showScreen(null);
      this.mode = 'playing';
      this.checkMissionTriggersOnEnter();
    }

    checkMissionTriggersOnEnter() {
      const m = this.getCurrentMission();
      if (!m) return;
      const T = CONFIG.TILE_SIZE;

      // Миссия 6: Засада Зелёных у склада
      if (m.id === 'm5_green_betrayal' && !this.state.storyFlags.greensSpawned) {
        this.state.storyFlags.greensSpawned = true;
        this.spawnGangWave('green', 3, 22.5 * T, 62 * T, 'ЗЕЛЁНЫЙ БОЕВИК');
        this.addToast('ЗЕЛЁНЫЕ ЖДУТ ТЕБЯ У СКЛАДА ПЕСКА!', '#2ecc71');
      }

      // Миссия 7: Засада Фиолетовых по дороге в Аэропорт
      if (m.id === 'm6_airport_escape' && !this.state.storyFlags.purplesSpawned) {
        this.state.storyFlags.purplesSpawned = true;
        this.spawnGangWave('purple', 4, 83 * T, 68 * T, 'ФИОЛЕТОВЫЙ');
        this.addToast('ФИОЛЕТОВЫЕ ПЕРЕКРЫЛИ ПОДХОД К АЭРОПОРТУ!', '#9b59b6');
      }
    }

    checkMissionProgress() {
      const m = this.getCurrentMission();
      if (!m) return;
      const s = this.state;
      let completed = false;

      switch (m.id) {
        case 'm0_sand_start':
          completed = s.stats.sandSoldTotal >= 0.05;
          break;
        case 'm1_gear_robbery':
          completed = s.inv.balaclava && s.inv.bat && s.stats.robberiesFlats >= 1;
          break;
        case 'm2_sandcastle':
          completed =
            s.workers >= 2 && s.stats.warehouseCollected >= 1 && s.stats.sandSoldTotal >= 1.5;
          break;
        case 'm3_center_heist':
          completed = s.stats.robberiesCenter >= 1 && s.stats.rentsPaid >= 1;
          break;
        case 'm4_sandgrave_raid':
          completed = s.stats.robberiesGrave >= 1;
          break;
        case 'm5_green_betrayal':
          completed = s.storyFlags.greensResolved;
          break;
        case 'm6_airport_escape':
          // Завершается при покупке билета в аэропорту
          break;
      }

      if (completed) {
        s.money += m.reward;
        sfx.play('cash');
        this.addToast(
          `МИССИЯ «${m.title}» ВЫПОЛНЕНА! ${m.reward > 0 ? '+' + m.reward + ' SM' : ''}`,
          '#39ff14'
        );
        s.missionIndex++;
        this.saveGame(true);
        if (this.getCurrentMission()) {
          setTimeout(() => {
            if (this.mode === 'playing') this.showCurrentMissionBriefing();
          }, 900);
        }
      }
    }

    triggerVictoryEnding() {
      sfx.play('cash');
      this.mode = 'end';
      document.getElementById('top-controls').classList.add('hidden');
      this.input.updateTouchVisibility();

      document.getElementById('end-title').textContent = 'ФИНАЛ: ДОМОЙ В АКИМ СЕРГЕЕВКУ!';
      document.getElementById('end-title').style.color = '#39ff14';
      document.getElementById('end-text').textContent =
        'Песочный прорвался через засаду Фиолетовых, купил билет в кассе аэропорта Sand City и сел на первый рейс домой.\n\n' +
        'Вернувшись в родную Аким Сергеевку, он окончательно завязал с криминалом. Песочный Человек остался в прошлом — теперь он снова обычный Иван. Больше никакого воровства песка, грабежей и бандитских разборок: Иван устроился на нормальную работу и спокойно, честно прожил остаток жизни.';

      document.getElementById('end-stats').innerHTML =
        `<b>Итоги пути Песочного (Ивана):</b><br>` +
        `• Прожито дней в Sand City: ${this.state.day}<br>` +
        `• Накоплено на руках: ${Math.floor(this.state.money)} SM<br>` +
        `• Всего продано песка: ${this.state.stats.sandSoldTotal.toFixed(2)} кг<br>` +
        `• Бойцов в банде Sandcastle было: ${this.state.workers} чел.`;

      this.showScreen('screen-end');
    }

    triggerEvictionGameOver() {
      sfx.play('alarm');
      this.mode = 'end';
      document.getElementById('top-controls').classList.add('hidden');
      this.input.updateTouchVisibility();

      document.getElementById('end-title').textContent = 'ВЫСЕЛЕН НА УЛИЦУ!';
      document.getElementById('end-title').style.color = '#ff4d4d';
      document.getElementById('end-text').textContent =
        `Наступило воскресенье, а у тебя не хватило ${this.state.rentDue} SM на оплату аренды халупы в SandFlats.\n\n` +
        'Хозяин выбросил твои вещи на помойку, а без крыши над головой в Sand City не выжить.';

      document.getElementById('end-stats').innerHTML =
        `• Баланс: ${Math.floor(this.state.money)} SM (нужно было ${this.state.rentDue} SM)<br>` +
        `• Прожито дней: ${this.state.day}`;

      this.showScreen('screen-end');
    }

    // ------------------------------------------------------------------------
    // ПЕЙДЖЕР (НАЁМ РАБОЧИХ БАНДЫ SANDCASTLE И ВЫПЛАТА ДАНИ)
    // ------------------------------------------------------------------------
    openPager() {
      sfx.play('pager');
      this.mode = 'pager';
      this.updatePagerUI();
      this.showScreen('screen-pager');
    }

    closePager() {
      this.showScreen(null);
      this.mode = 'playing';
    }

    updatePagerUI() {
      const s = this.state;
      document.getElementById('pager-sm').textContent = `${Math.floor(s.money)} SM`;
      document.getElementById('pager-workers').textContent = `${s.workers} / ${CONFIG.MAX_WORKERS}`;
      const minRate = (s.workers * 1.5).toFixed(1);
      const maxRate = (s.workers * 2.0).toFixed(1);
      document.getElementById('pager-rate').textContent =
        s.workers > 0 ? `${minRate}–${maxRate} кг/день` : '0 кг/день';
      document.getElementById('pager-warehouse').textContent = `${s.warehouseSandKg.toFixed(2)} кг`;

      const hireBtn = document.getElementById('btn-hire-worker');
      hireBtn.disabled = s.workers >= CONFIG.MAX_WORKERS || s.money < CONFIG.WORKER_COST;
      hireBtn.textContent =
        s.workers >= CONFIG.MAX_WORKERS
          ? 'БАНДА ПОЛНА (10/10)'
          : `НАНЯТЬ БОЙЦА (${CONFIG.WORKER_COST} SM)`;

      const tributeBtn = document.getElementById('btn-pay-tribute');
      if (s.tributeDebt > 0) {
        tributeBtn.classList.remove('hidden');
        tributeBtn.textContent = `ВЫПЛАТИТЬ ДАНЬ БАНДАМ (${s.tributeDebt} SM)`;
        tributeBtn.disabled = s.money < s.tributeDebt;
      } else {
        tributeBtn.classList.add('hidden');
      }
    }

    hireWorker() {
      const s = this.state;
      const alertEl = document.getElementById('pager-alert');
      if (s.workers >= CONFIG.MAX_WORKERS) {
        alertEl.textContent = 'Максимум 10 бойцов в банде Sandcastle!';
        return;
      }
      if (s.money < CONFIG.WORKER_COST) {
        alertEl.textContent = 'Недостаточно SM! Нужно 200 SM.';
        return;
      }
      s.money -= CONFIG.WORKER_COST;
      s.workers += 1;
      sfx.play('cash');
      alertEl.style.color = '#39ff14';
      alertEl.textContent = `Боец #${s.workers} вступил в банду Sandcastle!`;
      this.updatePagerUI();
      this.saveGame(true);
      this.checkMissionProgress();
    }

    payGangTribute() {
      const s = this.state;
      if (s.tributeDebt > 0 && s.money >= s.tributeDebt) {
        s.money -= s.tributeDebt;
        s.tributeDebt = 0;
        sfx.play('cash');
        document.getElementById('pager-alert').style.color = '#39ff14';
        document.getElementById('pager-alert').textContent = 'Дань выплачена! Банды отстали.';
        this.updatePagerUI();
        this.saveGame(true);
      }
    }

    // ------------------------------------------------------------------------
    // ВЗАИМОДЕЙСТВИЯ НА КАРТЕ (КАРЬЕР, ЗАВОД, ДОМ, БАРЫГА, МАГАЗИНЫ, АЭРОПОРТ)
    // ------------------------------------------------------------------------
    getNearestZone() {
      const p = this.state.player;
      let best = null;
      let bestDist = Infinity;
      for (const z of this.map.zones) {
        const d = Math.hypot(p.x - z.x, p.y - z.y);
        if (d <= z.r && d < bestDist) {
          best = z;
          bestDist = d;
        }
      }
      return best;
    }

    handleInteract() {
      const zone = this.getNearestZone();
      if (!zone) return;
      const s = this.state;

      switch (zone.type) {
        case 'quarry': {
          if (s.dailyHandSandKg >= CONFIG.POCKET_LIMIT_KG) {
            this.addToast('СПИНА УСТАЛА! ЗА ДЕНЬ ВРУЧНУЮ МАКСИМУМ 0.50 КГ', '#ff6b6b');
            return;
          }
          // 50–100 грамм (0.05 - 0.10 кг)
          const grams = 50 + Math.floor(Math.random() * 51);
          const kg = Math.min(grams / 1000, CONFIG.POCKET_LIMIT_KG - s.dailyHandSandKg);
          s.pocketSandKg = +(s.pocketSandKg + kg).toFixed(3);
          s.dailyHandSandKg = +(s.dailyHandSandKg + kg).toFixed(3);
          sfx.play('sand');
          this.spawnFloatingText(`+${Math.round(kg * 1000)}г песка`, s.player.x, s.player.y - 12, '#f5b041');
          break;
        }

        case 'factory': {
          if (s.pocketSandKg <= 0.001) {
            this.addToast('У ТЕБЯ НЕТ ПЕСКА ДЛЯ СДАЧИ!', '#ff6b6b');
            return;
          }
          const earned = Math.round(s.pocketSandKg * s.sandPrice);
          const soldKg = s.pocketSandKg;
          s.money += earned;
          s.stats.sandSoldTotal = +(s.stats.sandSoldTotal + soldKg).toFixed(3);
          s.pocketSandKg = 0;
          sfx.play('cash');
          this.spawnFloatingText(`+${earned} SM`, s.player.x, s.player.y - 14, '#39ff14');
          this.addToast(`СДАНО ${soldKg.toFixed(2)} КГ ПЕСКА ЗА ${earned} SM!`, '#39ff14');
          this.saveGame(true);
          this.checkMissionProgress();
          break;
        }

        case 'warehouse': {
          // Если миссия 6 и Зелёные ещё живы — сначала разберись с ними!
          if (
            this.getCurrentMission()?.id === 'm5_green_betrayal' &&
            this.enemies.some((e) => e.gang === 'green')
          ) {
            this.addToast('СНАЧАЛА РАЗБЕРИСЬ С ЗЕЛЁНЫМИ У СКЛАДА!', '#2ecc71');
            return;
          }
          if (s.warehouseSandKg <= 0.01) {
            this.addToast('НА СКЛАДЕ ПУСТО. НАЙМИ РАБОЧИХ В ПЕЙДЖЕРЕ [P] И ПОСПИ ДОМА.', '#00e5ff');
            return;
          }
          const taken = s.warehouseSandKg;
          s.pocketSandKg = +(s.pocketSandKg + taken).toFixed(3);
          s.warehouseSandKg = 0;
          s.stats.warehouseCollected += 1;
          sfx.play('sand');
          this.spawnFloatingText(`+${taken.toFixed(2)} кг со склада`, s.player.x, s.player.y - 14, '#00e5ff');
          this.addToast(`ЗАБРАНО ${taken.toFixed(2)} КГ! ВЕЗИ НА СТЕКОЛЬНЫЙ ЗАВОД!`, '#00e5ff');
          this.saveGame(true);
          break;
        }

        case 'dealer': {
          // Умная покупка по порядку: Балаклава -> Бита -> Шаурма (+40 HP)
          if (!s.inv.balaclava) {
            if (s.money >= CONFIG.BALACLAVA_COST) {
              s.money -= CONFIG.BALACLAVA_COST;
              s.inv.balaclava = true;
              sfx.play('cash');
              this.addToast('КУПЛЕНА БАЛАКЛАВА (-80 SM)! ТЕПЕРЬ ЛИЦО НЕ ЗАСВЕТИШЬ.', '#f3c623');
              this.saveGame(true);
              this.checkMissionProgress();
            } else {
              this.addToast(`НУЖНО ${CONFIG.BALACLAVA_COST} SM НА БАЛАКЛАВУ!`, '#ff6b6b');
            }
          } else if (!s.inv.bat) {
            if (s.money >= CONFIG.BAT_COST) {
              s.money -= CONFIG.BAT_COST;
              s.inv.bat = true;
              sfx.play('cash');
              this.addToast('КУПЛЕНА БЕЙСБОЛЬНАЯ БИТА (-120 SM)! УРОН УВЕЛИЧЕН.', '#f3c623');
              this.saveGame(true);
              this.checkMissionProgress();
            } else {
              this.addToast(`НУЖНО ${CONFIG.BAT_COST} SM НА БЕЙСБОЛЬНУЮ БИТУ!`, '#ff6b6b');
            }
          } else if (s.player.hp < s.player.maxHp) {
            if (s.money >= CONFIG.FOOD_COST) {
              s.money -= CONFIG.FOOD_COST;
              s.player.hp = Math.min(s.player.maxHp, s.player.hp + 45);
              sfx.play('cash');
              this.addToast('СЪЕЛ ШАУРМУ БАРЫГИ (+45 HP, -35 SM)', '#39ff14');
            } else {
              this.addToast(`НУЖНО ${CONFIG.FOOD_COST} SM НА ШАУРМУ (+45 HP)!`, '#ff6b6b');
            }
          } else {
            this.addToast('БАРЫГА: «У ТЕБЯ УЖЕ ПОЛНЫЙ КОМПЛЕКТ И ПОЛНОЕ ЗДОРОВЬЕ, БРАТАН!»', '#f3c623');
          }
          break;
        }

        case 'home': {
          this.sleepAndAdvanceDay();
          break;
        }

        case 'shop': {
          this.robStore(zone);
          break;
        }

        case 'airport': {
          const m = this.getCurrentMission();
          if (m && m.id !== 'm6_airport_escape') {
            this.addToast('ТЕБЯ ВСЁ ЕЩЁ РАЗЫСКИВАЮТ В АКИМ СЕРГЕЕВКЕ! СНАЧАЛА ЗАВЕРШИ ДЕЛА В ГОРОДЕ.', '#ff6b6b');
            return;
          }
          if (this.enemies.some((e) => e.gang === 'purple')) {
            this.addToast('СНАЧАЛА ОТОРВИСЬ ОТ ФИОЛЕТОВЫХ У ВХОДА В АЭРОПОРТ!', '#9b59b6');
            return;
          }
          if (s.money < CONFIG.TICKET_COST) {
            this.addToast(`БИЛЕТ ДОМОЙ СТОИТ ${CONFIG.TICKET_COST} SM! НЕ ХВАТАЕТ ДЕНЕГ.`, '#ff6b6b');
            return;
          }
          s.money -= CONFIG.TICKET_COST;
          this.triggerVictoryEnding();
          break;
        }
      }
    }

    sleepAndAdvanceDay() {
      const s = this.state;
      const isSunday = s.day % 7 === 0;

      // Проверка еженедельной аренды (каждый 7-й день)
      if (isSunday) {
        if (s.money < s.rentDue) {
          this.triggerEvictionGameOver();
          return;
        }
        s.money -= s.rentDue;
        s.stats.rentsPaid += 1;
        this.addToast(`ОПЛАЧЕНА АРЕНДА ЗА НЕДЕЛЮ: -${s.rentDue} SM!`, '#f3c623');
        s.rentDue = 500 + Math.floor(Math.random() * 201); // 500-700 SM на новую неделю
      } else if (!s.rentPaidThisWeek && s.money >= s.rentDue && this.getCurrentMission()?.id === 'm3_center_heist') {
        // Позволяем оплатить аренду по миссии 4 при ночёвке
        s.money -= s.rentDue;
        s.rentPaidThisWeek = true;
        s.stats.rentsPaid += 1;
        this.addToast(`АРЕНДА ВНЕСЕНА АВАНСОМ: -${s.rentDue} SM!`, '#f3c623');
      }

      // Смена дня
      s.day += 1;
      if (s.day % 7 === 1) s.rentPaidThisWeek = false;
      s.dailyHandSandKg = 0;
      s.player.hp = Math.min(s.player.maxHp, s.player.hp + 30);

      // Переменная цена песка (165 - 245 SM/кг в зависимости от дня)
      const dayWave = Math.sin(s.day * 1.3) * 25;
      s.sandPrice = Math.round(200 + dayWave + (Math.random() * 30 - 15));

      // Добыча рабочих банды Sandcastle (1.5 - 2.0 кг за каждого в день)
      let workerYield = 0;
      for (let i = 0; i < s.workers; i++) {
        workerYield += 1.5 + Math.random() * 0.5;
      }
      workerYield = +workerYield.toFixed(2);
      s.warehouseSandKg = +(s.warehouseSandKg + workerYield).toFixed(2);

      // Списание дани банде, если Песочный на счётчике
      if (s.tributeDebt > 0) {
        const cut = Math.min(s.money, 120);
        s.money -= cut;
        this.addToast(`БАНДА СНЯЛА ДАНЬ ЗА КРЫШУ: -${cut} SM`, '#ff4d4d');
      }

      sfx.play('pager');
      const dayName = CONFIG.DAYS_OF_WEEK[(s.day - 1) % 7];
      this.addToast(
        `ДЕНЬ ${s.day} (${dayName}). КУРС ПЕСКА: ${s.sandPrice} SM/КГ.${
          workerYield > 0 ? ` РАБОЧИЕ ПРИНЕСЛИ +${workerYield} КГ НА СКЛАД!` : ''
        }`,
        '#00e5ff'
      );

      this.saveGame(true);
      this.checkMissionProgress();
    }

    // ------------------------------------------------------------------------
    // ОГРАБЛЕНИЕ МАГАЗИНОВ ПО РАЙОНАМ
    // ------------------------------------------------------------------------
    robStore(zone) {
      const s = this.state;
      const now = performance.now();
      const cdUntil = this.shopCooldowns[zone.id] || 0;

      if (now < cdUntil) {
        const sec = Math.ceil((cdUntil - now) / 1000);
        this.addToast(`КАССА ПУСТА! ПРИХОДИ ЧЕРЕЗ ${sec} СЕК.`, '#ff6b6b');
        return;
      }

      if (!s.inv.balaclava || !s.inv.bat) {
        this.addToast('БЕЗ БАЛАКЛАВЫ И БИТЫ КАССИР ТЕБЯ НЕ БОИТСЯ! ЗАЙДИ К БАРЫГЕ.', '#ff6b6b');
        return;
      }

      // Расчёт куша с учётом дня
      const dayFactor = 0.9 + ((s.day % 5) * 0.05);
      const rawLoot = zone.minLoot + Math.random() * (zone.maxLoot - zone.minLoot);
      const loot = Math.round(rawLoot * dayFactor);

      s.money += loot;
      this.shopCooldowns[zone.id] = now + 25000; // Перезарядка точки 25 сек
      sfx.play('cash');
      this.spawnFloatingText(`+${loot} SM!`, s.player.x, s.player.y - 16, '#39ff14');

      if (zone.district === 'SandFlats') {
        s.stats.robberiesFlats += 1;
        this.addToast(`ЛАРЁК ОБНЕСЁН! +${loot} SM. ЧИСТАЯ РАБОТА.`, '#39ff14');
      } else if (zone.district === 'Центр Sand City') {
        s.stats.robberiesCenter += 1;
        if (Math.random() < zone.alarmChance) {
          sfx.play('alarm');
          this.addToast(`ТРЕВОЖНАЯ КНОПКА! КАССИР ДОСТАЛ СТВОЛ! +${loot} SM`, '#ff5252');
          this.spawnGangWave('guard', Math.random() < zone.armedChance ? 2 : 1, zone.x, zone.y + 18, 'ВООРУЖЁННЫЙ КАССИР', true);
        } else {
          this.addToast(`УСПЕЛ ДО ТРЕВОГИ! +${loot} SM`, '#39ff14');
        }
      } else if (zone.district === 'SandGrave') {
        s.stats.robberiesGrave += 1;
        sfx.play('alarm');
        const gangNames = {
          green: 'ЗЕЛЁНЫЕ',
          purple: 'ФИОЛЕТОВЫЕ',
          red: 'КРАСНЫЕ'
        };
        const gTitle = gangNames[zone.gang] || 'БАНДА';
        this.addToast(`КАССИР ВЫЗВАЛ КРЫШУ (${gTitle})! +${loot} SM — БЕГИ ИЛИ БЕЙСЯ!`, '#ff4d4d');
        this.spawnGangWave(zone.gang, 3, zone.x, zone.y + 20, `БОЕЦ (${gTitle})`, true);
      }

      this.saveGame(true);
      this.checkMissionProgress();
    }

    // ------------------------------------------------------------------------
    // БОЕВАЯ СИСТЕМА, ВРАГИ И УРОН
    // ------------------------------------------------------------------------
    spawnGangWave(gang, count, cx, cy, label, armed = false) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        this.enemies.push({
          x: cx + Math.cos(angle) * 24,
          y: cy + Math.sin(angle) * 24,
          hp: gang === 'green' ? 65 : 50,
          maxHp: gang === 'green' ? 65 : 50,
          speed: 58 + Math.random() * 14,
          gang,
          label,
          armed,
          hitCooldown: 0,
          shootCooldown: 1.2 + Math.random() * 1.2
        });
      }
    }

    performAttack() {
      const p = this.state.player;
      if (p.attackCooldown > 0) return;

      p.attackTimer = 0.18;
      p.attackCooldown = 0.32;
      sfx.play('hit');

      const reach = this.state.inv.bat ? 28 : 18;
      const dmg = this.state.inv.bat ? 32 : 12;

      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        const dist = Math.hypot(e.x - p.x, e.y - p.y);
        if (dist <= reach) {
          e.hp -= dmg;
          // Отбрасывание
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.x += Math.cos(ang) * 10;
          e.y += Math.sin(ang) * 10;
          this.spawnFloatingText(`-${dmg}`, e.x, e.y - 10, '#ff4d4d');
          this.spawnParticles(e.x, e.y, '#e74c3c', 6);

          if (e.hp <= 0) {
            const drop = 20 + Math.floor(Math.random() * 25);
            this.state.money += drop;
            this.spawnFloatingText(`+${drop} SM`, e.x, e.y - 18, '#f3c623');
            this.enemies.splice(i, 1);
          }
        }
      }

      // Проверка завершения засады Зелёных по миссии 6
      if (
        this.getCurrentMission()?.id === 'm5_green_betrayal' &&
        this.state.storyFlags.greensSpawned &&
        !this.enemies.some((e) => e.gang === 'green')
      ) {
        this.state.storyFlags.greensResolved = true;
        this.checkMissionProgress();
      }
    }

    damagePlayer(amount, sourceGang = null) {
      const p = this.state.player;
      p.hp -= amount;
      this.spawnFloatingText(`-${amount} HP`, p.x, p.y - 12, '#ff3333');
      this.spawnParticles(p.x, p.y, '#ff3333', 5);

      if (p.hp <= 0) {
        // Поражение в драке: больница или дань банде в SandGrave
        const T = CONFIG.TILE_SIZE;
        p.hp = p.maxHp;
        p.x = 11.5 * T;
        p.y = 63 * T;
        this.enemies = [];
        this.bullets = [];

        if (sourceGang && ['green', 'purple', 'red'].includes(sourceGang)) {
          this.state.tributeDebt = 300;
          const lost = Math.min(this.state.money, 150);
          this.state.money -= lost;
          this.addToast(
            `БАНДА ИЗБИЛА ТЕБЯ И ПОСТАВИЛА НА СЧЁТЧИК (ДАНЬ 300 SM В ПЕЙДЖЕРЕ)! -${lost} SM`,
            '#ff4d4d'
          );
          if (this.getCurrentMission()?.id === 'm5_green_betrayal') {
            this.state.storyFlags.greensResolved = true;
            this.checkMissionProgress();
          }
        } else {
          const medBill = Math.floor(this.state.money * 0.25);
          this.state.money -= medBill;
          this.addToast(`ПОТРАЧЕНО! ВРАЧИ ПОДЛАТАЛИ ТЕБЯ В SANDFLATS (-${medBill} SM)`, '#ff4d4d');
        }
        this.saveGame(true);
      }
    }

    // ------------------------------------------------------------------------
    // ОБНОВЛЕНИЕ ФИЗИКИ И ИГРОВОГО МИРА (FIXED STEP)
    // ------------------------------------------------------------------------
    update(dt) {
      if (this.mode !== 'playing') return;

      const s = this.state;
      const p = s.player;

      if (p.attackTimer > 0) p.attackTimer -= dt;
      if (p.attackCooldown > 0) p.attackCooldown -= dt;

      // Движение игрока с AABB-коллизиями по осям X и Y
      this.input.updateVector();
      const speed = 92;
      const vx = this.input.moveX * speed * dt;
      const vy = this.input.moveY * speed * dt;

      if (Math.hypot(vx, vy) > 0.05) {
        p.dir = Math.atan2(vy, vx);
        p.walkAnim += dt * 10;
      }

      if (!this.collidesAt(p.x + vx, p.y)) p.x += vx;
      if (!this.collidesAt(p.x, p.y + vy)) p.y += vy;

      // Обновление врагов (бандиты и вооружённые кассиры)
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (e.hitCooldown > 0) e.hitCooldown -= dt;
        if (e.shootCooldown > 0) e.shootCooldown -= dt;

        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const dist = Math.hypot(dx, dy);

        // Если игрок убежал далеко в другой район — отстают
        if (dist > 340) {
          this.enemies.splice(i, 1);
          continue;
        }

        if (dist > 14) {
          const ex = (dx / dist) * e.speed * dt;
          const ey = (dy / dist) * e.speed * dt;
          if (!this.collidesAt(e.x + ex, e.y)) e.x += ex;
          if (!this.collidesAt(e.x, e.y + ey)) e.y += ey;
        } else if (e.hitCooldown <= 0) {
          e.hitCooldown = 0.85;
          sfx.play('hit');
          this.damagePlayer(14, e.gang);
        }

        // Выстрелы вооружённых кассиров и бандитов
        if (e.armed && dist < 140 && dist > 26 && e.shootCooldown <= 0) {
          e.shootCooldown = 1.9;
          sfx.play('shoot');
          this.bullets.push({
            x: e.x,
            y: e.y,
            vx: (dx / dist) * 185,
            vy: (dy / dist) * 185,
            life: 1.1,
            gang: e.gang
          });
        }
      }

      // Обновление пуль
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;

        if (b.life <= 0 || this.collidesAt(b.x, b.y, 2)) {
          this.bullets.splice(i, 1);
          continue;
        }
        if (Math.hypot(b.x - p.x, b.y - p.y) < 8) {
          this.bullets.splice(i, 1);
          this.damagePlayer(18, b.gang);
        }
      }

      // Частицы и всплывающий текст
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y -= 18 * dt;
        ft.life -= dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }

      for (let i = this.toasts.length - 1; i >= 0; i--) {
        this.toasts[i].life -= dt;
        if (this.toasts[i].life <= 0) this.toasts.splice(i, 1);
      }

      // Плавная камера с привязкой к игроку
      const maxCamX = this.map.w * CONFIG.TILE_SIZE - CONFIG.CANVAS_W;
      const maxCamY = this.map.h * CONFIG.TILE_SIZE - CONFIG.CANVAS_H;
      const targetX = Math.max(0, Math.min(maxCamX, p.x - CONFIG.CANVAS_W / 2));
      const targetY = Math.max(0, Math.min(maxCamY, p.y - CONFIG.CANVAS_H / 2));
      this.camera.x += (targetX - this.camera.x) * 0.18;
      this.camera.y += (targetY - this.camera.y) * 0.18;
    }

    collidesAt(px, py, r = 5) {
      const T = CONFIG.TILE_SIZE;
      const points = [
        [px - r, py - r],
        [px + r, py - r],
        [px - r, py + r],
        [px + r, py + r]
      ];
      for (const [x, y] of points) {
        const tx = Math.floor(x / T);
        const ty = Math.floor(y / T);
        if (SOLID_TILES.has(this.map.getTile(tx, ty))) return true;
      }
      return false;
    }

    spawnParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 20 + Math.random() * 45;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          color,
          life: 0.28
        });
      }
    }

    spawnFloatingText(text, x, y, color) {
      this.floatingTexts.push({ text, x, y, color, life: 1.1 });
    }

    addToast(text, color = '#fff') {
      this.toasts.unshift({ text, color, life: 4.2 });
      if (this.toasts.length > 3) this.toasts.pop();
    }

    // ------------------------------------------------------------------------
    // ПАУЗА
    // ------------------------------------------------------------------------
    openPause() {
      this.mode = 'pause';
      const s = this.state;
      document.getElementById('pause-stats').innerHTML =
        `<b>Песочный Человек (Банда «Sandcastle»)</b><br>` +
        `• День: ${s.day} (${CONFIG.DAYS_OF_WEEK[(s.day - 1) % 7]}) | Баланс: ${Math.floor(s.money)} SM<br>` +
        `• Курс песка: ${s.sandPrice} SM/кг | Аренда по ВС: ${s.rentDue} SM<br>` +
        `• В карманах: ${s.pocketSandKg.toFixed(2)} кг | На складе: ${s.warehouseSandKg.toFixed(2)} кг<br>` +
        `• Бойцов Sandcastle: ${s.workers}/10 | Снаряга: ${s.inv.balaclava ? 'Балаклава ' : ''}${s.inv.bat ? '+ Бита' : 'нет'}`;
      this.showScreen('screen-pause');
    }

    closePause() {
      this.showScreen(null);
      this.mode = 'playing';
    }

    // ------------------------------------------------------------------------
    // ОТРИСОВКА КАДРА (МИР, СПРАЙТЫ, HUD, МИНИ-КАРТА)
    // ------------------------------------------------------------------------
    render() {
      const ctx = this.ctx;
      const W = CONFIG.CANVAS_W;
      const H = CONFIG.CANVAS_H;
      const T = CONFIG.TILE_SIZE;

      ctx.fillStyle = '#111';
      ctx.fillRect(0, 0, W, H);

      const camX = Math.round(this.camera.x);
      const camY = Math.round(this.camera.y);

      ctx.save();
      ctx.translate(-camX, -camY);

      // 1. Видимые тайлы карты
      const startCol = Math.max(0, Math.floor(camX / T));
      const endCol = Math.min(this.map.w - 1, Math.ceil((camX + W) / T));
      const startRow = Math.max(0, Math.floor(camY / T));
      const endRow = Math.min(this.map.h - 1, Math.ceil((camY + H) / T));

      for (let r = startRow; r <= endRow; r++) {
        for (let c = startCol; c <= endCol; c++) {
          const tileId = this.map.getTile(c, r);
          const img = this.art.tiles[tileId];
          if (img) ctx.drawImage(img, c * T, r * T);
        }
      }

      // 2. Вывески на крышах зданий
      this.drawWorldLabels(ctx, T);

      // 3. Декоративные машины
      for (const car of this.map.cars) {
        const sp = this.art.sprites[car.sprite];
        if (sp) ctx.drawImage(sp, Math.round(car.x - 12), Math.round(car.y - 7));
      }

      // 4. Интерактивные маркеры на земле
      const pulse = Math.sin(performance.now() * 0.006) * 2;
      for (const z of this.map.zones) {
        ctx.strokeStyle = z.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(z.x, z.y, 8 + pulse, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = z.color;
        ctx.fillRect(z.x - 1, z.y - 1, 3, 3);
      }

      // 5. Враги
      for (const e of this.enemies) {
        const spName =
          e.gang === 'green'
            ? 'gang_green'
            : e.gang === 'purple'
            ? 'gang_purple'
            : e.gang === 'red'
            ? 'gang_red'
            : 'cashier';
        ctx.drawImage(this.art.sprites[spName], Math.round(e.x - 7), Math.round(e.y - 7));

        // Полоска HP врага
        ctx.fillStyle = '#000';
        ctx.fillRect(e.x - 7, e.y - 11, 14, 2);
        ctx.fillStyle = '#ff4d4d';
        ctx.fillRect(e.x - 7, e.y - 11, Math.max(1, (e.hp / e.maxHp) * 14), 2);
      }

      // 6. Игрок (Песочный Человек)
      const p = this.state.player;
      const pSprite = this.state.inv.balaclava
        ? this.art.sprites.player_mask
        : this.art.sprites.player_normal;
      const bob = Math.sin(p.walkAnim) * 0.8;
      ctx.drawImage(pSprite, Math.round(p.x - 7), Math.round(p.y - 7 + bob));

      // Анимация удара битой / кулаком
      if (p.attackTimer > 0) {
        ctx.strokeStyle = this.state.inv.bat ? '#f3c623' : '#fff';
        ctx.lineWidth = this.state.inv.bat ? 3 : 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, this.state.inv.bat ? 16 : 11, p.dir - 1.1, p.dir + 1.1);
        ctx.stroke();
      }

      // 7. Пули и частицы
      ctx.fillStyle = '#ffe066';
      for (const b of this.bullets) {
        ctx.fillRect(Math.round(b.x - 1), Math.round(b.y - 1), 3, 3);
      }

      for (const pt of this.particles) {
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 2, 2);
      }

      // 8. Всплывающие числа урона и денег
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      for (const ft of this.floatingTexts) {
        ctx.fillStyle = '#000';
        ctx.fillText(ft.text, Math.round(ft.x) + 1, Math.round(ft.y) + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      }

      ctx.restore();

      // 9. HUD, Стрелка цели миссии и Мини-карта
      if (this.mode !== 'menu') {
        this.renderHUD(ctx, W, H);
      }
    }

    drawWorldLabels(ctx, T) {
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      const labels = [
        { text: 'ДОМ', x: 11.5 * T, y: 57 * T, c: '#f3c623' },
        { text: 'СКЛАД', x: 22.5 * T, y: 56 * T, c: '#00e5ff' },
        { text: 'БАРЫГА', x: 34 * T, y: 57 * T, c: '#e67e22' },
        { text: 'КАРЬЕР', x: 33 * T, y: 66 * T, c: '#fff' },
        { text: 'СТЕКОЛЬНЫЙ ЗАВОД', x: 33 * T, y: 18 * T, c: '#58d68d' },
        { text: 'ЛАРЁК', x: 13.5 * T, y: 80 * T, c: '#ff7b7b' },
        { text: 'ЦЕНТР МАРКЕТ', x: 50 * T, y: 26 * T, c: '#7aefff' },
        { text: 'НЕОН 24/7', x: 68.5 * T, y: 26 * T, c: '#ff79c6' },
        { text: 'ЗЕЛЁНЫЕ', x: 85 * T, y: 16 * T, c: '#2ecc71' },
        { text: 'ФИОЛЕТОВЫЕ', x: 103.5 * T, y: 16 * T, c: '#bb8fce' },
        { text: 'КРАСНЫЕ', x: 85 * T, y: 34 * T, c: '#ec7063' },
        { text: 'АЭРОПОРТ', x: 90 * T, y: 60 * T, c: '#85c1e9' }
      ];
      for (const l of labels) {
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillText(l.text, l.x + 1, l.y + 1);
        ctx.fillStyle = l.c;
        ctx.fillText(l.text, l.x, l.y);
      }
    }

    renderHUD(ctx, W, H) {
      const s = this.state;
      const p = s.player;
      const dayName = CONFIG.DAYS_OF_WEEK[(s.day - 1) % 7];

      // Левый верхний блок: Деньги, Здоровье, Песок, Курс, Аренда
      ctx.fillStyle = 'rgba(12, 11, 16, 0.82)';
      ctx.fillRect(6, 6, 168, 52);
      ctx.strokeStyle = '#4a4356';
      ctx.strokeRect(6.5, 6.5, 167, 51);

      ctx.textAlign = 'left';
      ctx.font = 'bold 9px monospace';
      ctx.fillStyle = '#f3c623';
      ctx.fillText(`SM: ${Math.floor(s.money)}`, 11, 16);

      ctx.fillStyle = '#39ff14';
      ctx.fillText(`HP: ${Math.max(0, Math.ceil(p.hp))}%`, 92, 16);

      ctx.font = '7px monospace';
      ctx.fillStyle = '#e0dceb';
      ctx.fillText(`ДЕНЬ ${s.day} (${dayName}) | КУРС: ${s.sandPrice} SM/кг`, 11, 27);
      ctx.fillText(
        `КАРМАН: ${s.pocketSandKg.toFixed(2)}кг | СКЛАД: ${s.warehouseSandKg.toFixed(2)}кг`,
        11,
        37
      );
      ctx.fillStyle = s.day % 7 === 0 ? '#ff5252' : '#b8b0c4';
      ctx.fillText(
        `АРЕНДА (ВС): ${s.rentDue} SM | БАНДА: ${s.workers}/10`,
        11,
        47
      );

      // Иконки инвентаря под левым HUD
      ctx.fillStyle = 'rgba(12, 11, 16, 0.78)';
      ctx.fillRect(6, 61, 168, 13);
      ctx.fillStyle = s.inv.balaclava ? '#39ff14' : '#666';
      ctx.fillText(s.inv.balaclava ? '[БАЛАКЛАВА: ЕСТЬ]' : '[БАЛАКЛАВА: НЕТ]', 11, 70);
      ctx.fillStyle = s.inv.bat ? '#f3c623' : '#666';
      ctx.fillText(s.inv.bat ? '[БИТА: ЕСТЬ]' : '[БИТА: НЕТ]', 98, 70);

      // Правый верхний угол: Мини-карта + название района
      const mmW = 72;
      const mmH = 54;
      const mmX = W - mmW - 6;
      const mmY = 6;

      ctx.fillStyle = 'rgba(10, 10, 14, 0.88)';
      ctx.fillRect(mmX, mmY, mmW, mmH);
      ctx.strokeStyle = '#f3c623';
      ctx.strokeRect(mmX + 0.5, mmY + 0.5, mmW - 1, mmH - 1);

      // Схематичные зоны на мини-карте
      ctx.fillStyle = '#394240'; // Завод
      ctx.fillRect(mmX + 2, mmY + 2, 24, 24);
      ctx.fillStyle = '#4a3c35'; // SandFlats
      ctx.fillRect(mmX + 2, mmY + 27, 24, 25);
      ctx.fillStyle = '#2e3546'; // Центр
      ctx.fillRect(mmX + 27, mmY + 8, 20, 34);
      ctx.fillStyle = '#4a235a'; // SandGrave
      ctx.fillRect(mmX + 48, mmY + 2, 22, 28);
      ctx.fillStyle = '#1f4e59'; // Аэропорт
      ctx.fillRect(mmX + 48, mmY + 32, 22, 20);

      // Точка цели текущей миссии на мини-карте
      const curM = this.getCurrentMission();
      if (curM) {
        const tz = this.map.zones.find((z) => z.id === curM.targetZone);
        if (tz) {
          const tx = mmX + (tz.x / (this.map.w * CONFIG.TILE_SIZE)) * mmW;
          const ty = mmY + (tz.y / (this.map.h * CONFIG.TILE_SIZE)) * mmH;
          ctx.fillStyle = '#39ff14';
          ctx.fillRect(Math.round(tx - 1), Math.round(ty - 1), 3, 3);

          // Стрелка-указатель цели миссии вокруг игрока (как в GTA 1-2)
          const distToGoal = Math.hypot(tz.x - p.x, tz.y - p.y);
          if (distToGoal > 32) {
            const ang = Math.atan2(tz.y - p.y, tz.x - p.x);
            const ax = W / 2 + Math.cos(ang) * 32;
            const ay = H / 2 + Math.sin(ang) * 32;
            ctx.fillStyle = '#39ff14';
            ctx.beginPath();
            ctx.arc(ax, ay, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Точка игрока на мини-карте
      const px = mmX + (p.x / (this.map.w * CONFIG.TILE_SIZE)) * mmW;
      const py = mmY + (p.y / (this.map.h * CONFIG.TILE_SIZE)) * mmH;
      ctx.fillStyle = '#fff';
      ctx.fillRect(Math.round(px - 1), Math.round(py - 1), 3, 3);

      // Название района под мини-картой
      ctx.font = 'bold 6px monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#f3c623';
      ctx.fillText(this.map.getDistrictName(p.x, p.y), W - 6, mmY + mmH + 8);

      // Нижняя подсказка при подходе к интерактивной зоне
      const nearZone = this.getNearestZone();
      if (nearZone) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(W / 2 - 145, H - 38, 290, 22);
        ctx.strokeStyle = nearZone.color;
        ctx.strokeRect(W / 2 - 144.5, H - 37.5, 289, 21);

        ctx.textAlign = 'center';
        ctx.font = 'bold 7px monospace';
        ctx.fillStyle = nearZone.color;
        ctx.fillText(nearZone.name, W / 2, H - 29);
        ctx.fillStyle = '#fff';
        ctx.fillText(nearZone.hint, W / 2, H - 20);
      }

      // Текущая цель внизу экрана
      if (curM) {
        ctx.fillStyle = 'rgba(10, 10, 14, 0.82)';
        ctx.fillRect(0, H - 12, W, 12);
        ctx.textAlign = 'center';
        ctx.font = '7px monospace';
        ctx.fillStyle = '#39ff14';
        ctx.fillText(`МИССИЯ: ${curM.objective}`, W / 2, H - 3);
      }

      // Уведомления (тосты)
      ctx.textAlign = 'center';
      ctx.font = 'bold 7px monospace';
      for (let i = 0; i < this.toasts.length; i++) {
        const t = this.toasts[i];
        const ty = 84 + i * 11;
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillRect(W / 2 - 160, ty - 7, 320, 9);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, W / 2, ty);
      }
    }

    // ------------------------------------------------------------------------
    // ГЛАВНЫЙ ИГРОВОЙ ЦИКЛ (FIXED TIMESTEP)
    // ------------------------------------------------------------------------
    loop(now) {
      const frameTime = Math.min(0.1, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.accumulator += frameTime;

      while (this.accumulator >= CONFIG.FIXED_DT) {
        this.update(CONFIG.FIXED_DT);
        this.accumulator -= CONFIG.FIXED_DT;
      }

      this.render();
      requestAnimationFrame((t) => this.loop(t));
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.sandCityGame = new SandCityGame();
  });
})();
