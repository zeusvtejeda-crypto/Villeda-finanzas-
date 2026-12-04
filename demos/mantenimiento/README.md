# Demo: recordatorios de mantenimiento + alertas al dueño

App estática (sin servidor, datos ficticios en `localStorage`) para negocios de aire acondicionado y refrigeración.

- Equipos por cliente con mantenimiento cada 2, 4 o 6 meses; estados vencido / esta semana / este mes / al día.
- Recordatorio al cliente por WhatsApp con mensaje prellenado.
- Roles Dueño / Administrativos. Cada acción de un administrativo genera alerta al dueño y queda en el historial
  (quién, qué, cuándo, antes → después). El dueño puede restaurar lo eliminado.

No forma parte del sitio público (el build no la copia). La marca se define en `config.js`; en el repo queda
genérica porque el repositorio es público.

## Publicar una demo para un prospecto

1. Copiar la carpeta y editar `config.js` (nombre, giro, ciudad, lada).
2. Publicar como Worker con los archivos incluidos (`<nombre>-demo.<subdominio>.workers.dev`), con
   `X-Robots-Tag: noindex` y `robots.txt` que bloquea todo. La subida de archivos de Cloudflare Pages
   desde esta sesión falla porque el proxy reemplaza el token temporal de subida.
