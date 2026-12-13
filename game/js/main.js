/* Danau Pagi — main. One job: wire everything together — the loop, the
   keyboard and mouse, the tension meter, the end-of-day summary and the
   demo scenes the screenshots are taken from. */
'use strict';

(function () {
  var DATA = DAWN_LAKE_DATA;
  var MECH = DAWN_LAKE_MECHANICS;
  var RENDER = DAWN_LAKE_RENDER;
  var SHOP = DAWN_LAKE_SHOP;
  var AUDIO = DAWN_LAKE_AUDIO;

  var canvas = document.getElementById('lake');
  var ctx = canvas.getContext('2d');
  var state = MECH.createState();
  var lastTs = 0;
  var demoMode = null;

  state.onCatch = function () { SHOP.renderHud(); SHOP.renderShop(); };
  state.onDayEnd = function () { showDaySummary(); };
  state.onPhase = function (phase) {
    document.getElementById('tension-wrap').hidden = phase !== 'fight';
  };

  function showDaySummary() {
    var biggest = state.biggest
      ? state.biggest.species + ' ' + MECH.formatKg(state.biggest.weight)
      : 'tidak ada';
    state.banner = {
      title: 'Hari ke-' + state.day + ' selesai!',
      sub: state.catches.length + ' ekor · ' + MECH.formatKg(state.dayWeight) +
        ' · Nilai hari ini ' + MECH.formatRp(state.dayValue) +
        ' · Terbesar: ' + biggest + ' — tekan N untuk hari berikutnya.'
    };
    state.bannerUntil = Infinity;
    SHOP.renderHud();
  }

  function canvasPos(evt) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (evt.clientX - r.left) * (canvas.width / r.width),
      y: (evt.clientY - r.top) * (canvas.height / r.height)
    };
  }

  function pressReel(on) {
    if (state.phase === 'fight') state.reeling = on;
  }

  canvas.addEventListener('mousedown', function (evt) {
    AUDIO.unlock();
    var p = canvasPos(evt);
    if (state.phase === 'idle') {
      MECH.castTo(state, p.x, p.y);
    } else if (state.phase === 'nibble' || state.phase === 'bite') {
      MECH.strike(state);
    } else if (state.phase === 'fight') {
      pressReel(true);
    }
  });
  window.addEventListener('mouseup', function () { pressReel(false); });

  window.addEventListener('keydown', function (evt) {
    if (evt.repeat) return;
    if (evt.code === 'Space') {
      evt.preventDefault();
      AUDIO.unlock();
      if (state.phase === 'nibble' || state.phase === 'bite') MECH.strike(state);
      else if (state.phase === 'fight') pressReel(true);
    } else if (evt.key === '1' || evt.key === '2' || evt.key === '3') {
      var spot = DATA.SPOTS[Number(evt.key) - 1];
      if (spot && state.phase === 'idle') {
        state.spotId = spot.id;
        state.spot = spot;
        AUDIO.click();
        SHOP.renderHud();
      }
    } else if (evt.key === 'b' || evt.key === 'B') {
      var idx = DATA.BAITS.findIndex(function (b) { return b.id === state.baitId; });
      var owned = DATA.BAITS.filter(function (b) { return b.owned; });
      var next = owned[(owned.indexOf(DATA.BAITS[idx]) + 1) % owned.length];
      if (next) { state.baitId = next.id; AUDIO.click(); }
    } else if ((evt.key === 'n' || evt.key === 'N') && state.phase === 'dayend') {
      MECH.nextDay(state);
      SHOP.renderHud();
      SHOP.renderShop();
    }
  });
  window.addEventListener('keyup', function (evt) {
    if (evt.code === 'Space') pressReel(false);
  });

  function updateTensionBar() {
    if (state.phase !== 'fight') return;
    var cap = state.lineCap || 0.65;
    var pct = Math.min(100, Math.round(state.tension / cap * 100));
    document.getElementById('tension-fill').style.width = pct + '%';
    document.getElementById('tension-text').textContent = pct + '%';
  }

  function drawBanner() {
    var el = document.getElementById('banner');
    if (!state.banner) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = '';
    var t = document.createElement('div');
    t.textContent = state.banner.title;
    var s = document.createElement('small');
    s.textContent = state.banner.sub;
    el.appendChild(t);
    el.appendChild(s);
  }

  function frame(ts) {
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    var t = ts / 1000;
    if (!demoMode) MECH.update(state, dt);
    else demoTick(dt);
    RENDER.drawScene(ctx, state, t);
    drawBanner();
    updateTensionBar();
    requestAnimationFrame(frame);
  }

  // Demo scenes: real game state, staged for the screenshots. Each one is
  // built only from the game's own mechanics and data.
  function demoTick(dt) {
    state.now = (state.now || 0) + dt;
    for (var i = 0; i < state.ambientFish.length; i++) {
      var f = state.ambientFish[i];
      f.x += f.facing * f.speed * dt;
      if (f.x > 900) f.x = -60;
      if (f.x < -80) f.x = 900;
    }
    if (state.banner && state.now > state.bannerUntil) state.banner = null;
  }

  function addDemoCatch(name, kg, rp, time, spot) {
    var entry = { species: name, weight: kg, value: rp, time: time, spot: spot };
    state.catches.push(entry);
    state.totalCatches++;
    state.dayValue += rp;
    state.dayWeight += kg;
    if (!state.biggest || kg > state.biggest.weight) state.biggest = entry;
  }

  function setupDemo(kind) {
    demoMode = kind;
    MECH.seedAmbientFish(state);
    if (kind === 'cover') {
      // The full game in one frame: hooked fish on a taut line, catches
      // counted, log and shop showing what the day was worth.
      state.spotId = 'dermaga';
      state.spot = DATA.spotById('dermaga');
      state.periodIndex = 0;
      state.period = DATA.TIMES[0];
      state.coins = 32500;
      addDemoCatch('Ikan Mas', 2.4, 29000, 'Pagi', 'Dermaga Bambu');
      addDemoCatch('Nila', 1.1, 11000, 'Pagi', 'Dermaga Bambu');
      addDemoCatch('Mujair', 0.7, 5500, 'Pagi', 'Dermaga Bambu');
      addDemoCatch('Lele', 3.1, 43500, 'Pagi', 'Rawa Teratai');
      state.bobber = { x: 560, y: 330 };
      state.castX = 560;
      state.castY = 330;
      var gurame = DATA.speciesById('gurame');
      state.hookedFish = { species: gurame, weight: 2.9, len: 108, facing: 1, value: 52000 };
      state.fishDistance = 42;
      state.tension = 0.62;
      state.lineCap = 0.85;
      state.phase = 'fight';
      document.getElementById('tension-wrap').hidden = false;
    } else if (kind === 'strike') {
      state.spotId = 'teratai';
      state.spot = DATA.spotById('teratai');
      state.periodIndex = 1;
      state.period = DATA.TIMES[1];
      state.coins = 14500;
      addDemoCatch('Ikan Mas', 1.8, 21500, 'Pagi', 'Dermaga Bambu');
      addDemoCatch('Gurame', 2.2, 39500, 'Siang', 'Rawa Teratai');
      state.bobber = { x: 520, y: 360 };
      state.castX = 520;
      state.castY = 360;
      var gabus = DATA.speciesById('gabus');
      state.hookedFish = { species: gabus, weight: 3.4, len: 118, facing: -1, value: 75000 };
      state.phase = 'bite';
    } else if (kind === 'shop') {
      state.spotId = 'karang';
      state.spot = DATA.spotById('karang');
      state.periodIndex = 2;
      state.period = DATA.TIMES[2];
      state.coins = 48000;
      addDemoCatch('Gabus', 4.1, 90000, 'Pagi', 'Batu Karang');
      addDemoCatch('Patin', 5.2, 104000, 'Sore', 'Batu Karang');
      addDemoCatch('Lele', 2.8, 39000, 'Sore', 'Batu Karang');
      addDemoCatch('Nila', 1.4, 14000, 'Siang', 'Dermaga Bambu');
      state.bobber = { x: 610, y: 300 };
      state.castX = 610;
      state.castY = 300;
      state.phase = 'waiting';
      var rodTab = document.querySelector('.shop-tab[data-tab="rod"]');
      if (rodTab) rodTab.click();
    } else if (kind === 'dusk') {
      state.spotId = 'karang';
      state.spot = DATA.spotById('karang');
      state.periodIndex = 2;
      state.period = DATA.TIMES[2];
      state.coins = 21000;
      addDemoCatch('Patin', 4.8, 96000, 'Sore', 'Batu Karang');
      state.bobber = { x: 590, y: 340 };
      state.castX = 590;
      state.castY = 340;
      var patin = DATA.speciesById('patin');
      state.hookedFish = { species: patin, weight: 4.8, len: 128, facing: 1, value: 96000 };
      state.fishDistance = 55;
      state.tension = 0.48;
      state.lineCap = 1.0;
      state.phase = 'fight';
      document.getElementById('tension-wrap').hidden = false;
    }
    SHOP.renderHud();
    SHOP.renderShop();
  }

  // Boot.
  MECH.seedAmbientFish(state);
  SHOP.init(state);
  var params = new URLSearchParams(window.location.search);
  var demo = params.get('demo');
  if (demo) setupDemo(demo);
  requestAnimationFrame(frame);

  // Test hooks: the play-test drives the real game through these.
  window.__dawnLake = {
    state: state,
    castTo: function (x, y) { return MECH.castTo(state, x, y); },
    strike: function () { return MECH.strike(state); },
    setReeling: function (on) { state.reeling = on; },
    nextDay: function () { MECH.nextDay(state); },
    demo: setupDemo
  };
})();
