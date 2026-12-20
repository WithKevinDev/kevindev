// Animated tab title: types @Kevin in and out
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
})();
