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
