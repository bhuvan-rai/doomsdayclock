(function () {
  'use strict';

  // ---------------------------------------------------------------
  // Config
  // ---------------------------------------------------------------
  const RELEASE = new Date('2026-12-18T00:00:00');
  const ANNOUNCED = new Date('2024-07-27T00:00:00');

  const REGIONS = [
    { code: 'UK', name: 'United Kingdom', date: '2026-12-16T00:00:00' },
    { code: 'KR', name: 'South Korea', date: '2026-12-16T00:00:00' },
    { code: 'IN', name: 'India', date: '2026-12-17T00:00:00' },
    { code: 'US', name: 'United States', date: '2026-12-18T00:00:00' },
    { code: 'JP', name: 'Japan', date: '2026-12-18T00:00:00' },
    { code: 'ES', name: 'Spain', date: '2026-12-17T00:00:00' }
  ];

  const MILESTONES = [
    {
      date: '2024-07-27',
      title: 'Robert Downey Jr. returns as Doctor Doom',
      text: 'Announced at San Diego Comic-Con with the line "New mask, same task."'
    },
    {
      date: '2025-03-26',
      title: 'The cast reveal livestream',
      text: 'Marvel named the cast one chair at a time over almost six hours.'
    },
    {
      date: '2025-12-23',
      title: 'First teaser trailer',
      text: 'Chris Evans returns as Steve Rogers in the first look.'
    },
    {
      date: '2026-07-20',
      title: 'First full trailer and tickets',
      text: 'The official trailer drops. Infinity Vision tickets go on sale.'
    },
    {
      date: '2026-11-23',
      title: 'Final trailer',
      text: 'The last trailer lands before the end.'
    },
    {
      date: '2026-12-14',
      title: 'World premiere',
      text: 'The cast walks the red carpet in Los Angeles.'
    },
    {
      date: '2026-12-18',
      title: 'Avengers: Doomsday releases',
      text: 'Only in theatres. The end begins.'
    }
  ];

  // ---------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------
  const $ = function (sel) { return document.querySelector(sel); };
  const $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  const pad = function (n) { return String(n).padStart(2, '0'); };

  const reducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function prettyDate(date) {
    return date.getDate() + ' ' + MONTHS[date.getMonth()] + ' ' + date.getFullYear();
  }

  function startOfDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function daysUntil(target, now) {
    const ms = startOfDay(target) - startOfDay(now);
    return Math.ceil(ms / 86400000);
  }

  // Briefly pop a number when it changes.
  let lastSeconds = null;
  function setValue(id, text) {
    const el = document.getElementById(id);
    if (!el || el.textContent === text) return;
    el.textContent = text;
    if (!reducedMotion && el.classList) {
      el.classList.remove('pop');
      // Force a reflow so the animation can restart.
      void el.offsetWidth;
      el.classList.add('pop');
    }
  }

  // ---------------------------------------------------------------
  // Core timer
  // ---------------------------------------------------------------
  let progressTrack = null;
  let progressFill = null;

  function updateTimer() {
    const now = new Date();
    const diff = RELEASE - now;

    if (!progressFill) progressFill = $('#progress-fill');

    // Hero numbers
    if (diff <= 0) {
      setValue('days-left', '00');
      setValue('hours-left', '00');
      setValue('minutes-left', '00');
      setValue('seconds-left', '00');

      const rel = $('#released');
      if (rel) rel.hidden = false;

      const fill = $('#progress-fill');
      if (fill) fill.style.width = '100%';
      const percent = $('#progress-percent');
      if (percent) percent.textContent = '100%';
      const elapsedOut = $('#seconds-elapsed');
      const remainingOut = $('#seconds-remaining');
      if (elapsedOut) elapsedOut.textContent = Math.floor((now - ANNOUNCED) / 1000).toLocaleString();
      if (remainingOut) remainingOut.textContent = '0';
      const track = $('#progress-track');
      if (track) track.setAttribute('aria-valuenow', '100');
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    setValue('days-left', pad(days));
    setValue('hours-left', pad(hours));
    setValue('minutes-left', pad(mins));
    setValue('seconds-left', pad(secs));

    // Progress bar (announcement -> release)
    const totalWait = RELEASE - ANNOUNCED;
    const done = Math.min(Math.max(now - ANNOUNCED, 0), totalWait);
    const pct = (done / totalWait) * 100;

    if (!progressFill) progressFill = $('#progress-fill');
    if (progressFill) progressFill.style.width = pct.toFixed(4) + '%';

    const percent = $('#progress-percent');
    if (percent) percent.textContent = Math.floor(pct) + '%';

    const elapsedOut = $('#seconds-elapsed');
    const remainingOut = $('#seconds-remaining');
    if (elapsedOut) elapsedOut.textContent = Math.floor(done / 1000).toLocaleString();
    if (remainingOut) remainingOut.textContent = Math.floor(diff / 1000).toLocaleString();

    const track = $('#progress-track');
    if (track) track.setAttribute('aria-valuenow', String(Math.floor(pct)));

    // Subtle tick on the seconds colon
    if (lastSeconds !== secs) {
      lastSeconds = secs;
      const seps = $$('.sep');
      seps.forEach(function (sep) {
        sep.classList.remove('blink');
        void sep.offsetWidth;
        sep.classList.add('blink');
      });
    }
  }

  // ---------------------------------------------------------------
  // Regional cards
  // ---------------------------------------------------------------
  function renderRegions() {
    const wrap = $('#regions');
    if (!wrap) return;

    const now = new Date();
    wrap.innerHTML = '';

    REGIONS.forEach(function (region) {
      const target = new Date(region.date);
      const left = daysUntil(target, now);

      const card = document.createElement('article');
      card.className = 'region-card' + (left <= 0 ? ' is-now' : '');

      const code = document.createElement('div');
      code.className = 'region-code';
      code.textContent = region.code;

      const name = document.createElement('div');
      name.className = 'region-name';
      name.textContent = region.name;

      const date = document.createElement('div');
      date.className = 'region-date';
      date.textContent = prettyDate(target);

      const status = document.createElement('div');
      status.className = 'region-status';
      if (left > 1) status.textContent = 'IN ' + left + ' DAYS';
      else if (left === 1) status.textContent = 'TOMORROW';
      else if (left === 0) status.textContent = 'TODAY';
      else status.textContent = 'NOW SHOWING';

      card.appendChild(code);
      card.appendChild(name);
      card.appendChild(date);
      card.appendChild(status);
      wrap.appendChild(card);
    });
  }

  // ---------------------------------------------------------------
  // Milestones
  // ---------------------------------------------------------------
  function renderMilestones() {
    const list = $('#milestones');
    if (!list) return;

    const now = new Date();
    list.innerHTML = '';

    MILESTONES.forEach(function (item, index) {
      const target = new Date(item.date + 'T00:00:00');
      const done = now >= target;
      const left = daysUntil(target, now);

      const li = document.createElement('li');
      li.className = 'milestone' + (done ? ' is-done' : ' is-upcoming');

      const marker = document.createElement('span');
      marker.className = 'milestone-marker';
      marker.setAttribute('aria-hidden', 'true');
      marker.textContent = done ? '\u2713' : pad(index + 1);

      const body = document.createElement('div');
      body.className = 'milestone-body';

      const meta = document.createElement('div');
      meta.className = 'milestone-meta';

      const dateEl = document.createElement('span');
      dateEl.className = 'milestone-date';
      dateEl.textContent = prettyDate(target);

      const statusEl = document.createElement('span');
      statusEl.className = 'milestone-status';
      if (done) statusEl.textContent = 'DONE';
      else if (left === 0) statusEl.textContent = 'TODAY';
      else if (left === 1) statusEl.textContent = 'TOMORROW';
      else statusEl.textContent = 'IN ' + left + ' DAYS';

      meta.appendChild(dateEl);
      meta.appendChild(statusEl);

      const title = document.createElement('h3');
      title.className = 'milestone-title';
      title.textContent = item.title;

      const text = document.createElement('p');
      text.className = 'milestone-text';
      text.textContent = item.text;

      body.appendChild(meta);
      body.appendChild(title);
      body.appendChild(text);
      li.appendChild(marker);
      li.appendChild(body);
      list.appendChild(li);
    });
  }

  // ---------------------------------------------------------------
  // Embers canvas
  // ---------------------------------------------------------------
  function initEmbers() {
    const canvas = $('#embers');
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function makeParticle(randomY) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + Math.random() * 40,
        r: 0.6 + Math.random() * 1.8,
        speed: 0.25 + Math.random() * 0.9,
        sway: 0.2 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.55,
        hot: Math.random() > 0.75
      };
    }

    function populate() {
      const amount = Math.max(24, Math.min(70, Math.floor(width / 22)));
      particles = [];
      for (let i = 0; i < amount; i++) particles.push(makeParticle(true));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y -= p.speed;
        p.phase += 0.012;
        const x = p.x + Math.sin(p.phase) * p.sway * 12;

        if (p.y < -10) {
          particles[i] = makeParticle(false);
          particles[i].x = Math.random() * width;
          continue;
        }

        ctx.beginPath();
        ctx.fillStyle = p.hot
          ? 'rgba(255, 187, 92, ' + p.alpha + ')'
          : 'rgba(255, 86, 64, ' + p.alpha + ')';
        ctx.arc(x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(draw);
    }

    function start() {
      resize();
      populate();
      if (reducedMotion) {
        // Draw one still frame instead of animating.
        ctx.clearRect(0, 0, width, height);
        particles.forEach(function (p) {
          ctx.beginPath();
          ctx.fillStyle = 'rgba(255, 120, 80, ' + p.alpha * 0.7 + ')';
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        });
        return;
      }
      if (rafId) window.cancelAnimationFrame(rafId);
      draw();
    }

    let resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(start, 180);
    });

    // Stop drawing when the tab is hidden.
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !reducedMotion) {
        start();
      }
    });

    start();
  }

  // ---------------------------------------------------------------
  // Init
  // ---------------------------------------------------------------
  function init() {
    progressTrack = $('#progress-track');
    progressFill = $('#progress-fill');

    renderRegions();
    renderMilestones();
    updateTimer();
    setInterval(updateTimer, 1000);

    // Keep the "days" numbers fresh if the page stays open past midnight.
    setInterval(function () {
      renderRegions();
      renderMilestones();
    }, 60000);

    initEmbers();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
