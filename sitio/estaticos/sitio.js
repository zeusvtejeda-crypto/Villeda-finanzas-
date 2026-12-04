/* VILLEDA — interacción del sitio público (sin dependencias). */
(function () {
  'use strict';
  var d = document;
  d.documentElement.classList.add('js');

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

  // Formulario de contacto: validación accesible + envío sin recargar.
  var form = d.querySelector('[data-form-contacto]');
  if (form) {
    var estado = form.querySelector('[data-form-estado]');
    var q = new URLSearchParams(location.search);
    if (q.get('servicio') && form.servicio) form.servicio.value = q.get('servicio');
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
    d.addEventListener('pointermove', function (ev) {
      var el = ev.target.closest && ev.target.closest('.tarjeta, .proyecto');
      if (!el) return;
      var r = el.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
      el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
      if (!quieto && el.classList.contains('proyecto')) {
        el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y / r.height) * 5).toFixed(2) + 'deg) rotateY(' + ((x / r.width - 0.5) * 6).toFixed(2) + 'deg) translateY(-6px)';
      }
    }, { passive: true });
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
