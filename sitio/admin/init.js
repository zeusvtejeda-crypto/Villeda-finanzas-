/* Inicia Decap CMS usando el dominio actual para OAuth (sirve en villeda.com.mx y en vistas previas *.pages.dev). */
(function () {
  if (!window.CMS) { document.body.textContent = 'No se pudo cargar el administrador (CDN bloqueado o integridad inválida).'; return; }
  window.CMS.init({ config: { backend: { base_url: location.origin } } });
})();
