/* Opening screen "Diamond Dust": gold glints swirl in and settle into the shop logo. */
window.SGDust = function (cv, stillOpen) {
  var x = cv.getContext('2d'), logo = new Image(), W, H, D, LW, LH, LX, LY, P = [], t0 = null, seed = 7;
  var rnd = function () { return (seed = (seed * 16807) % 2147483647) / 2147483647; };
  var seg = function (t, a, b) { return Math.max(0, Math.min(1, (t - a) / (b - a))); };
  var io = function (k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  var out = function (k) { return 1 - Math.pow(1 - k, 3); };
  function layer(w, h) {
    var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * D)); c.height = Math.max(1, Math.round(h * D));
    var g = c.getContext('2d'); g.scale(D, D); return [c, g];
  }
  function size() {
    D = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight;
    cv.width = W * D; cv.height = H * D; x.setTransform(D, 0, 0, D, 0, 0);
    LW = Math.min(W * .82, 560, H * .9); LH = LW * logo.height / logo.width; LX = (W - LW) / 2; LY = (H - LH) / 2;
    var l = layer(LW, LH), c = l[0], g = l[1]; g.drawImage(logo, 0, 0, LW, LH);
    var d = g.getImageData(0, 0, c.width, c.height).data, step = Math.max(2, Math.round(2.6 * D)); P = [];
    for (var j = 0; j < c.height; j += step) for (var i = 0; i < c.width; i += step) {
      if (d[(j * c.width + i) * 4 + 3] <= 110) continue;
      var a = rnd() * 6.283, r = Math.max(W, H) * (.25 + rnd() * .55);
      P.push({ tx: LX + i / D, ty: LY + j / D, a: a, r: r, d: rnd() * .9 + (i / c.width) * .55, s: .9 + rnd() * 1.5, p: rnd() * 6.283, c: rnd() < .12 ? '#fff6d6' : rnd() < .5 ? '#e6cd91' : '#b08a4a' });
    }
    if (P.length > 5200) { var n = Math.ceil(P.length / 5200); P = P.filter(function (_, k) { return k % n === 0; }); }
  }
  function shine(k) {
    if (k <= 0 || k >= 1) return;
    var l = layer(LW, LH), c = l[0], g = l[1]; g.drawImage(logo, 0, 0, LW, LH); g.globalCompositeOperation = 'source-in';
    var p = -LW * .4 + k * LW * 1.8, gr = g.createLinearGradient(p - 70, 0, p + 70, LH * .35);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,250,225,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, LW, LH); x.drawImage(c, LX, LY, LW, LH);
  }
  function draw(t) {
    var real = io(seg(t, 3.25, 4.1));
    var bg = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * .6);
    bg.addColorStop(0, '#17130e'); bg.addColorStop(1, '#090807'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.save(); x.globalCompositeOperation = 'lighter';
    for (var n = 0; n < P.length; n++) {
      var q = P[n], k = io(seg(t, q.d * .8, q.d * .8 + 2)), spin = (1 - k) * 3.6,
        px = q.tx + Math.cos(q.a + spin) * q.r * (1 - k), py = q.ty + Math.sin(q.a + spin) * q.r * (1 - k) * .6,
        tw = .65 + .35 * Math.sin(t * 7 + q.p);
      x.globalAlpha = (.15 + .85 * out(seg(t, 0, .7))) * tw * (1 - real * .92); x.fillStyle = q.c; x.fillRect(px, py, q.s, q.s);
      if (q.c === '#fff6d6' && tw > .93) { x.globalAlpha *= .7; x.fillRect(px - 4, py + q.s / 2 - .4, 8 + q.s, .8); x.fillRect(px + q.s / 2 - .4, py - 4, .8, 8 + q.s); }
    }
    x.restore();
    x.globalAlpha = real; x.drawImage(logo, LX, LY, LW, LH); x.globalAlpha = 1;
    shine(io(seg(t, 4, 5.2)));
    x.save(); x.globalAlpha = io(seg(t, 3.9, 4.7)); x.fillStyle = '#cdb179'; x.textAlign = 'center';
    x.font = '400 ' + Math.max(11, LW * .026) + 'px Cinzel,serif';
    x.fillText('TRUSTED NAME SINCE 1937'.split('').join('\u200a\u200a'), W / 2, LY + LH + 46); x.restore();
  }
  function loop(now) {
    if (!stillOpen()) return;
    if (t0 === null) t0 = now;
    draw(Math.min((now - t0) / 1000, 5.4)); requestAnimationFrame(loop);
  }
  logo.onload = function () { size(); window.addEventListener('resize', function () { if (stillOpen()) size(); }); requestAnimationFrame(loop); };
  logo.src = 'img/logo-gold.png';
};
