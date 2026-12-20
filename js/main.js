(() => {
  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');
  function tickClock() {
    const el = $('timtext');
    if (!el) return;
    const d = new Date();
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    el.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) + ' ' + months[d.getMonth()] + ', ' + d.getDate();
  }
  tickClock();
  setInterval(tickClock, 1000);

  // watched counter: every page load / tab open counts +1 (reloads and spam count too)
  function setViews(n) {
    const el = $('wxtext');
    if (el && Number.isFinite(Number(n))) el.textContent = Number(n).toLocaleString();
  }
  (async () => {
    try {
      const res = await fetch('/api/view', { cache: 'no-store' });
      if (!res.ok) throw new Error('view ' + res.status);
      setViews((await res.json()).views);
    } catch (e) {}
  })();

  // typing status line cycling bio / tag / time / watched
  const phrases = ['C++ dev', 'discord king', 'website maker', 'discord bot maker', 'unknown guy'];
  const slots = phrases.map((text) => ({ text, icon: $('bioico') }));
  const sty = $('sty');
  const icons = slots.map((s) => s.icon).filter(Boolean);
  let timer = null, cancelled = false;
  const wait = (ms) => new Promise((r) => { timer = setTimeout(r, ms); });
  const phraseFonts = ['f0', 'f1', 'f2', 'f3', 'f5'];
  function renderTyped(full, count, fontCls) {
    sty.className = 'wf ' + fontCls;
    sty.textContent = full.slice(0, count);
  }
  async function cycle() {
    let i = 0;
    while (!cancelled) {
      const slot = slots[i % slots.length];
      icons.forEach((el) => { el.classList.remove('on'); el.classList.add('out'); });
      if (slot.icon) { slot.icon.classList.remove('out'); slot.icon.classList.add('on'); }
      const full = slot.text;
      const fontCls = phraseFonts[i % phraseFonts.length];
      for (let c = 1; c <= full.length && !cancelled; c++) {
        renderTyped(full, c, fontCls);
        await wait(26);
      }
      await wait(1800);
      for (let c = full.length; c >= 0 && !cancelled; c--) {
        renderTyped(full, c, fontCls);
        await wait(10);
      }
      await wait(220);
      i++;
    }
  }

  // click to enter: sound + hello splash, then reveal card
  const enter = $('enter');
  const card = $('card');
  const bgm = $('bgm');
  if (bgm) bgm.volume = 0.35;
  // music player wiring (fish-style: play/pause, seek, volume)
  const mplay = $('mplay'), mseek = $('mseek'), mcur = $('mcur'), mrem = $('mrem'), mvol = $('mvol'), musicBox = $('music');
  const fmt = (s) => {
    if (!Number.isFinite(s)) return '0:00';
    s = Math.max(0, Math.floor(s));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };
  function setPlayUI(playing) {
    if (musicBox) musicBox.classList.toggle('paused', !playing);
    const pi = $('mplayico'), pa = $('mpauseico');
    if (pi) pi.style.display = playing ? 'none' : '';
    if (pa) pa.style.display = playing ? '' : 'none';
    if (mplay) mplay.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
  }
  if (bgm) {
    bgm.addEventListener('play', () => setPlayUI(true));
    bgm.addEventListener('pause', () => setPlayUI(false));
    bgm.addEventListener('loadedmetadata', () => { if (mrem) mrem.textContent = '-' + fmt(bgm.duration); });
    bgm.addEventListener('timeupdate', () => {
      if (mcur) mcur.textContent = fmt(bgm.currentTime);
      if (mrem) mrem.textContent = '-' + fmt((bgm.duration || 0) - bgm.currentTime);
      if (mseek && document.activeElement !== mseek && bgm.duration) mseek.value = String(Math.round((bgm.currentTime / bgm.duration) * 1000));
    });
  }
  if (mplay) mplay.addEventListener('click', () => {
    if (!bgm) return;
    if (bgm.paused) { const v = $('vid'); if (v) v.muted = true; bgm.play().catch(() => {}); } else bgm.pause();
  });
  if (mseek) mseek.addEventListener('input', () => {
    if (bgm && bgm.duration) bgm.currentTime = (Number(mseek.value) / 1000) * bgm.duration;
  });
  if (mvol) mvol.addEventListener('input', () => {
    if (!bgm) return;
    bgm.volume = Number(mvol.value) / 100;
    bgm.muted = Number(mvol.value) === 0;
  });
  const topvol = $('topvol');
  let lastVol = 0.9;
  function updateVolumeIcon() {
    const v = $('vid');
    const muted = !v || v.muted || v.volume === 0;
    const onEl = $('volOnIco'), offEl = $('volOffIco'), box = $('kdvol');
    if (onEl) onEl.style.display = muted ? 'none' : '';
    if (offEl) offEl.style.display = muted ? '' : 'none';
    if (box) box.classList.toggle('off', muted);
  }
  const volicon = $('volicon');
  if (volicon) {
    volicon.addEventListener('click', (e) => {
      e.stopPropagation();
      const v = $('vid');
      if (!v) return;
      if (v.muted || v.volume === 0) {
        v.volume = lastVol || 0.9;
        if (topvol) topvol.value = String(Math.round(v.volume * 100));
        v.muted = false;
        v.play().catch(() => {});
      } else {
        lastVol = v.volume;
        v.muted = true;
      }
      updateVolumeIcon();
    });
  }
  if (topvol) {
    topvol.addEventListener('input', () => {
      const v = $('vid');
      if (!v) return;
      const val = Number(topvol.value) / 100;
      v.volume = val;
      if (val > 0) lastVol = val;
      if (entered) v.muted = val === 0;
      updateVolumeIcon();
    });
  }
  const vidEl = $('vid');
  if (vidEl) vidEl.addEventListener('volumechange', updateVolumeIcon);
  if (vidEl) {
    // before enter: play the edit muted (blurred by CSS), never with sound
    vidEl.muted = true;
    const playMuted = () => { if (!entered) { vidEl.muted = true; if (vidEl.paused) vidEl.play().catch(() => {}); } };
    vidEl.addEventListener('loadeddata', playMuted);
    vidEl.addEventListener('play', () => { if (!entered) vidEl.muted = true; });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && vidEl.paused) {
        if (entered) vidEl.play().catch(() => {});
        else playMuted();
      }
    });
    const resumeVid = () => {
      if (entered) { if (vidEl.paused) vidEl.play().catch(() => {}); }
      else playMuted();
    };
    document.addEventListener('pointermove', resumeVid, { passive: true });
    document.addEventListener('pointerdown', resumeVid, { passive: true });
  }
  updateVolumeIcon();
  let entered = false;
  function doEnter() {
    if (entered) return;
    entered = true;
    document.body.classList.add('kd-entered');
    const vid = $('vid');
    const tv = $('topvol');
    if (vid) {
      try { vid.currentTime = 0; } catch (e) {}
      vid.volume = tv ? Number(tv.value) / 100 : 0.9;
      if (vid.volume > 0) lastVol = vid.volume;
      vid.muted = vid.volume === 0;
      vid.play().catch(() => {});
    }
    updateVolumeIcon();
    if (enter) enter.classList.add('gone');
    if (card) card.classList.remove('hide');
    cycle();
    setTimeout(() => { if (enter) enter.remove(); }, 700);
  }
  let uiHidden = false;
  document.addEventListener('click', (e) => {
    if (!entered) return;
    if (e.target.closest('#card, #kdvol, #kdviews, a, button, input, #enter')) return;
    uiHidden = !uiHidden;
    if (card) card.classList.toggle('kd-hidden', uiHidden);
    document.body.classList.toggle('kd-focus', uiHidden);
    const hint = $('kdhint');
    if (hint) hint.classList.toggle('show', uiHidden);
  });
  if (enter) {
    enter.addEventListener('click', doEnter);
    document.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') doEnter(); });
    if (new URLSearchParams(location.search).has('enter')) setTimeout(doEnter, 60);
  } else {
    if (card) card.classList.remove('hide');
    cycle();
  }
})();
