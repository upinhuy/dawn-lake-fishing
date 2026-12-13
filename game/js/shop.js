/* Danau Pagi — shop and catch log. One job: the panels beside the water —
   what the day was worth, and what the coins buy. It never draws the lake. */
'use strict';

var DAWN_LAKE_SHOP = (function () {
  var DATA = DAWN_LAKE_DATA;
  var AUDIO = DAWN_LAKE_AUDIO;
  var MECH = DAWN_LAKE_MECHANICS;

  var state = null;
  var activeTab = 'bait';

  function money(n) { return 'Rp ' + n.toLocaleString('id-ID'); }

  function renderLog() {
    var list = document.getElementById('catch-log');
    if (!state) return;
    list.innerHTML = '';
    if (state.catches.length === 0) {
      var empty = document.createElement('li');
      empty.className = 'log-empty';
      empty.textContent = 'Belum ada tangkapan. Lempar kailmu!';
      list.appendChild(empty);
    } else {
      state.catches.forEach(function (c) {
        var li = document.createElement('li');
        if (state.biggest === c) li.className = 'log-big';
        li.textContent = c.species + ' ' + MECH.formatKg(c.weight) + ' — ' +
          money(c.value) + ' (' + c.time + ', ' + c.spot + ')';
        list.appendChild(li);
      });
    }
    document.getElementById('day-value').textContent = money(state.dayValue);
    document.getElementById('day-biggest').textContent = state.biggest
      ? state.biggest.species + ' ' + MECH.formatKg(state.biggest.weight)
      : '—';
    document.getElementById('hud-catches').textContent =
      state.totalCatches + ' ekor';
    document.getElementById('hud-weight').textContent =
      MECH.formatKg(state.dayWeight);
  }

  function shopItems(tab) {
    if (tab === 'bait') return DATA.BAITS;
    if (tab === 'rod') return DATA.RODS;
    if (tab === 'line') return DATA.LINES;
    return DATA.REELS;
  }

  function equippedId(tab) {
    if (tab === 'bait') return state.baitId;
    if (tab === 'rod') return state.rodId;
    if (tab === 'line') return state.lineId;
    return state.reelId;
  }

  function equip(tab, id) {
    if (tab === 'bait') state.baitId = id;
    if (tab === 'rod') state.rodId = id;
    if (tab === 'line') state.lineId = id;
    if (tab === 'reel') state.reelId = id;
  }

  function renderShop() {
    var list = document.getElementById('shop-list');
    if (!state) return;
    list.innerHTML = '';
    var items = shopItems(activeTab);
    var current = equippedId(activeTab);
    items.forEach(function (item) {
      var li = document.createElement('li');
      var info = document.createElement('span');
      info.innerHTML = '<strong>' + item.name + '</strong>' +
        '<span class="shop-desc">' + item.desc + '</span>';
      li.appendChild(info);
      var btn = document.createElement('button');
      btn.type = 'button';
      if (item.id === current) {
        btn.textContent = 'Dipakai';
        btn.className = 'owned';
        btn.disabled = true;
      } else if (item.owned) {
        btn.textContent = 'Pakai';
        btn.addEventListener('click', function () {
          equip(activeTab, item.id);
          AUDIO.click();
          renderShop();
          renderHud();
        });
      } else {
        btn.textContent = 'Beli ' + money(item.price);
        btn.disabled = state.coins < item.price;
        btn.addEventListener('click', function () {
          if (state.coins < item.price) return;
          state.coins -= item.price;
          item.owned = true;
          equip(activeTab, item.id);
          AUDIO.coin();
          renderShop();
          renderHud();
        });
      }
      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  function renderHud() {
    if (!state) return;
    document.getElementById('hud-time').textContent =
      state.period.name + ' · ' + state.period.clock;
    document.getElementById('hud-spot').textContent = state.spot.name;
    document.getElementById('hud-coins').textContent = money(state.coins);
    document.getElementById('hud-rod').textContent =
      DATA.find(DATA.RODS, state.rodId).name.replace('Joran ', '');
    renderLog();
  }

  function init(gameState) {
    state = gameState;
    var tabs = document.querySelectorAll('.shop-tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        activeTab = tab.getAttribute('data-tab');
        AUDIO.click();
        renderShop();
      });
    });
    renderShop();
    renderHud();
  }

  return { init: init, renderShop: renderShop, renderLog: renderLog, renderHud: renderHud };
})();
