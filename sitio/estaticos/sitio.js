/* VILLEDA — interacción del sitio público (sin dependencias). */
(function () {
  'use strict';
  var d = document;
  d.documentElement.classList.add('js');
  // Ejecuta fn a lo más una vez por cuadro con el último evento (evita trabajo de más al mover el cursor).
  window.__raf = function (fn) { var ev = null, p = false; return function (e) { ev = e; if (!p) { p = true; requestAnimationFrame(function () { p = false; fn(ev); }); } }; };

  // Aparición escalonada al hacer scroll.
  var els = d.querySelectorAll('.revelar');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        var hermanos = Array.prototype.indexOf.call(e.target.parentNode.children, e.target);
        e.target.style.transitionDelay = Math.min(hermanos, 6) * 70 + 'ms';
        e.target.classList.add('visible');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('visible'); });
  }

  // Cabecera con borde al desplazarse.
  var cab = d.querySelector('[data-cabecera]');
  if (cab) {
    var onScroll = function () { cab.classList.toggle('con-sombra', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  // Menú móvil.
  var btn = d.querySelector('[data-menu-btn]'), menu = d.getElementById('menu');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var abierto = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!abierto));
      menu.classList.toggle('abierto', !abierto);
    });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('abierto')) btn.click(); });
  }

  // Diagnóstico empresarial: reúne las respuestas en el campo "mensaje" que ya recibe /api/contacto
  // (se registra antes que el envío para que el mensaje exista al validar y enviar).
  var diag = d.querySelector('[data-diagnostico]');
  if (diag) diag.addEventListener('submit', function () {
    var val = function (n) { return (diag.elements[n] && diag.elements[n].value || '').trim(); };
    var sel = diag.elements.servicio; var nec = sel && sel.selectedIndex > 0 ? sel.options[sel.selectedIndex].text : '';
    diag.elements.mensaje.value = ['Diagnóstico empresarial', 'Giro: ' + val('giro'), 'Necesita: ' + nec,
      'Presupuesto aproximado: ' + val('presupuesto'), 'Objetivo: ' + val('objetivo')].join('\n');
  });

  // Formulario de contacto: validación accesible + envío sin recargar.
  var form = d.querySelector('[data-form-contacto]');
  if (form) {
    var estado = form.querySelector('[data-form-estado]');
    var q = new URLSearchParams(location.search);
    if (q.get('servicio') && form.servicio) form.servicio.value = q.get('servicio');
    var dx = ['giro', 'necesidad', 'presupuesto', 'objetivo'].filter(function (k) { return q.get(k); }).map(function (k) { return k.charAt(0).toUpperCase() + k.slice(1) + ': ' + q.get(k).slice(0, 500); });
    if (dx.length && form.mensaje && !form.mensaje.value) form.mensaje.value = 'Diagnóstico empresarial\n' + dx.join('\n');
    if (q.get('error')) { estado.textContent = 'No pudimos enviar tu mensaje. Revisa los datos e inténtalo de nuevo.'; estado.className = 'form-estado error'; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      estado.className = 'form-estado';
      if (!form.checkValidity()) {
        var inval = form.querySelector(':invalid');
        estado.textContent = inval && inval.name === 'consentimiento' ? 'Para enviar, acepta el aviso de privacidad.' : 'Revisa los campos marcados.';
        estado.classList.add('error'); if (inval) inval.focus(); return;
      }
      var boton = form.querySelector('[type=submit]'); boton.disabled = true;
      estado.textContent = 'Enviando…';
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok) { form.reset(); estado.textContent = '¡Gracias! Recibimos tu mensaje y te contactaremos pronto.'; estado.classList.add('ok'); }
          else { estado.textContent = (res.j && res.j.error) || 'No pudimos enviar tu mensaje. Inténtalo más tarde.'; estado.classList.add('error'); }
        })
        .catch(function () { estado.textContent = 'Sin conexión. Inténtalo de nuevo.'; estado.classList.add('error'); })
        .then(function () { boton.disabled = false; });
    });
  }
})();

