/* Danau Pagi — mechanics. One job: the fishing itself — casting, the bite
   you have to read, the fight on a tense line, the catch and the day clock.
   It never draws and never touches the shop DOM. */
'use strict';

var DAWN_LAKE_MECHANICS = (function () {
  var DATA = DAWN_LAKE_DATA;
  var AUDIO = DAWN_LAKE_AUDIO;

  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function createState() {
    return {
      phase: 'idle', // idle | waiting | nibble | bite | fight | caught | dayend
      spotId: 'dermaga',
      spot: DATA.spotById('dermaga'),
      periodIndex: 0,
      period: DATA.TIMES[0],
      periodLeft: DATA.PERIOD_SECONDS,
      baitId: 'cacing',
      rodId: 'bambu',
      lineId: 'nilon',
      reelId: 'kayu',
      coins: DATA.START_COINS,
      catches: [],
      dayValue: 0,
      dayWeight: 0,
      biggest: null,
      bobber: null,
      castX: 0, castY: 0,
      tension: 0,
      reeling: false,
      hookedFish: null,
      fishDistance: 0,
      biteTimer: 0,
      nibblesLeft: 0,
      biteWindow: 0,
      waitForBite: 0,
      banner: null,
      bannerUntil: 0,
      ripples: [],
      ambientFish: [],
      day: 1,
      totalCatches: 0,
      rodTip: { x: 168, y: 168 },
      onCatch: null, // set by main.js: refresh HUD/log/shop
      onDayEnd: null,
      onPhase: null
    };
  }

  function setPhase(state, phase) {
    state.phase = phase;
    if (state.onPhase) state.onPhase(phase);
  }

  function availableSpecies(state) {
    var bait = DATA.find(DATA.BAITS, state.baitId);
    var out = [];
    for (var i = 0; i < DATA.SPECIES.length; i++) {
      var sp = DATA.SPECIES[i];
      if (sp.spots.indexOf(state.spotId) === -1) continue;
      if (sp.times.indexOf(state.period.id) === -1) continue;
      if (bait && bait.attract.indexOf(sp.id) === -1) continue;
      out.push(sp);
    }
    return out.length ? out : DATA.SPECIES.slice(0, 3);
  }

  function pickFish(state) {
    var pool = availableSpecies(state);
    var total = 0;
    var weights = pool.map(function (sp) { total += sp.rarity; return sp.rarity; });
    var roll = Math.random() * total;
    for (var i = 0; i < pool.length; i++) {
      roll -= weights[i];
      if (roll <= 0) return pool[i];
    }
    return pool[0];
  }

  function maxCastReach(state) {
    var rod = DATA.find(DATA.RODS, state.rodId);
    return 700 * rod.cast * state.spot.castBonus;
  }

  function castTo(state, x, y) {
    if (state.phase !== 'idle') return false;
    var tip = state.rodTip;
    var dx = x - tip.x;
    if (dx < 40) return false;
    var reach = maxCastReach(state);
    var dist = clamp(dx, 40, reach);
    state.castX = tip.x + dist;
    state.castY = clamp(y, DAWN_LAKE_RENDER.WATER_TOP + 30, 560);
    state.bobber = { x: state.castX, y: state.castY };
    state.ripples.push({ x: state.castX, y: state.castY, born: state.now || 0 });
    AUDIO.cast();
    setTimeout(function () { AUDIO.plop(); }, 320);
    var bait = DATA.find(DATA.BAITS, state.baitId);
    state.waitForBite = rand(2.5, 6.5) * (bait ? bait.biteFactor : 1);
    state.nibblesLeft = Math.floor(rand(1, 3.5));
    state.targetSpecies = pickFish(state);
    setPhase(state, 'waiting');
    return true;
  }

  function startNibble(state) {
    setPhase(state, 'nibble');
    state.biteTimer = rand(0.5, 0.9);
    AUDIO.nibble();
  }

  function startBite(state) {
    setPhase(state, 'bite');
    state.biteWindow = 0.95;
    AUDIO.bite();
  }

  // The player strikes. On a nibble it is too early: the fish is scared off.
  // On a real bite inside the window: hooked.
  function strike(state) {
    if (state.phase === 'nibble') {
      state.bobber = null;
      state.banner = { title: 'Terlalu cepat!', sub: 'Itu cuma gigitan iseng. Tunggu pelampung tenggelam.' };
      state.bannerUntil = (state.now || 0) + 2.2;
      AUDIO.snap();
      setPhase(state, 'idle');
      return 'early';
    }
    if (state.phase === 'bite') {
      hookFish(state);
      return 'hooked';
    }
    return 'none';
  }

  function hookFish(state) {
    var sp = state.targetSpecies;
    var weight = rand(sp.minKg, sp.maxKg);
    var len = 46 + (weight / sp.maxKg) * 62;
    state.hookedFish = {
      species: sp, weight: weight, len: len,
      facing: Math.random() < 0.5 ? 1 : -1, value: 0
    };
    state.hookedFish.value = Math.round(weight * sp.rpPerKg / 500) * 500;
    var rod = DATA.find(DATA.RODS, state.rodId);
    state.fishDistance = 60 + (state.castX - state.rodTip.x) / 12;
    state.tension = 0.35;
    state.lineCap = DATA.find(DATA.LINES, state.lineId).cap;
    state.reelSpeed = DATA.find(DATA.REELS, state.reelId).speed;
    state.fightPower = sp.fight * (1.15 - rod.strength * 0.3);
    state.runTimer = rand(1.2, 2.6);
    state.surging = false;
    setPhase(state, 'fight');
    AUDIO.splash();
  }

  function updateFight(state, dt) {
    var f = state.hookedFish;
    if (!f) return;
    state.runTimer -= dt;
    if (state.runTimer <= 0) {
      state.surging = !state.surging;
      state.runTimer = state.surging ? rand(0.8, 1.6) : rand(1.4, 3.0);
      if (state.surging) {
        state.ripples.push({ x: state.bobber.x, y: state.bobber.y + 8, born: state.now || 0 });
        AUDIO.splash();
      }
    }
    // Tension: reeling pulls the fish in but strains the line; easing off
    // lets tension fall while the fish swims away.
    if (state.reeling) {
      state.tension += dt * 0.55 * state.fightPower;
      state.fishDistance -= dt * 14 * state.reelSpeed;
      if (state.surging) state.tension += dt * 0.35;
    } else {
      state.tension -= dt * 0.6;
      state.fishDistance += dt * (state.surging ? 9 : 3) * state.fightPower;
    }
    state.tension = clamp(state.tension, 0, 1.15);
    state.fishDistance = clamp(state.fishDistance, 0, 140);
    // The bobber is dragged toward the rod as the fish comes in.
    var pull = 1 - state.fishDistance / 140;
    state.bobber.x = state.castX - pull * (state.castX - state.rodTip.x - 60);
    state.bobber.y = state.castY - pull * 60 + Math.sin((state.now || 0) * 8) * 3;
    // The line snaps once tension passes what this line can hold.
    var snapAt = state.lineCap || 0.65;
    if (state.tension >= snapAt) {
      // Line snaps: the fish is gone.
      state.banner = { title: 'Tali putus!', sub: f.species.name + ' kabur membawa umpanmu.' };
      state.bannerUntil = (state.now || 0) + 2.5;
      AUDIO.snap();
      state.bobber = null;
      state.hookedFish = null;
      state.tension = 0;
      setPhase(state, 'idle');
      return;
    }
    if (state.fishDistance <= 0) landCatch(state);
  }

  function landCatch(state) {
    var f = state.hookedFish;
    var entry = {
      species: f.species.name, weight: f.weight, value: f.value,
      time: state.period.name, spot: state.spot.name
    };
    state.catches.push(entry);
    state.totalCatches++;
    state.coins += f.value;
    state.dayValue += f.value;
    state.dayWeight += f.weight;
    if (!state.biggest || f.weight > state.biggest.weight) state.biggest = entry;
    state.banner = {
      title: f.species.name + ' ' + formatKg(f.weight) + '!',
      sub: 'Terjual ke Pasar Pagi: Rp ' + f.value.toLocaleString('id-ID') +
        ' \u00b7 ' + f.species.blurb
    };
    state.bannerUntil = (state.now || 0) + 3.2;
    AUDIO.catchFanfare();
    setTimeout(function () { AUDIO.coin(); }, 500);
    state.bobber = null;
    state.hookedFish = null;
    state.tension = 0;
    if (state.onCatch) state.onCatch(entry);
    setPhase(state, 'caught');
    setTimeout(function () {
      if (state.phase === 'caught') setPhase(state, 'idle');
    }, 1200);
  }

  function formatKg(kg) {
    return kg.toFixed(1).replace('.', ',') + ' kg';
  }

  function formatRp(n) {
    return 'Rp ' + n.toLocaleString('id-ID');
  }

  function advanceClock(state, dt) {
    if (state.phase === 'dayend') return;
    state.periodLeft -= dt;
    if (state.periodLeft <= 0) {
      if (state.periodIndex < DATA.TIMES.length - 1) {
        state.periodIndex++;
        state.period = DATA.TIMES[state.periodIndex];
        state.periodLeft = DATA.PERIOD_SECONDS;
        state.banner = {
          title: 'Sekarang ' + state.period.name + ' — ' + state.period.clock,
          sub: 'Ikan yang aktif berubah. Coba spot atau umpan lain.'
        };
        state.bannerUntil = (state.now || 0) + 2.6;
      } else {
        endDay(state);
      }
    }
  }

  function endDay(state) {
    state.bobber = null;
    state.hookedFish = null;
    state.tension = 0;
    setPhase(state, 'dayend');
    AUDIO.dayEnd();
    if (state.onDayEnd) state.onDayEnd();
  }

  function nextDay(state) {
    state.day++;
    state.periodIndex = 0;
    state.period = DATA.TIMES[0];
    state.periodLeft = DATA.PERIOD_SECONDS;
    state.catches = [];
    state.dayValue = 0;
    state.dayWeight = 0;
    state.biggest = null;
    state.banner = { title: 'Hari ke-' + state.day + ' di Danau Pagi', sub: 'Fajar baru, ikan baru. Selamat memancing!' };
    state.bannerUntil = (state.now || 0) + 2.6;
    setPhase(state, 'idle');
    if (state.onCatch) state.onCatch(null);
  }

  function update(state, dt) {
    state.now = (state.now || 0) + dt;
    advanceClock(state, dt);
    if (state.banner && state.now > state.bannerUntil) state.banner = null;
    if (state.phase === 'waiting') {
      state.waitForBite -= dt;
      if (state.waitForBite <= 0) {
        if (state.nibblesLeft > 0) { state.nibblesLeft--; startNibble(state); }
        else startBite(state);
      }
    } else if (state.phase === 'nibble') {
      state.biteTimer -= dt;
      if (state.biteTimer <= 0) {
        if (state.nibblesLeft > 0) { state.nibblesLeft--; startNibble(state); }
        else startBite(state);
      }
    } else if (state.phase === 'bite') {
      state.biteWindow -= dt;
      if (state.biteWindow <= 0) {
        // Too late: the fish took the bait and left.
        state.banner = { title: 'Telat!', sub: 'Ikan sudah membawa umpanmu pergi.' };
        state.bannerUntil = state.now + 2.2;
        state.bobber = null;
        setPhase(state, 'idle');
      }
    } else if (state.phase === 'fight') {
      updateFight(state, dt);
    }
    // Ambient fish drift.
    for (var i = 0; i < state.ambientFish.length; i++) {
      var f = state.ambientFish[i];
      f.x += f.facing * f.speed * dt;
      if (f.x > 900) { f.x = -60; f.y = 260 + Math.random() * 300; }
      if (f.x < -80) { f.x = 900; f.y = 260 + Math.random() * 300; }
    }
  }

  function seedAmbientFish(state) {
    state.ambientFish = [];
    for (var i = 0; i < 7; i++) {
      var sp = DATA.SPECIES[Math.floor(Math.random() * DATA.SPECIES.length)];
      state.ambientFish.push({
        species: sp,
        x: Math.random() * 880,
        y: 260 + Math.random() * 300,
        len: 26 + Math.random() * 30,
        facing: Math.random() < 0.5 ? 1 : -1,
        speed: 12 + Math.random() * 22
      });
    }
  }

  return {
    createState: createState, castTo: castTo, strike: strike,
    update: update, nextDay: nextDay, seedAmbientFish: seedAmbientFish,
    formatKg: formatKg, formatRp: formatRp, availableSpecies: availableSpecies
  };
})();
