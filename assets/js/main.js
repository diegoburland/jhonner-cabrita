/* =====================================================================
   Interacciones del sitio. Sin dependencias.
   Cada bloque es independiente y se desactiva solo si falta su marcado.
   ===================================================================== */
(() => {
  'use strict';

  const SITE = window.SITE || {};
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ARROW = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 8v10H8"/></svg>';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => (/^(https?:|mailto:|tel:)/i.test(u) ? u : '#');

  /* ---------- Contenido desde config.js ---------- */
  function renderBuy() {
    const list = $('[data-buy]');
    if (!list) return;
    const items = (SITE.compra || []).filter((i) => i && i.url);
    if (!items.length) {
      list.innerHTML = `<li class="buy__empty"><p>Los puntos de venta se anunciarán muy pronto. Mientras tanto, puedes pedir tu ejemplar directamente al autor.</p>
        <a class="btn btn--ink" href="#contacto"><span>Pedir mi ejemplar</span>${ARROW}</a></li>`;
      return;
    }
    list.innerHTML = items.map((i) => `<li><a class="buy__row${i.logo ? ' has-logo' : ''}" href="${esc(safeUrl(i.url))}" target="_blank" rel="noopener">
        ${i.logo ? `<span class="buy__logo"><img src="${esc(i.logo)}" alt="${esc(i.nombre)}" loading="lazy" decoding="async"></span>` : ''}
        <span>${i.logo ? `<span class="buy__kicker">Disponible en ${esc(i.nombre)}</span>` : `<span class="buy__name">${esc(i.nombre)}</span>`}${i.nota ? `<span class="buy__note">${esc(i.nota)}</span>` : ''}</span>${ARROW}
        <span class="sr-only">(se abre en una pestaña nueva)</span></a></li>`).join('');
  }

  function renderVideos() {
    const grid = $('[data-videos]');
    if (!grid) return;
    const PLAY = '<span class="video__play" aria-hidden="true"><svg viewBox="0 0 10 12"><path d="M0 0l10 6-10 6z"/></svg></span>';
    grid.innerHTML = (SITE.videos || []).map((v, i) => {
      const id = /^[\w-]{6,}$/.test(v.youtube || '') ? v.youtube : '';
      const head = `<span class="video__kind">${esc(v.tipo || 'Video')}</span>`;
      return id
        ? `<button type="button" class="video has-video" data-reveal style="--rd:${i * 0.08}s" data-yt="${id}" aria-label="Reproducir: ${esc(v.titulo)}">
             <img class="video__thumb" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" decoding="async">
             ${head}<span class="video__title">${esc(v.titulo)}</span>${PLAY}</button>`
        : `<div class="video is-empty" data-reveal style="--rd:${i * 0.08}s">
             ${head}<span class="video__title">${esc(v.titulo)}<span class="video__soon">Próximamente</span></span>${PLAY}</div>`;
    }).join('');
    grid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-yt]');
      if (!card) return;
      const frame = document.createElement('iframe');
      frame.src = `https://www.youtube-nocookie.com/embed/${card.dataset.yt}?autoplay=1&rel=0`;
      frame.title = card.getAttribute('aria-label').replace('Reproducir: ', '');
      frame.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen';
      card.append(frame);
    });
  }

  function renderChannels() {
    const ul = $('[data-channels]');
    if (!ul) return;
    const c = SITE.contacto || {};
    const handle = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
    const rows = [
      c.email && ['Correo', c.email, `mailto:${c.email}`],
      c.whatsapp && ['WhatsApp', `+${c.whatsapp}`, `https://wa.me/${c.whatsapp}`],
      c.instagram && ['Instagram', handle(c.instagram), c.instagram],
      c.facebook && ['Facebook', handle(c.facebook), c.facebook],
      c.youtube && ['YouTube', handle(c.youtube), c.youtube],
      c.tiktok && ['TikTok', handle(c.tiktok), c.tiktok]
    ].filter(Boolean);
    ul.innerHTML = rows.map(([k, v, u]) => `<li><a href="${esc(safeUrl(u))}"${u.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}><small>${k}</small><span>${esc(v)}</span></a></li>`).join('');
  }

  /* ---------- Formulario: compone un correo o un WhatsApp ---------- */
  function initForm() {
    const form = $('[data-form]');
    if (!form) return;
    const status = $('[data-form-status]', form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const c = SITE.contacto || {};
      const d = Object.fromEntries(new FormData(form));
      let ok = true;
      $$('[required]', form).forEach((f) => {
        const bad = !f.value.trim();
        f.classList.toggle('is-invalid', bad);
        f.setAttribute('aria-invalid', bad);
        if (bad && ok) { f.focus(); ok = false; }
      });
      if (!ok) { status.textContent = 'Completa tu nombre y un mensaje para continuar.'; return; }
      const body = `${d.mensaje.trim()}\n\n— ${d.nombre.trim()}${d.org.trim() ? `, ${d.org.trim()}` : ''}`;
      const subject = `${d.motivo} · ${d.nombre.trim()}`;
      if (c.email) {
        location.href = `mailto:${c.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        status.textContent = 'Se abrió tu aplicación de correo con el mensaje listo para enviar.';
      } else if (c.whatsapp) {
        open(`https://wa.me/${c.whatsapp}?text=${encodeURIComponent(`${subject}\n\n${body}`)}`, '_blank', 'noopener');
        status.textContent = 'Se abrió WhatsApp con el mensaje listo para enviar.';
      } else {
        status.textContent = 'El canal de contacto se habilitará muy pronto.';
      }
    });
  }

  /* ---------- Navegación ---------- */
  function initNav() {
    const nav = $('[data-nav]');
    const toggle = $('[data-menu-toggle]');
    const menu = $('[data-menu]');
    if (!nav) return;
    let last = 0;
    const onScroll = () => {
      const y = scrollY;
      nav.classList.toggle('is-scrolled', y > 40);
      nav.classList.toggle('is-hidden', y > 600 && y > last && !menu.classList.contains('is-open'));
      last = y;
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const setMenu = (openIt) => {
      if (openIt) menu.hidden = false;
      requestAnimationFrame(() => menu.classList.toggle('is-open', openIt));
      toggle.setAttribute('aria-expanded', openIt);
      toggle.firstElementChild.textContent = openIt ? 'Cerrar menú' : 'Abrir menú';
      document.documentElement.style.overflow = openIt ? 'hidden' : '';
      if (!openIt) setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 800);
    };
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
    addEventListener('keydown', (e) => e.key === 'Escape' && menu.classList.contains('is-open') && setMenu(false));
    matchMedia('(min-width: 1101px)').addEventListener('change', (e) => e.matches && setMenu(false));

    // Sección activa en el menú de escritorio
    const links = $$('.nav__links a');
    const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => (a.getAttribute('href') === `#${en.target.id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach((s) => spy.observe(s));
  }

  /* ---------- Revelados ---------- */
  function initReveal() {
    const els = $$('[data-reveal]');
    if (reduced || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    }), { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    // Pequeño escalonado entre hermanos consecutivos
    els.forEach((el) => {
      const prev = el.previousElementSibling;
      if (!el.style.getPropertyValue('--rd') && prev && prev.hasAttribute('data-reveal')) {
        el.style.setProperty('--rd', `${Math.min(parseFloat(prev.style.getPropertyValue('--rd') || 0) + 0.09, 0.4)}s`);
      }
      io.observe(el);
    });
  }

  /* ---------- Cita: palabra por palabra ---------- */
  function initWords() {
    const p = $('[data-words] p');
    if (!p) return [];
    const KEY = /^(sentido|ecuación\.)$/i;
    p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span class="w${KEY.test(w) ? ' key' : ''}">${w}</span>`).join(' ');
    return $$('.w', p);
  }

  /* ---------- Bucle de scroll (un solo rAF) ---------- */
  function initScroll(words) {
    const root = document.documentElement;
    const hero = $('[data-hero]');
    const quote = $('[data-words]');
    const tracked = $$('[data-progress]');
    const movers = $$('[data-speed]');
    const visible = new Set();
    let ticking = false;
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
      request();
    }, { rootMargin: '15% 0px' });
    [...tracked, ...movers].forEach((el) => io.observe(el));

    function update() {
      ticking = false;
      const vh = innerHeight;
      const y = scrollY;
      root.style.setProperty('--scroll', clamp(y / (root.scrollHeight - vh)).toFixed(4));
      if (reduced) return;
      if (hero && y < vh * 1.2) hero.style.setProperty('--sy', y.toFixed(1));
      visible.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (el.hasAttribute('data-speed')) {
          const mid = r.top + r.height / 2 - vh / 2;
          el.style.setProperty('--py', `${(mid * parseFloat(el.dataset.speed)).toFixed(1)}px`);
          return;
        }
        // 0 cuando el elemento asoma por abajo, 1 cuando sale por arriba
        const p = clamp((vh - r.top) / (vh + r.height));
        el.style.setProperty('--p', p.toFixed(3));
        if (el === quote) {
          const lit = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.3)) * words.length;
          words.forEach((w, i) => w.classList.toggle('on', i < lit));
        }
        if (book && el.contains(book) && !pointerOnBook) {
          bookEl.style.setProperty('--ry', `${(-44 + p * 34).toFixed(1)}deg`);
        }
      });
    }
    addEventListener('scroll', request, { passive: true });
    addEventListener('resize', request, { passive: true });
    update();
  }

  /* ---------- Libro 3D ---------- */
  const book = $('[data-book]');
  const bookEl = book && $('.book__inner', book);
  let pointerOnBook = false;
  function initBook() {
    if (!book || reduced || !finePointer) return;
    const stage = book.closest('.book-sec__stage');
    stage.addEventListener('pointermove', (e) => {
      const r = book.getBoundingClientRect();
      const x = clamp((e.clientX - r.left) / r.width, -0.6, 1.6) - 0.5;
      const yy = clamp((e.clientY - r.top) / r.height, -0.3, 1.3) - 0.5;
      pointerOnBook = true;
      bookEl.style.setProperty('--ry', `${(-24 + x * 26).toFixed(1)}deg`);
      bookEl.style.setProperty('--rx', `${(4 - yy * 12).toFixed(1)}deg`);
    });
    stage.addEventListener('pointerleave', () => {
      pointerOnBook = false;
      bookEl.style.setProperty('--rx', '4deg');
      dispatchEvent(new Event('scroll'));
    });
  }

  /* ---------- Botón magnético ---------- */
  function initMagnetic() {
    if (reduced || !finePointer) return;
    $$('[data-magnetic]').forEach((el) => {
      const dot = $('.dot', el) || el;
      el.addEventListener('pointermove', (e) => {
        const r = dot.getBoundingClientRect();
        dot.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1)}px`;
      });
      el.addEventListener('pointerleave', () => { dot.style.translate = ''; });
    });
  }

  /* ---------- Visor de imágenes ---------- */
  function initLightbox() {
    const box = $('[data-lightbox]');
    if (!box || !box.showModal) return;
    const img = $('img', box);
    const cap = $('p', box);
    $$('[data-zoom]').forEach((btn) => btn.addEventListener('click', () => {
      const src = $('img', btn);
      img.src = src.currentSrc || src.src;
      img.alt = src.alt;
      cap.textContent = btn.parentElement.querySelector('figcaption')?.lastChild.textContent || '';
      box.showModal();
    }));
    box.addEventListener('click', (e) => { if (e.target === box || e.target === img) box.close(); });
  }

  /* ---------- Inicio ---------- */
  renderBuy();
  renderVideos();
  renderChannels();
  initForm();
  initNav();
  const words = initWords();
  initReveal();
  initBook();
  initScroll(words);
  initMagnetic();
  initLightbox();
  const year = $('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