/* Movimiento (v2): progreso de lectura, contadores, luz y giro en tarjetas, filtros del portafolio. */
(function () {
  'use strict';
  var d = document;
  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Barra de progreso de lectura.
  var barra = d.querySelector('[data-progreso]');
  if (barra && !quieto) {
    var pendiente = false;
    var pinta = function () {
      pendiente = false;
      var alto = d.documentElement.scrollHeight - window.innerHeight;
      barra.style.transform = 'scaleX(' + (alto > 0 ? Math.min(window.scrollY / alto, 1) : 0) + ')';
    };
    window.addEventListener('scroll', function () { if (!pendiente) { pendiente = true; requestAnimationFrame(pinta); } }, { passive: true });
    pinta();
  }

  // Contadores que suben al verse.
  var cifras = d.querySelectorAll('[data-contar]');
  var cuenta = function (el) {
    var meta = parseInt(el.getAttribute('data-contar'), 10) || 0;
    if (quieto || meta < 2) { el.textContent = meta; return; }
    var t0 = null, dur = 1400;
    var paso = function (t) {
      if (t0 === null) t0 = t;
      var k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(meta * e);
      if (k < 1) requestAnimationFrame(paso);
    };
    el.textContent = '0'; requestAnimationFrame(paso);
  };
  if ('IntersectionObserver' in window) {
    var ioc = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { cuenta(e.target); ioc.unobserve(e.target); } });
    }, { threshold: 0.6 });
    cifras.forEach(function (el) { ioc.observe(el); });
  }

  // Luz que sigue el cursor y ligera inclinación en proyectos (sólo con ratón).
  if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    d.addEventListener('pointermove', window.__raf(function (ev) {
      var el = ev.target.closest && ev.target.closest('.tarjeta, .proyecto');
      if (!el) return;
      var r = el.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
      el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
      if (!quieto && el.classList.contains('proyecto')) {
        el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y / r.height) * 5).toFixed(2) + 'deg) rotateY(' + ((x / r.width - 0.5) * 6).toFixed(2) + 'deg) translateY(-6px)';
      }
    }), { passive: true });
    d.addEventListener('pointerout', function (ev) {
      var el = ev.target.closest && ev.target.closest('.proyecto');
      if (el && !el.contains(ev.relatedTarget)) el.style.transform = '';
    });
  }

  // Filtros del portafolio.
  var filtros = d.querySelectorAll('[data-filtro]');
  var rejilla = d.querySelector('[data-rejilla-filtro]');
  if (filtros.length && rejilla) {
    filtros.forEach(function (b) {
      b.addEventListener('click', function () {
        var cat = b.getAttribute('data-filtro');
        filtros.forEach(function (x) { x.classList.toggle('activo', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        var n = 0;
        rejilla.querySelectorAll('.proyecto').forEach(function (p) {
          var ok = !cat || p.getAttribute('data-cat') === cat;
          p.classList.toggle('oculto', !ok);
          p.classList.remove('entra');
          if (ok) { p.classList.add('visible'); if (!quieto) { void p.offsetWidth; p.style.transitionDelay = '0ms'; p.classList.add('entra'); p.style.animationDelay = (n++ * 60) + 'ms'; } }
        });
      });
    });
  }
})();

/* v3: intro, texto por palabras, botones magnéticos, indicador de menú, paralaje y tono dinámico. */
(function () {
  'use strict';
  var d = document;
  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fino = window.matchMedia && window.matchMedia('(hover: hover)').matches;

  // Intro: sólo la primera vez por sesión; se puede saltar con cualquier clic o tecla.
  var intro = d.querySelector('[data-intro]');
  if (intro) {
    var visto = false;
    try { visto = sessionStorage.getItem('v-intro') === '1'; } catch (e) {}
    if (visto || quieto) { intro.classList.add('oculto'); }
    else {
      try { sessionStorage.setItem('v-intro', '1'); } catch (e) {}
      var quita = function () { intro.classList.add('oculto'); };
      setTimeout(quita, 3000);
      ['keydown', 'wheel', 'touchmove'].forEach(function (ev) { window.addEventListener(ev, quita, { once: true, passive: true }); });
      var sk = intro.querySelector('[data-intro-saltar]'); if (sk) sk.addEventListener('click', quita);
    }
  }

  // Títulos por palabras.
  d.querySelectorAll('[data-palabras]').forEach(function (h) {
    var texto = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', texto.join(' '));
    h.textContent = '';
    texto.forEach(function (w, i) {
      var o = d.createElement('span'), s = d.createElement('span');
      o.className = 'pal'; o.setAttribute('aria-hidden', 'true'); s.textContent = w;
      s.style.animationDelay = (0.35 + i * 0.09 + (intro && !intro.classList.contains('oculto') ? 2.1 : 0)) + 's';
      o.appendChild(s); h.appendChild(o); h.appendChild(d.createTextNode(' '));
    });
  });

  // Botones magnéticos.
  if (fino && !quieto) {
    d.querySelectorAll('[data-magnetico]').forEach(function (b) {
      b.addEventListener('pointermove', window.__raf(function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px)';
      }));
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  // Indicador deslizante del menú.
  var ind = d.querySelector('.menu-ind'), menu = d.getElementById('menu');
  if (ind && menu) {
    var mueve = function (a) {
      if (!a) { ind.style.opacity = '0'; return; }
      ind.style.width = a.offsetWidth + 'px'; ind.style.transform = 'translateX(' + a.offsetLeft + 'px)'; ind.style.opacity = '1';
    };
    var actual = menu.querySelector('a[aria-current="page"]');
    menu.querySelectorAll('a:not(.btn)').forEach(function (a) {
      a.addEventListener('pointerenter', function () { mueve(a); });
      a.addEventListener('focus', function () { mueve(a); });
    });
    menu.addEventListener('pointerleave', function () { mueve(actual); });
    window.addEventListener('resize', function () { mueve(actual); });
    mueve(actual);
  }

  // Paralaje de dispositivos con el cursor.
  var par = d.querySelector('[data-paralaje]');
  if (par && fino && !quieto) {
    d.addEventListener('pointermove', window.__raf(function (e) {
      var x = (e.clientX / window.innerWidth - 0.5) * 2, y = (e.clientY / window.innerHeight - 0.5) * 2;
      par.style.transform = 'rotateY(' + (x * 6).toFixed(2) + 'deg) rotateX(' + (-y * 4).toFixed(2) + 'deg)';
    }), { passive: true });
  }

  // Fondo que cambia de tono según el proyecto señalado.
  var TONOS = { sistema: 'rgba(214,170,80,.34)', chat: 'rgba(200,160,100,.32)', globo: 'rgba(230,190,110,.36)', marketing: 'rgba(225,150,90,.28)', producto: 'rgba(210,175,110,.34)', app: 'rgba(190,150,80,.3)', documento: 'rgba(240,200,120,.34)' };
  if (fino) {
    d.addEventListener('pointerover', function (e) {
      var el = e.target.closest && e.target.closest('[data-tono]');
      if (el) d.body.style.setProperty('--tono', TONOS[el.getAttribute('data-tono')] || '');
    });
    d.addEventListener('pointerout', function (e) {
      var el = e.target.closest && e.target.closest('[data-tono]');
      if (el && !el.contains(e.relatedTarget)) d.body.style.removeProperty('--tono');
    });
  }
})();

/* v4: escenas pegajosas con scroll y salida suave del hero. */
(function () {
  'use strict';
  var d = document;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var es = d.querySelector('[data-escenas]');
  var hero = d.querySelector('.hero-in'), disp = d.querySelector('[data-paralaje]');
  var items = es ? es.querySelectorAll('.escena') : [], pasos = es ? es.querySelectorAll('.escenas-pasos span') : [];
  var logo = es && es.querySelector('.escenas-logo'), num = es && es.querySelector('[data-esc-n]');
  var ocupado = false, ultimo = -1;
  function tick() {
    ocupado = false;
    var y = window.scrollY, h = window.innerHeight;
    if (hero && y < h * 1.2) {
      var t = Math.min(1, y / (h * 0.8));
      hero.style.opacity = String(1 - t * 0.9); hero.style.transform = 'translateY(' + (t * -40).toFixed(1) + 'px)';
      if (disp) disp.style.translate = '0 ' + (t * 60).toFixed(1) + 'px';
    }
    if (es) {
      var r = es.getBoundingClientRect(), total = es.offsetHeight - h;
      if (r.bottom < 0 || r.top > h) return;
      var p = Math.max(0, Math.min(0.999, -r.top / total));
      var k = Math.floor(p * items.length);
      if (k !== ultimo) {
        ultimo = k;
        items.forEach(function (e, i) { e.classList.toggle('activa', i === k); });
        pasos.forEach(function (e, i) { e.classList.toggle('on', i === k); });
        if (num) num.textContent = '0' + (k + 1);
      }
      if (logo) { logo.style.setProperty('--esc-z', (0.9 + p * 0.5).toFixed(3)); logo.style.setProperty('--esc-r', (p * 12 - 6).toFixed(1) + 'deg'); }
    }
  }
  window.addEventListener('scroll', function () { if (!ocupado) { ocupado = true; requestAnimationFrame(tick); } }, { passive: true });
  window.addEventListener('resize', tick);
  tick();
})();

/* Aviso de cookies: se muestra una vez por navegador. */
(() => {
  const aviso = document.querySelector('[data-cookies]');
  if (!aviso) return;
  try { if (localStorage.getItem('villeda-aviso-cookies') === '1') return; } catch {}
  aviso.hidden = false;
  aviso.querySelector('button').addEventListener('click', () => {
    try { localStorage.setItem('villeda-aviso-cookies', '1'); } catch {}
    aviso.hidden = true;
  });
})();
