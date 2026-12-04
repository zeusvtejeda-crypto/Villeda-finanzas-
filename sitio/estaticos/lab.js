/* VILLEDA Lab — demos con datos ficticios; todo ocurre en el navegador, sin red ni datos reales. */
(function () {
  'use strict';
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var mxn = function (n) { return '$' + Math.round(n).toLocaleString('es-MX'); };

  // ---- VILLEDA SAI
  var os = $('[data-lab-os]');
  if (os) {
    var base = [], sem = 1;
    for (var i = 0; i < 30; i++) { sem = (sem * 9301 + 49297) % 233280; base.push({ i: 900 + (sem % 2400), e: 400 + ((sem >> 3) % 1300) }); }
    var rango = 7, extra = { i: 0, e: 0 };
    var barras = $('[data-os-barras]', os);
    var pinta = function () {
      var datos = base.slice(-rango), ing = 0, egr = 0;
      barras.textContent = '';
      var max = Math.max.apply(null, datos.map(function (x) { return x.i; })) + 1;
      datos.forEach(function (x, k) {
        ing += x.i; egr += x.e;
        var b = d.createElement('i'); b.style.height = Math.round(x.i / max * 100) + '%'; b.style.animationDelay = (k * 25) + 'ms';
        b.title = mxn(x.i); barras.appendChild(b);
      });
      ing += extra.i; egr += extra.e;
      $('[data-os-ing]', os).textContent = mxn(ing); $('[data-os-egr]', os).textContent = mxn(egr); $('[data-os-uti]', os).textContent = mxn(ing - egr);
    };
    os.querySelectorAll('[data-os-rango]').forEach(function (b) {
      b.addEventListener('click', function () {
        rango = +b.getAttribute('data-os-rango');
        os.querySelectorAll('[data-os-rango]').forEach(function (x) { x.classList.toggle('activo', x === b); });
        pinta();
      });
    });
    $('[data-os-form]', os).addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, m = Math.abs(+f.monto.value) || 0;
      if (!m) return;
      if (f.tipo.value === 'i') extra.i += m; else extra.e += m;
      f.reset(); pinta();
    });
    pinta();
  }

  // ---- VILLEDA Booking
  var bk = $('[data-lab-book]');
  if (bk) {
    var dias = $('[data-book-dias]', bk), horas = $('[data-book-horas]', bk), conf = $('[data-book-conf]', bk);
    var NOM = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    var hoy = new Date(), lista = [], dia = null, elegido = null;
    for (var n = 1; lista.length < 6; n++) { var f = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + n); if (f.getDay() !== 0) lista.push(f); }
    var ocupado = function (f, h) { return ((f.getDate() * 7 + h) % 5) === 0; };
    var HORAS = [9, 10, 11, 12, 16, 17, 18, 19];
    var pintaHoras = function () {
      horas.textContent = '';
      HORAS.forEach(function (h) {
        var b = d.createElement('button'); b.type = 'button'; b.className = 'slot'; b.textContent = h + ':00';
        b.disabled = ocupado(dia, h); b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () {
          horas.querySelectorAll('.slot').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true'); elegido = h;
          conf.textContent = 'Cita ficticia confirmada: ' + NOM[dia.getDay()] + ' ' + dia.getDate() + ' de ' + MES[dia.getMonth()] + ', ' + h + ':00. En un sistema real llegaría un recordatorio por WhatsApp.';
        });
        horas.appendChild(b);
      });
    };
    lista.forEach(function (f, k) {
      var b = d.createElement('button'); b.type = 'button'; b.className = 'slot';
      b.textContent = NOM[f.getDay()] + ' ' + f.getDate(); b.setAttribute('aria-pressed', String(k === 0));
      b.addEventListener('click', function () {
        dias.querySelectorAll('.slot').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true'); dia = f; elegido = null; conf.textContent = 'Elige un horario disponible.'; pintaHoras();
      });
      dias.appendChild(b);
    });
    dia = lista[0]; pintaHoras();
  }

  // ---- VILLEDA AI (guion fijo, sin IA real)
  var ai = $('[data-lab-ai]');
  if (ai) {
    var chat = $('[data-ai-chat]', ai), sug = $('[data-ai-sug]', ai);
    var RESP = {
      '¿Qué horarios tienen?': 'Atendemos de lunes a sábado, de 9:00 a 19:00. ¿Quieres que te agende una cita?',
      'Quiero agendar una cita': 'Claro. Tengo lugar mañana a las 10:00 o a las 17:00. ¿Cuál te acomoda?',
      '¿Cuánto cuesta?': 'Depende del servicio. Te paso con una persona del equipo para darte un precio exacto.',
      'Hablar con una persona': 'Listo, avisé a una persona del equipo. Te escribirá en unos minutos.'
    };
    var burbuja = function (t, yo) { var b = d.createElement('div'); b.className = 'burbuja' + (yo ? ' yo' : ''); b.textContent = t; chat.appendChild(b); chat.scrollTop = chat.scrollHeight; };
    burbuja('Hola, soy el asistente de demostración de VILLEDA. Todo lo que ves es un guion de ejemplo con datos ficticios.');
    Object.keys(RESP).forEach(function (q) {
      var b = d.createElement('button'); b.type = 'button'; b.className = 'filtro'; b.textContent = q;
      b.addEventListener('click', function () { burbuja(q, true); setTimeout(function () { burbuja(RESP[q]); }, 550); });
      sug.appendChild(b);
    });
  }
})();
