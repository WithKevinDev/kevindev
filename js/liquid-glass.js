// Liquid glass: refraction map for the card edge (Chromium) + cursor-driven light (all browsers)
(() => {
  const card = document.getElementById('card');
  if (!card) return;
  const f = document.getElementById('kdLiquid'), img = document.getElementById('kdMap');
  const chromium = !!(navigator.userAgentData && navigator.userAgentData.brands && navigator.userAgentData.brands.some((b) => /Chromium/i.test(b.brand)));
  function build() {
    const w = card.offsetWidth, h = card.offsetHeight;
    if (!w || !h || !f || !img) return;
    const rad = parseFloat(getComputedStyle(card).borderTopLeftRadius) || 30, B = Math.min(40, rad * 1.3);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, hw = w / 2, hh = h / 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = x + .5 - hw, py = y + .5 - hh, qx = Math.abs(px) - (hw - rad), qy = Math.abs(py) - (hh - rad);
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy);
      const dist = rad - (len + Math.min(Math.max(qx, qy), 0));
      let r = 128, gg = 128;
      if (dist < B) {
        const t = Math.max(dist, 0) / B, m = Math.pow(1 - t, 2.2);
        let nx, ny;
        if (len > 0) { nx = Math.sign(px) * ox / len; ny = Math.sign(py) * oy / len; }
        else if (qx > qy) { nx = Math.sign(px); ny = 0; }
        else { nx = 0; ny = Math.sign(py); }
        r = 128 - nx * m * 127; gg = 128 - ny * m * 127;
      }
      const i = (y * w + x) * 4; d[i] = r; d[i + 1] = gg; d[i + 2] = 128; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    const url = c.toDataURL();
    [['x', 0], ['y', 0], ['width', w], ['height', h]].forEach(([k, v]) => { f.setAttribute(k, v); img.setAttribute(k, v); });
    img.setAttribute('href', url);
    img.setAttributeNS('http://www.w3.org/1999/xlink', 'href', url);
    document.documentElement.classList.add('kd-refract');
  }
  if (chromium && window.ResizeObserver) {
    let t = 0;
    new ResizeObserver(() => { cancelAnimationFrame(t); t = requestAnimationFrame(build); }).observe(card);
    build();
  }
  if (window.matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      card.style.setProperty('--lang', (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI + 90).toFixed(0));
      if (document.body.classList.contains('kd-entered') && r.width > 0 && r.height > 0) {
        const rx = (e.clientX - r.left) / r.width - 0.5;
        const ry = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(950px) rotateX(' + (-ry * 8).toFixed(2) + 'deg) rotateY(' + (rx * 10).toFixed(2) + 'deg)';
      }
      const btn = e.target && e.target.closest ? e.target.closest('a.ico') : null;
      if (btn) {
        const br = btn.getBoundingClientRect();
        btn.style.setProperty('--mx', (e.clientX - br.left) + 'px');
        btn.style.setProperty('--my', (e.clientY - br.top) + 'px');
      }
    }, { passive: true });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  }
})();
