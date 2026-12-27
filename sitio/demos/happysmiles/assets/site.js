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
  const chrome = () => form.querySelectorAll('fieldset, .nav-steps, .progress');
  const now = new Date();
  form.elements.day.min = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  let i = 0;

  const shown = (name) => {
    const el = form.elements[name];
    if (el instanceof RadioNodeList) return [...el].find((r) => r.checked)?.closest('label').querySelector('strong').textContent ?? '';
    if (el.tagName === 'SELECT') return el.selectedOptions[0].textContent;
    return el.value.trim();
  };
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
    }
    if (focus) steps[i].querySelector('input, select')?.focus({ preventScroll: true });
  };
  const valid = () => [...steps[i].querySelectorAll('input, select')].every((el) => el.reportValidity());
  const advance = () => { if (i < steps.length - 1 && valid()) { i += 1; render(true); } };

  next.addEventListener('click', advance);
  back.addEventListener('click', () => { i -= 1; render(true); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!done.hidden) return;
    if (i < steps.length - 1) { advance(); return; }
    chrome().forEach((x) => { x.hidden = true; });
    done.hidden = false;
    done.focus();
  });
  form.querySelector('[data-restart]').addEventListener('click', () => {
    form.reset();
    done.hidden = true;
    chrome().forEach((x) => { x.hidden = false; });
    i = 0;
    render(true);
  });
  render(false);
})();
