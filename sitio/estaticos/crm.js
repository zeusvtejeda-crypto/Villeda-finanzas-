/* VILLEDA App · CRM v0: lista las solicitudes de contacto (GET /app/api/contactos, protegido). */
(function () {
  'use strict';
  var caja = document.querySelector('[data-crm]');
  if (!caja) return;
  var esc = function (s) { var e = document.createElement('span'); e.textContent = s == null ? '' : String(s); return e.innerHTML; };
  fetch('/app/api/contactos', { headers: { Accept: 'application/json' }, credentials: 'same-origin' })
    .then(function (r) { if (!r.ok) throw new Error(r.status === 503 ? 'El almacenamiento de contactos no está configurado (KV CONTACTOS).' : 'Error ' + r.status); return r.json(); })
    .then(function (j) {
      if (!j.contactos.length) { caja.innerHTML = '<p class="nota">Aún no hay solicitudes.</p>'; return; }
      caja.innerHTML = '<div class="rejilla-tarjetas">' + j.contactos.map(function (c) {
        return '<article class="tarjeta"><p class="etiqueta">' + esc(new Date(c.fecha).toLocaleString('es-MX')) + '</p><h2>' + esc(c.nombre) + '</h2>' +
          '<p><a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a>' + (c.telefono ? ' · ' + esc(c.telefono) : '') + '</p>' +
          (c.servicio ? '<p class="nota">Servicio: ' + esc(c.servicio) + '</p>' : '') + '<p>' + esc(c.mensaje) + '</p>' +
          '<p class="nota">Comercial: ' + (c.comercial ? 'acepta' : 'no acepta') + '</p></article>';
      }).join('') + '</div>';
    })
    .catch(function (e) { caja.innerHTML = '<p class="nota">' + esc(e.message) + '</p>'; });
})();
