// Animated tab title (types @Kevin in and out) + animated custom favicon
(() => {
  const full = '@Kevin', min = 2;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  (async () => {
    for (;;) {
      for (let i = min; i <= full.length; i++) { document.title = full.slice(0, i); await wait(170); }
      await wait(2200);
      for (let i = full.length - 1; i >= min; i--) { document.title = full.slice(0, i); await wait(120); }
      await wait(500);
    }
  })();
  const link = document.getElementById('kdicon');
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  if (!link || !g.roundRect || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function draw(t) {
    const a = t / 1400, x = 32 + Math.cos(a) * 32, y = 32 + Math.sin(a) * 32;
    const gr = g.createLinearGradient(64 - x, 64 - y, x, y);
    gr.addColorStop(0, '#7cf2c9'); gr.addColorStop(1, '#5b3df5');
    g.clearRect(0, 0, 64, 64);
    g.beginPath(); g.roundRect(0, 0, 64, 64, 16);
    g.fillStyle = gr; g.fill();
    const s = g.createLinearGradient(0, 0, 0, 64);
    s.addColorStop(0, 'rgba(255,255,255,.55)'); s.addColorStop(.5, 'rgba(255,255,255,0)');
    g.fillStyle = s; g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(20, 15); g.lineTo(20, 49); g.moveTo(21, 33); g.lineTo(42, 15); g.moveTo(25, 29); g.lineTo(43, 49); g.stroke();
    link.type = 'image/png';
    link.href = c.toDataURL('image/png');
  }
  setInterval(() => draw(performance.now()), 140);
})();
