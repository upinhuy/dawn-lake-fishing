/* Danau Pagi — rendering. One job: draw the lake, the sky, the angler, the
   line, the bobber and every fish species on the canvas. No game logic here. */
'use strict';

var DAWN_LAKE_RENDER = (function () {
  var W = 880, H = 620;
  var WATER_TOP = 215;
  var ROD_TIP = { x: 168, y: 168 };
  var PIER_X = 150;

  function lerp(a, b, t) { return a + (b - a) * t; }

  function hexRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function shade(hex, f) {
    var c = hexRgb(hex);
    return 'rgb(' + Math.round(c.r * f) + ',' + Math.round(c.g * f) + ',' + Math.round(c.b * f) + ')';
  }

  function drawSky(ctx, period, t) {
    var g = ctx.createLinearGradient(0, 0, 0, WATER_TOP);
    g.addColorStop(0, period.sky[0]);
    g.addColorStop(0.55, period.sky[1]);
    g.addColorStop(1, period.sky[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, WATER_TOP + 2);
    // Sun low on the horizon at dawn and dusk, high at noon.
    var sunX = W * period.sun;
    var sunY = period.id === 'siang' ? 52 : 150;
    var sg = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 70);
    sg.addColorStop(0, 'rgba(255,246,200,0.95)');
    sg.addColorStop(0.35, 'rgba(255,220,140,0.55)');
    sg.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(sunX - 75, sunY - 75, 150, 150);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
    ctx.fill();
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (var i = 0; i < 4; i++) {
      var cx = ((i * 263 + t * (6 + i * 2)) % (W + 220)) - 110;
      var cy = 34 + i * 34;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 52, 13, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, cy + 5, 38, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Far shore: green hills and a line of trees.
    ctx.fillStyle = '#3d6b4a';
    ctx.beginPath();
    ctx.moveTo(0, WATER_TOP);
    ctx.quadraticCurveTo(W * 0.25, WATER_TOP - 62, W * 0.5, WATER_TOP - 18);
    ctx.quadraticCurveTo(W * 0.78, WATER_TOP - 52, W, WATER_TOP - 12);
    ctx.lineTo(W, WATER_TOP);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2c5236';
    for (var tx = 8; tx < W; tx += 34) {
      var th = 14 + ((tx * 7) % 13);
      ctx.beginPath();
      ctx.moveTo(tx, WATER_TOP - 6);
      ctx.lineTo(tx + 9, WATER_TOP - 6 - th);
      ctx.lineTo(tx + 18, WATER_TOP - 6);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawWater(ctx, period, t) {
    var deep = period.id === 'siang' ? '#2f7fc4' : period.id === 'pagi' ? '#4a7d8c' : '#5d4a8a';
    var shallow = period.id === 'siang' ? '#7cc4e8' : period.id === 'pagi' ? '#8fb8a8' : '#c98a6a';
    var g = ctx.createLinearGradient(0, WATER_TOP, 0, H);
    g.addColorStop(0, shallow);
    g.addColorStop(0.35, deep);
    g.addColorStop(1, '#0d2436');
    ctx.fillStyle = g;
    ctx.fillRect(0, WATER_TOP, W, H - WATER_TOP);
    // Moving wave lines and sun glitter.
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    for (var r = 0; r < 9; r++) {
      var y = WATER_TOP + 26 + r * 42;
      ctx.beginPath();
      for (var x = 0; x <= W; x += 16) {
        var yy = y + Math.sin(x * 0.02 + t * 1.4 + r * 1.7) * 3.2;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,240,180,0.35)';
    for (var s = 0; s < 26; s++) {
      var sx = ((s * 173 + t * 12) % (W + 60)) - 30;
      var sy = WATER_TOP + 14 + ((s * 61) % 340);
      ctx.fillRect(sx, sy + Math.sin(t * 2 + s) * 2, 14, 2);
    }
  }

  function drawSpotScenery(ctx, spotId, t) {
    if (spotId === 'teratai') {
      // Lotus leaves and one pink flower floating on the water.
      for (var i = 0; i < 7; i++) {
        var lx = 560 + i * 42 + Math.sin(t * 0.6 + i) * 4;
        var ly = 300 + (i % 3) * 66;
        ctx.fillStyle = '#3f8f4f';
        ctx.beginPath();
        ctx.ellipse(lx, ly, 26, 12, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#57a866';
        ctx.beginPath();
        ctx.ellipse(lx - 6, ly - 3, 14, 6, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f2a0c0';
      ctx.beginPath();
      ctx.arc(700, 392, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.arc(700, 392, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (spotId === 'karang') {
      ctx.fillStyle = '#6d6a63';
      ctx.beginPath();
      ctx.moveTo(640, WATER_TOP + 4);
      ctx.lineTo(700, WATER_TOP - 34);
      ctx.lineTo(760, WATER_TOP + 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#55524c';
      ctx.beginPath();
      ctx.moveTo(760, WATER_TOP + 4);
      ctx.lineTo(812, WATER_TOP - 18);
      ctx.lineTo(860, WATER_TOP + 4);
      ctx.closePath();
      ctx.fill();
    }
    // Reeds at the right edge, every spot.
    ctx.strokeStyle = '#2f6b3a';
    ctx.lineWidth = 3;
    for (var r = 0; r < 6; r++) {
      var rx = 836 + r * 8;
      var sway = Math.sin(t * 1.1 + r) * 4;
      ctx.beginPath();
      ctx.moveTo(rx, H);
      ctx.quadraticCurveTo(rx + sway, H - 60, rx + sway * 2, H - 110 - (r % 3) * 14);
      ctx.stroke();
    }
  }

  function drawPierAndAngler(ctx, tension, t) {
    // Bamboo pier from the left bank.
    ctx.fillStyle = '#8a6a3c';
    ctx.fillRect(0, WATER_TOP + 46, PIER_X + 30, 10);
    ctx.fillStyle = '#6b4f2a';
    for (var p = 12; p < PIER_X + 30; p += 34) ctx.fillRect(p, WATER_TOP + 56, 8, 44);
    // Angler: simple silhouette in a conical hat, holding the rod.
    var ax = 118, ay = WATER_TOP + 46;
    var bob = Math.sin(t * 1.8) * 1.5;
    ctx.fillStyle = '#24382c';
    ctx.beginPath(); ctx.arc(ax, ay - 62 + bob, 11, 0, Math.PI * 2); ctx.fill(); // head
    ctx.fillStyle = '#d9b64a';
    ctx.beginPath(); // conical hat
    ctx.moveTo(ax - 16, ay - 68 + bob);
    ctx.lineTo(ax, ay - 84 + bob);
    ctx.lineTo(ax + 16, ay - 68 + bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a5a44';
    ctx.fillRect(ax - 11, ay - 52 + bob, 22, 34); // body
    ctx.strokeStyle = '#24382c';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(ax + 8, ay - 44 + bob); ctx.lineTo(ax + 26, ay - 18 + bob); ctx.stroke(); // arm
    ctx.beginPath(); ctx.moveTo(ax - 8, ay - 18); ctx.lineTo(ax - 12, ay); ctx.stroke(); // legs
    ctx.beginPath(); ctx.moveTo(ax + 6, ay - 18); ctx.lineTo(ax + 12, ay); ctx.stroke();
    // Rod: bends more as tension rises.
    var bend = tension * 46;
    var tipX = ROD_TIP.x, tipY = ROD_TIP.y + bend * 0.4;
    ctx.strokeStyle = '#5a3d1e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ax + 24, ay - 20 + bob);
    ctx.quadraticCurveTo(120, 190, tipX, tipY);
    ctx.stroke();
    return { x: tipX, y: tipY };
  }

  function drawLine(ctx, tip, bobber, tension) {
    if (!bobber) return;
    var sag = lerp(26, 2, tension);
    var mx = (tip.x + bobber.x) / 2;
    var my = Math.min(tip.y, bobber.y) - sag + Math.abs(bobber.x - tip.x) * 0.02;
    ctx.strokeStyle = tension > 0.8 ? '#ff5a3c' : 'rgba(240,240,220,0.9)';
    ctx.lineWidth = tension > 0.8 ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(mx, my, bobber.x, bobber.y);
    ctx.stroke();
  }

  function drawBobber(ctx, bobber, phase, t) {
    if (!bobber) return;
    var dip = phase === 'bite' ? 14 : phase === 'nibble' ? 5 + Math.sin(t * 22) * 2 : 0;
    var y = bobber.y + dip;
    // Ripple rings around the bobber.
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.5;
    for (var i = 0; i < 2; i++) {
      var rr = 10 + ((t * 26 + i * 14) % 28);
      ctx.beginPath();
      ctx.ellipse(bobber.x, y + 4, rr, rr * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#e23b2e';
    ctx.beginPath(); ctx.arc(bobber.x, y - 6, 7, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f5f0dc';
    ctx.beginPath(); ctx.arc(bobber.x, y + 1, 7, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#222';
    ctx.fillRect(bobber.x - 1, y - 16, 2, 10);
    if (phase === 'bite') {
      ctx.fillStyle = '#ffe066';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('STRIKE! Tekan SPASI!', bobber.x, y - 34);
    }
  }

  function drawFishShape(ctx, species, x, y, len, facing, t, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.translate(x, y);
    ctx.scale(facing, 1);
    var wiggle = Math.sin(t * 6 + x * 0.05) * 0.06;
    ctx.rotate(wiggle);
    var h = len * 0.34;
    // Tail.
    ctx.fillStyle = shade(species.fin, 1);
    ctx.beginPath();
    ctx.moveTo(-len * 0.42, 0);
    if (species.shape === 'patin' || species.shape === 'snakehead') {
      ctx.lineTo(-len * 0.66, -h * 0.7);
      ctx.lineTo(-len * 0.58, 0);
      ctx.lineTo(-len * 0.66, h * 0.7);
    } else {
      ctx.lineTo(-len * 0.62, -h * 0.85);
      ctx.lineTo(-len * 0.62, h * 0.85);
    }
    ctx.closePath();
    ctx.fill();
    // Body.
    ctx.fillStyle = species.body;
    ctx.beginPath();
    ctx.ellipse(0, 0, len * 0.46, h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = species.belly;
    ctx.beginPath();
    ctx.ellipse(2, h * 0.32, len * 0.38, h * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    // Species marks.
    if (species.shape === 'carp') {
      ctx.strokeStyle = 'rgba(120,70,10,0.5)';
      ctx.lineWidth = 1;
      for (var s = -2; s <= 2; s++) {
        ctx.beginPath();
        ctx.arc(s * len * 0.12, -h * 0.1, len * 0.09, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (species.shape === 'tilapia') {
      ctx.strokeStyle = 'rgba(30,40,45,0.55)';
      ctx.lineWidth = 3;
      for (var b = -1; b <= 2; b++) {
        ctx.beginPath();
        ctx.moveTo(b * len * 0.16, -h * 0.8);
        ctx.lineTo(b * len * 0.16, h * 0.8);
        ctx.stroke();
      }
    } else if (species.shape === 'gourami') {
      ctx.strokeStyle = species.fin;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.5);
      ctx.quadraticCurveTo(len * 0.1, h * 1.5, len * 0.05, h * 2.0);
      ctx.stroke();
      ctx.fillStyle = species.fin;
      ctx.beginPath();
      ctx.moveTo(-len * 0.1, -h * 0.7);
      ctx.lineTo(len * 0.15, -h * 0.95);
      ctx.lineTo(len * 0.28, -h * 0.55);
      ctx.closePath();
      ctx.fill();
    } else if (species.shape === 'catfish') {
      ctx.strokeStyle = '#ddd';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(len * 0.42, -h * 0.2);
      ctx.quadraticCurveTo(len * 0.72, -h * 0.7, len * 0.8, -h * 0.5);
      ctx.moveTo(len * 0.42, h * 0.2);
      ctx.quadraticCurveTo(len * 0.72, h * 0.7, len * 0.8, h * 0.5);
      ctx.stroke();
    } else if (species.shape === 'snakehead') {
      ctx.fillStyle = 'rgba(40,50,25,0.5)';
      for (var m = 0; m < 4; m++) {
        ctx.beginPath();
        ctx.ellipse(-len * 0.2 + m * len * 0.14, 0, len * 0.06, h * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Dorsal fin.
    ctx.fillStyle = shade(species.fin, 0.9);
    ctx.beginPath();
    ctx.moveTo(-len * 0.18, -h * 0.85);
    ctx.lineTo(len * 0.08, -h * 1.15);
    ctx.lineTo(len * 0.26, -h * 0.8);
    ctx.closePath();
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(len * 0.32, -h * 0.25, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(len * 0.33, -h * 0.25, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawAmbientFish(ctx, fishList, t) {
    for (var i = 0; i < fishList.length; i++) {
      var f = fishList[i];
      drawFishShape(ctx, f.species, f.x, f.y, f.len, f.facing, t, 0.5);
    }
  }

  function drawHookedFish(ctx, hooked, bobber, t) {
    if (!hooked || !bobber) return;
    var fx = bobber.x + Math.sin(t * 9) * 8;
    var fy = bobber.y + 16 + Math.sin(t * 7) * 4;
    // Splash rings where the fish fights at the surface.
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2;
    for (var i = 0; i < 3; i++) {
      var rr = 8 + ((t * 40 + i * 12) % 30);
      ctx.beginPath();
      ctx.ellipse(fx, fy + 4, rr, rr * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawFishShape(ctx, hooked.species, fx, fy, hooked.len, hooked.facing, t, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(hooked.species.name + ' melawan!', fx, fy - 34);
  }

  function drawRipples(ctx, ripples, t) {
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.5;
    for (var i = 0; i < ripples.length; i++) {
      var r = ripples[i];
      var age = (t - r.born) * 30;
      if (age < 0 || age > 46) continue;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, age, age * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawScene(ctx, state, t) {
    ctx.clearRect(0, 0, W, H);
    drawSky(ctx, state.period, t);
    drawWater(ctx, state.period, t);
    drawSpotScenery(ctx, state.spotId, t);
    drawAmbientFish(ctx, state.ambientFish, t);
    var tip = drawPierAndAngler(ctx, state.tension, t);
    state.rodTip = tip;
    drawLine(ctx, tip, state.bobber, state.tension);
    drawBobber(ctx, state.bobber, state.phase, t);
    if (state.phase === 'fight') {
      drawHookedFish(ctx, state.hookedFish, state.bobber, t);
    }
    drawRipples(ctx, state.ripples, t);
    // Idle prompt on the water.
    if (state.phase === 'idle') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = 'italic 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Klik air untuk melempar kail — ' + state.spot.name, W / 2 + 60, WATER_TOP + 120);
    }
  }

  return {
    W: W, H: H, WATER_TOP: WATER_TOP,
    drawScene: drawScene, drawFishShape: drawFishShape
  };
})();
