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
  d.querySelector('a.lang')?.addEventListener('click', (e) => mem('localStorage', 'hs-lang', e.currentTarget.lang));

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

  const shown = (name) => {
    const el = form.elements[name];
    if (el instanceof RadioNodeList) return [...el].find((r) => r.checked)?.closest('label').querySelector('strong').textContent ?? '';
    if (el.tagName === 'SELECT') return el.selectedOptions[0].textContent;
    return el.value.trim();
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
    if (focus) steps[i].querySelector('input, select')?.focus({ preventScroll: true });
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
