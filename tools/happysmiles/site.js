(() => {
  const d = document;
  const root = d.documentElement;

  // Conteo anónimo de toques en "Llamar" (solo en la demo de VILLEDA).
  d.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="tel:"]');
    if (!a || !location.pathname.startsWith('/demos/')) return;
    const body = JSON.stringify({ source: a.dataset.src || 'other', lang: root.lang, device: matchMedia('(max-width: 759px)').matches ? 'mobile' : 'desktop' });
    fetch('/api/clic', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body }).catch(() => {});
  });

  const menus = [...d.querySelectorAll('.drop, .burger')];
  d.addEventListener('click', (e) => menus.forEach((m) => { if (!m.contains(e.target) || e.target.closest('nav a, .drop > div a')?.closest('.drop, .burger') === m) m.open = false; }));
  d.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    menus.forEach((m) => { if (m.open) { m.open = false; m.querySelector('summary').focus(); } });
  });

  // Selector "¿Cómo podemos ayudarte?": no guarda ni envía nada.
  const chips = [...d.querySelectorAll('[data-need]')];
  const panel = (chip) => d.getElementById(`need-${chip.dataset.need}`);
  chips.forEach((chip) => {
    chip.setAttribute('role', 'button');
    chip.setAttribute('aria-expanded', 'false');
    chip.setAttribute('aria-controls', `need-${chip.dataset.need}`);
    chip.addEventListener('click', (e) => {
      e.preventDefault();
      const open = chip.getAttribute('aria-expanded') !== 'true';
      chips.forEach((c) => { c.setAttribute('aria-expanded', 'false'); panel(c).hidden = true; });
      chip.setAttribute('aria-expanded', String(open));
      panel(chip).hidden = !open;
    });
    chip.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); chip.click(); } });
  });

  // Recuerdos del navegador: si está bloqueado, simplemente no se recuerda.
  const mem = (kind, key, value) => {
    try { if (value === undefined) return window[kind].getItem(key); window[kind].setItem(key, value); } catch { /* sin almacenamiento */ }
    return null;
  };

  // El idioma que elija la persona manda sobre el del dispositivo.
  d.querySelector('a.lang')?.addEventListener('click', (e) => {
    mem('localStorage', 'hs-lang', e.currentTarget.lang);
    // Al cambiar de idioma se sigue en la misma sección.
    const at = scrollY > 200 && [...d.querySelectorAll('main section[id]')].filter((x) => x.getBoundingClientRect().top <= 160).pop();
    e.currentTarget.hash = at ? at.id : '';
  });

  const cookies = d.querySelector('.cookies');
  if (cookies) {
    cookies.hidden = mem('localStorage', 'hs-cookies') === '1';
    cookies.querySelector('button').addEventListener('click', () => { cookies.hidden = true; mem('localStorage', 'hs-cookies', '1'); });
  }

  // Videos: la carátula se pide al acercarse y el video solo al darle play.
  const videos = d.querySelectorAll('video[data-poster]');
  if (videos.length) {
    const near = new IntersectionObserver((list, io) => list.forEach((x) => {
      if (x.isIntersecting) { x.target.poster = x.target.dataset.poster; io.unobserve(x.target); }
    }), { rootMargin: '300px' });
    videos.forEach((v) => near.observe(v));
  }

  // Quien entra a una sucursal sigue viendo esa sucursal en el botón de llamar y en la cita.
  const here = d.body.dataset.office;
  if (here) mem('sessionStorage', 'hs-office', here);
  const mine = !here && mem('sessionStorage', 'hs-office');
  if (mine) d.querySelectorAll(`.place[data-office="${CSS.escape(mine)}"]`).forEach((p) => p.classList.add('mine'));
  const branch = mine && [...d.querySelectorAll('.foot [data-office]')].find((x) => x.dataset.office === mine);
  if (branch) {
    const bar = d.querySelector('.mobile-bar');
    const call = bar.querySelector('a[href^="tel:"]');
    call.href = branch.querySelector('a[href^="tel:"]').getAttribute('href');
    call.querySelector('span').textContent = `${bar.dataset.verb} ${branch.dataset.city}`;
    const radio = d.querySelector(`.booking input[type="radio"][value="${branch.dataset.office}"]`);
    if (radio) radio.checked = true;
  }

  const form = d.querySelector('.booking');
  if (!form) return;
  d.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-service]');
    if (a) form.elements.service.value = a.dataset.service;
  });

  // Solicitud en pasos. En la demo no se envía nada.
  const steps = [...form.querySelectorAll('[data-step]')];
  const [back, next, send] = ['back', 'next', 'send'].map((k) => form.querySelector(`[data-${k}]`));
  const done = form.querySelector('.done');
  const progress = form.querySelector('.progress');
  const review = form.querySelector('.review');
  const labels = JSON.parse(review.dataset.labels);
  const chrome = () => form.querySelectorAll('fieldset, .nav-steps, .progress, .your-office');
  const now = new Date();
  form.elements.day.min = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  let i = 0;
  let from = 0;
  // Cada paso entra desde el lado hacia el que avanzas.
  const slide = (el, dir) => {
    if (dir && !matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate?.([{ opacity: 0, transform: `translateX(${dir > 0 ? 12 : -12}px)` }, { opacity: 1, transform: 'none' }], { duration: 250, easing: 'cubic-bezier(.2,.7,.2,1)' });
  };

  const shown = (name) => {
    const el = form.elements[name];
    if (el instanceof RadioNodeList) return [...el].find((r) => r.checked)?.closest('label').querySelector('strong').textContent ?? '';
    if (el.tagName === 'SELECT') return el.selectedOptions[0].textContent;
    return el.type === 'hidden' ? el.dataset.label : el.value.trim();
  };
  // Verificación de Cloudflare (Turnstile): solo en el formulario y solo cuando alguien lo usa.
  const check = form.querySelector('.check');
  const checkMsg = form.querySelector('.check-msg');
  let token = '';
  let widget = null;
  let loading = false;
  const say = (text) => { if (checkMsg) { checkMsg.textContent = text; checkMsg.hidden = !text; } };
  const draw = () => {
    if (!check || widget !== null || !window.turnstile || i !== steps.length - 1) return;
    widget = window.turnstile.render(check, {
      sitekey: check.dataset.sitekey, action: 'cita', language: root.lang, theme: 'light',
      size: check.offsetWidth < 300 ? 'compact' : 'flexible',
      callback: (t) => { token = t; say(''); },
      'expired-callback': () => { token = ''; },
      'error-callback': () => { token = ''; say(check.dataset.fail); },
    });
  };
  const load = () => {
    if (!check || loading || window.turnstile) return;
    loading = true;
    const tag = d.createElement('script');
    tag.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    tag.onload = draw;
    tag.onerror = () => { loading = false; tag.remove(); say(check.dataset.fail); };
    d.head.append(tag);
  };
  form.addEventListener('focusin', load);
  form.addEventListener('pointerdown', load);
  const uncheck = () => { token = ''; say(''); if (widget !== null) window.turnstile.reset(widget); };

  const render = (focus) => {
    steps.forEach((s, n) => s.classList.toggle('on', n === i));
    const last = i === steps.length - 1;
    back.hidden = i === 0;
    next.hidden = last;
    send.hidden = !last;
    progress.textContent = progress.dataset.label.replace('{n}', i + 1);
    progress.style.setProperty('--p', `${((i + 1) / steps.length) * 100}%`);
    if (last) {
      review.replaceChildren(...Object.entries(labels).filter(([n]) => shown(n)).map(([name, label]) => {
        const row = d.createElement('div');
        const dt = d.createElement('dt');
        const dd = d.createElement('dd');
        dt.textContent = label;
        dd.textContent = shown(name);
        row.append(dt, dd);
        return row;
      }));
      load();
      draw();
    }
    if (focus) { slide(steps[i], i - from); steps[i].querySelector('input, select')?.focus({ preventScroll: true }); }
    from = i;
  };
  const valid = () => [...steps[i].querySelectorAll('input, select')].every((el) => el.reportValidity());
  const advance = () => { if (i < steps.length - 1 && valid()) { i += 1; render(true); } };

  next.addEventListener('click', advance);
  back.addEventListener('click', () => { i -= 1; render(true); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!done.hidden || send.disabled) return;
    if (i < steps.length - 1) { advance(); return; }
    if (check) {
      if (!token) { say(check.dataset.wait); load(); return; }
      send.disabled = true;
      // Solo viaja el código de la verificación; los datos del formulario no.
      const ok = await fetch('/api/verificar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) })
        .then((r) => r.json()).then((r) => r.ok === true).catch(() => false);
      send.disabled = false;
      if (!ok) { uncheck(); say(check.dataset.fail); return; }
    }
    chrome().forEach((x) => { x.hidden = true; });
    done.hidden = false;
    slide(done, 1);
    done.focus();
  });
  form.querySelector('[data-restart]').addEventListener('click', () => {
    form.reset();
    uncheck();
    done.hidden = true;
    chrome().forEach((x) => { x.hidden = false; });
    i = 0;
    render(true);
  });
  render(false);
})();

