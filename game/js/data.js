/* Danau Pagi — data tables: the fish, the spots, the bait and the gear.
   One job: hold every number the game balances on, in one place. */
'use strict';

var DAWN_LAKE_DATA = (function () {
  // Species of Indonesian freshwater fish. shape picks the drawing routine
  // in render.js; times and spots decide where and when each one bites.
  var SPECIES = [
    {
      id: 'mas', name: 'Ikan Mas', shape: 'carp',
      body: '#e8a93c', belly: '#f7dc9a', fin: '#c47f1e',
      minKg: 0.4, maxKg: 2.8, rpPerKg: 12000,
      depth: 'shallow', times: ['pagi', 'siang', 'sore'],
      spots: ['dermaga', 'teratai'], rarity: 1.0, fight: 1.0,
      blurb: 'si emas danau, tenang tapi berat'
    },
    {
      id: 'nila', name: 'Nila', shape: 'tilapia',
      body: '#7d8a8f', belly: '#c9d4d2', fin: '#55666b',
      minKg: 0.3, maxKg: 1.6, rpPerKg: 10000,
      depth: 'shallow', times: ['siang', 'sore'],
      spots: ['dermaga', 'karang'], rarity: 1.0, fight: 0.9,
      blurb: 'bergaris gelap, suka siang yang hangat'
    },
    {
      id: 'mujair', name: 'Mujair', shape: 'tilapia',
      body: '#8a7a5a', belly: '#e0d3ae', fin: '#6b5d43',
      minKg: 0.2, maxKg: 0.9, rpPerKg: 8000,
      depth: 'shallow', times: ['pagi', 'siang'],
      spots: ['dermaga', 'teratai'], rarity: 1.2, fight: 0.7,
      blurb: 'kecil-kecil cabe rawit, gampang terpancing'
    },
    {
      id: 'gurame', name: 'Gurame', shape: 'gourami',
      body: '#d97b4f', belly: '#f2c49b', fin: '#b85a30',
      minKg: 0.8, maxKg: 3.6, rpPerKg: 18000,
      depth: 'mid', times: ['siang', 'sore'],
      spots: ['teratai', 'karang'], rarity: 0.7, fight: 1.2,
      blurb: 'bulat dan gagah, raja teratai'
    },
    {
      id: 'lele', name: 'Lele', shape: 'catfish',
      body: '#4a4a52', belly: '#9a9aa2', fin: '#33333a',
      minKg: 0.6, maxKg: 4.2, rpPerKg: 14000,
      depth: 'deep', times: ['pagi', 'sore'],
      spots: ['teratai', 'karang'], rarity: 0.8, fight: 1.3,
      blurb: 'berkumis, mengendap di dasar yang gelap'
    },
    {
      id: 'gabus', name: 'Gabus', shape: 'snakehead',
      body: '#5d6b3c', belly: '#b9c48a', fin: '#46522c',
      minKg: 1.0, maxKg: 5.0, rpPerKg: 22000,
      depth: 'mid', times: ['pagi'],
      spots: ['karang', 'dermaga'], rarity: 0.5, fight: 1.6,
      blurb: 'pemburu fajar, tarikannya paling liar'
    },
    {
      id: 'patin', name: 'Patin', shape: 'patin',
      body: '#b8c4cc', belly: '#eef3f5', fin: '#8fa0ab',
      minKg: 1.5, maxKg: 6.5, rpPerKg: 20000,
      depth: 'deep', times: ['sore'],
      spots: ['karang'], rarity: 0.45, fight: 1.5,
      blurb: 'raksasa perak, hanya muncul saat senja'
    }
  ];

  // Fishing spots. depth changes which species show up; scenery changes the
  // drawing in render.js; castBonus changes how far the line can reach.
  var SPOTS = [
    {
      id: 'dermaga', name: 'Dermaga Bambu', depth: 'shallow',
      castBonus: 1.0,
      desc: 'Air dangkal dekat dermaga, ikan mas dan nila berkumpul.'
    },
    {
      id: 'teratai', name: 'Rawa Teratai', depth: 'mid',
      castBonus: 1.1,
      desc: 'Di antara daun teratai, gurame dan lele bersembunyi.'
    },
    {
      id: 'karang', name: 'Batu Karang', depth: 'deep',
      castBonus: 1.25,
      desc: 'Air dalam di balik batu karang, rumah gabus dan patin.'
    }
  ];

  // Times of day. Each period lasts PERIOD_SECONDS of real play and tints
  // the sky and water; species lists above decide who is active.
  var TIMES = [
    { id: 'pagi', name: 'Pagi', clock: '06:00', sky: ['#ffd9a0', '#ff9e7d', '#7fb2d9'], sun: 0.22 },
    { id: 'siang', name: 'Siang', clock: '12:00', sky: ['#bfe3ff', '#6fb1e8', '#2f7fc4'], sun: 0.5 },
    { id: 'sore', name: 'Sore', clock: '17:00', sky: ['#ffb36b', '#e86a6a', '#5d4a8a'], sun: 0.78 }
  ];
  var PERIOD_SECONDS = 75;

  // Bait. attract lists the species it tempts; biteFactor shortens the wait.
  var BAITS = [
    { id: 'cacing', name: 'Cacing Tanah', price: 0, owned: true, attract: ['mas', 'nila', 'mujair', 'lele'], biteFactor: 1.0, desc: 'Umpan dasar, semua ikan mau.' },
    { id: 'roti', name: 'Roti Tawar', price: 1500, owned: false, attract: ['mas', 'nila', 'mujair', 'gurame'], biteFactor: 0.85, desc: 'Lembut, cepat dilirik ikan mas.' },
    { id: 'jangkrik', name: 'Jangkrik', price: 3500, owned: false, attract: ['gurame', 'gabus', 'lele'], biteFactor: 0.8, desc: 'Bergerak-gerak, memancing pemburu.' },
    { id: 'pelet', name: 'Pelet Patin', price: 6000, owned: false, attract: ['patin', 'lele', 'gurame', 'gabus'], biteFactor: 0.7, desc: 'Wangi, untuk ikan besar air dalam.' }
  ];

  // Gear. A rod sets cast reach and line strength; a line sets the tension
  // cap; a reel sets how fast the fish is pulled in.
  var RODS = [
    { id: 'bambu', name: 'Joran Bambu', price: 0, owned: true, cast: 0.55, strength: 0.6, desc: 'Warisan kakek, lentur dan setia.' },
    { id: 'fiber', name: 'Joran Fiber', price: 12000, owned: false, cast: 0.78, strength: 0.8, desc: 'Lebih jauh, lebih kuat.' },
    { id: 'karbon', name: 'Joran Karbon', price: 30000, owned: false, cast: 1.0, strength: 1.0, desc: 'Ringan, jauh, nyaris tak terasa.' }
  ];
  var LINES = [
    { id: 'nilon', name: 'Tali Nilon', price: 0, owned: true, cap: 0.65, desc: 'Tali biasa, cepat putus kalau dipaksa.' },
    { id: 'pe', name: 'Tali PE', price: 9000, owned: false, cap: 0.85, desc: 'Kuat menahan tarikan ikan besar.' },
    { id: 'fluoro', name: 'Tali Fluorocarbon', price: 20000, owned: false, cap: 1.0, desc: 'Hampir tak terlihat di air, paling kuat.' }
  ];
  var REELS = [
    { id: 'kayu', name: 'Katrol Kayu', price: 0, owned: true, speed: 0.7, desc: 'Diputar pelan-pelan, sabar.' },
    { id: 'standar', name: 'Katrol Standar', price: 8000, owned: false, speed: 1.0, desc: 'Gulungan mantap untuk ikan sedang.' },
    { id: 'cepat', name: 'Katrol Cepat', price: 18000, owned: false, speed: 1.35, desc: 'Menarik ikan besar sebelum ia kabur.' }
  ];

  var START_COINS = 5000;

  function speciesById(id) {
    for (var i = 0; i < SPECIES.length; i++) if (SPECIES[i].id === id) return SPECIES[i];
    return null;
  }
  function spotById(id) {
    for (var i = 0; i < SPOTS.length; i++) if (SPOTS[i].id === id) return SPOTS[i];
    return SPOTS[0];
  }
  function find(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  return {
    SPECIES: SPECIES, SPOTS: SPOTS, TIMES: TIMES, PERIOD_SECONDS: PERIOD_SECONDS,
    BAITS: BAITS, RODS: RODS, LINES: LINES, REELS: REELS, START_COINS: START_COINS,
    speciesById: speciesById, spotById: spotById, find: find
  };
})();