// Movimiento estilo VILLEDA. La página se ve completa sin esto; aquí solo se agrega.
(() => {
  const d = document;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const all = (s, root = d) => [...root.querySelectorAll(s)];

  // Volver a ver la secuencia (solo en la demo).
  d.querySelector('.replay')?.addEventListener('click', () => { history.scrollRestoration = 'manual'; scrollTo(0, 0); location.reload(); });

  // Menú: la marca amarilla sigue al cursor y descansa en la página actual.
  const desk = d.querySelector('.desk');
  if (desk) {
    const ink = d.createElement('span');
    ink.className = 'ink';
    ink.setAttribute('aria-hidden', 'true');
    desk.append(ink);
    const home = () => desk.querySelector(':scope > a[aria-current], :scope > .here > summary');
    const move = (el) => {
      if (!el?.offsetWidth) { ink.style.opacity = '0'; return; }
      ink.style.width = `${el.offsetWidth}px`;
      ink.style.transform = `translateX(${el.getBoundingClientRect().left - desk.getBoundingClientRect().left}px)`;
      ink.style.opacity = '1';
    };
    all(':scope > a, :scope > details > summary', desk).forEach((el) => ['pointerenter', 'focus'].forEach((ev) => el.addEventListener(ev, () => move(el))));
    desk.addEventListener('pointerleave', () => move(home()));
    desk.addEventListener('focusout', (e) => { if (!desk.contains(e.relatedTarget)) move(home()); });
    addEventListener('resize', () => move(home()));
    d.fonts?.ready.then(() => move(home()));
  }

  // Luz que sigue al cursor en las tarjetas.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    d.addEventListener('pointermove', (e) => {
      const card = e.target.closest?.('.feature, .address');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  const watch = 'IntersectionObserver' in window;

  // El paso que estás leyendo se resalta.
  if (watch) {
    const middle = new IntersectionObserver((list) => list.forEach((x) => x.target.classList.toggle('now', x.isIntersecting)), { rootMargin: '-45% 0px -45% 0px' });
    all('.steps li').forEach((li) => middle.observe(li));
  }

  // Entradas al hacer scroll. Solo se esconde lo que todavía no está en pantalla.
  const KINDS = [
    ['main section:not(.hero):not(.page-head) h2:not(.address h2)', 'wipe'],
    ['.features .feature', 'mask'],
    ['.side .shot, .founders .mask, .founder .portrait', 'photo'],
    ['.zero, .gallery img', 'zoom'],
    ['.ratings a, .chip, .benefits li, .index li, .steps li, .about blockquote, .directory > div, .about .actions, .financing .split > div > p, .social .wrap > p, .clips li, .place, .faq h3, .qa, .book-intro > p, .phones li, .booking, .call-card li, .detail .wrap > div > p, .checks li, .who li, .related li, .people li, .founder .split > div > p, .founder blockquote, .grin, .foot-grid > div', 'up'],
  ];
  const pending = new Map();
  const nav = performance.getEntriesByType?.('navigation')[0];
  const target = location.hash.length > 1 ? d.getElementById(location.hash.slice(1)) : null;
  // Al volver atrás se muestra todo como se dejó.
  if (watch && !still.matches && nav?.type !== 'back_forward') {
    const limit = innerHeight * 0.94;
    const found = KINDS.flatMap(([selector, kind]) => all(selector).map((el) => ({ el, kind, box: el.getBoundingClientRect() })));
    for (const { el, kind, box } of found) {
      if (!box.height || box.top < limit) continue;
      // Con enlace directo a una sección, esa sección y lo anterior ya se ven.
      if (target && (target.contains(el) || el.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
      let item = el;
      if (kind === 'wipe') {
        item = d.createElement('span');
        item.append(...el.childNodes);
        el.append(item);
      }
      item.classList.add('rv', ...(kind === 'up' ? [] : [`rv-${kind}`]));
      // Lo que empieza recortado se vigila desde su contenedor.
      const trigger = kind === 'mask' || el.matches('.grin') ? el.parentElement : el;
      pending.set(trigger, [...(pending.get(trigger) ?? []), item]);
    }
  }

  const count = (el, delay) => {
    const num = el.querySelector('[data-count]');
    if (!num) return;
    const final = num.textContent;
    const to = Number(final.replace(/\D/g, ''));
    const start = performance.now() + delay;
    const tick = (now) => {
      const p = Math.min(1, Math.max(0, (now - start) / 1400));
      num.textContent = p < 1 ? Math.round(to * (1 - (1 - p) ** 3)).toLocaleString('en-US') : final;
      if (p < 1) requestAnimationFrame(tick);
    };
    num.textContent = '0';
    requestAnimationFrame(tick);
  };

  let observer = null;
  const take = (trigger) => {
    const items = pending.get(trigger) ?? [];
    pending.delete(trigger);
    observer?.unobserve(trigger);
    return items;
  };
  // Lo que entra junto lo hace en orden de lectura, con hasta 240 ms de diferencia.
  const show = (items, instant) => {
    const gap = matchMedia('(max-width: 767px)').matches ? 45 : 60;
    items.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)).forEach((el, k) => {
      const delay = instant ? 0 : Math.min(k, 4) * gap;
      el.style.setProperty('--d', `${delay}ms`);
      if (instant) el.classList.add('snap');
      else count(el, delay);
      el.classList.add('in');
      // Al terminar se quitan las clases para que la pieza quede como si nada.
      setTimeout(() => { el.classList.remove('rv', 'rv-wipe', 'rv-mask', 'rv-photo', 'rv-zoom', 'in', 'snap'); el.style.removeProperty('--d'); }, instant ? 50 : delay + 1400);
    });
  };
  const showAll = (match) => show([...pending.keys()].filter(match).flatMap(take), true);

  if (pending.size) {
    observer = new IntersectionObserver((list) => show(list.filter((x) => x.isIntersecting).flatMap((x) => take(x.target))), { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    pending.forEach((_, trigger) => observer.observe(trigger));
  }
  // Enlaces internos, teclado y ajustes de movimiento muestran el destino de inmediato.
  const reveal = (node) => { if (node && pending.size) showAll((t) => node.contains(t) || t.contains(node)); };
  d.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (a && a.pathname === location.pathname && a.hash.length > 1) reveal(d.getElementById(a.hash.slice(1)));
  });
  addEventListener('hashchange', () => reveal(d.getElementById(location.hash.slice(1))));
  d.addEventListener('focusin', (e) => {
    // Lo que recibe el foco del teclado no espera su turno.
    e.target.closest('.rv')?.classList.add('snap', 'in');
    reveal(e.target);
  });
  still.addEventListener?.('change', () => { if (still.matches) showAll(() => true); });

  // Sombra del encabezado, avance de lectura y lo que se saltó con un scroll rápido.
  const top = d.querySelector('.top');
  const read = d.createElement('span');
  read.className = 'read';
  read.setAttribute('aria-hidden', 'true');
  top.append(read);
  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const max = d.documentElement.scrollHeight - innerHeight;
      const y = scrollY;
      if (pending.size) {
        showAll((t) => t.getBoundingClientRect().bottom < 0);
        if (y >= max - 4) show([...pending.keys()].flatMap(take));
      }
      read.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      top.classList.toggle('scrolled', y > 8);
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
