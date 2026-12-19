# BCM OS

Portafolio estático de Benjamín Corrales Mira basado en el prototipo original
de Claude Design. GitHub Pages sirve la raíz del repositorio sin compilación.
No requiere dependencias, WebGL ni servicios externos.

## Vista local

Ejecuta `python3 -m http.server 8000` desde la raíz y abre
`http://localhost:8000/`. El HTML carga `css/styles.css` y `js/app.js`.

Las aplicaciones admiten los enlaces `#mr`, `#proyectos`, `#sobre-mi`,
`#servicios`, `#contacto`, `#navegador`, `#archivos`, `#ajustes` y `#instagram`.
M&R utiliza la captura real de `images/myr-consultores.webp` y ofrece acceso
directo al sitio original. El navegador ofrece acceso externo y, para otros
sitios HTTPS, una vista integrada opcional. Cada sitio controla si permite
esa vista.

## Recuperar la versión anterior

La etiqueta `backup/pre-bcm-os-v1` identifica el sitio anterior. Para
inspeccionarlo, usa `git switch --detach backup/pre-bcm-os-v1`. Para recuperar
esa versión en GitHub Pages después de publicar BCM OS, revierte el commit
de integración de BCM OS mediante un PR a `main`.

## BCM OS V1.1

Arrastra el bloqueo hacia arriba. Abre Notificaciones y Centro de control
desde sus esquinas superiores y ciérralos desde el título o el agarre del
panel. En Recientes, desplaza horizontalmente las tarjetas y arrastra una
hacia arriba para cerrarla. Usa la barra inferior para volver al inicio o
alternar entre apps con un gesto horizontal.

Mantén presionado un icono para editar su posición, o abre **Distribución
del escritorio** en Ajustes. Desde ahí puedes crear una carpeta, alternar
los widgets y restaurar el orden original. **Sistema** incluye una acción
para volver a bloquear.

La PWA funciona en HTTPS y en localhost. Una primera visita en línea prepara
la interfaz para uso sin conexión. Las imágenes de proyectos visitadas bajo
el control del service worker también se conservan. El navegador virtual
requiere conexión para sitios externos.

`backup/bcm-os-v1.0` conserva la primera versión del sistema. Se mantienen
los efectos CSS y el modo ligero. La integración WebGL anterior sigue
disponible en el historial bajo licencia MIT, pero su coste de inicialización
por software y de repintado al arrastrar desaconseja activarla en esta versión.


## Perfil y proyectos

Configura `instagramUrl` en `js/apps.js` con el enlace HTTPS al perfil
profesional. El acceso se habilita al ingresar la URL. Añade las futuras
entradas al arreglo `projects` del mismo archivo. Una entrada con `app`
abre una aplicación interna. Las demás enlazan al sitio del proyecto.

### Cloudflare Pages y Turnstile

1. Despliega la raíz del repositorio como sitio estático en Cloudflare Pages, con la carpeta `functions/` en la raíz del proyecto y `_routes.json` en la salida. No se requiere un comando de compilación.
2. En Cloudflare Turnstile, crea un widget de tipo **No interactivo** y autoriza los nombres de host de Pages en los que lo usarás. Configura `TURNSTILE_SITE_KEY` como variable de Pages y `TURNSTILE_SECRET_KEY` como secreto. Configura los entornos Preview y Production por separado cuando corresponda.
3. Configura el límite de uso de Pages Functions para que el sitio falle de forma cerrada si alcanza la cuota. Comprueba en un despliegue de prueba que `/js/app.js` devuelve 403 en una sesión nueva y se puede cargar tras completar el arranque.

El HTML de arranque es público. Las funciones protegen los módulos de BCM OS y los recursos de las vistas previas del portafolio. La cookie de sesión es propia del host, dura 12 horas y se invalida al rotar el secreto. Si la comprobación falla, la pantalla de bloqueo presenta un reintento. En GitHub Pages, el arranque sigue siendo estático. Las Pages Functions y la verificación solo se ejecutan en Cloudflare Pages. El service worker de Cloudflare conserva la instalación de la PWA y deja las rutas protegidas bajo control del servidor.

### Recepción de propuestas en Google Sheets

El Apps Script ya desplegado recibe un POST JSON con `nombre`, `correo`, `idea`, `descripcion` y `secret`. Debe responder con JSON y `success: true` después de guardar la propuesta. El archivo `scripts/ideas.gs` corresponde al despliegue anterior y se conserva como referencia histórica.

1. En Cloudflare Pages, configura `IDEAS_WEBHOOK_URL` con la URL del Apps Script terminada en `/exec` y `IDEAS_WEBHOOK_SECRET` como secreto con el valor que espera el script. Conserva las variables de Turnstile existentes.
2. Crea una base de datos D1, aplica [el esquema](scripts/sql/ideas.sql) y vincúlala al proyecto Pages con el nombre `IDEAS_DB`. Usa una base separada para Preview si quieres hacer pruebas aisladas.
3. En el despliegue de prueba, verifica que se confirme una propuesta, que aparezca una única fila y que repetir el mismo contenido devuelva la confirmación sin reenviar el webhook.

La aplicación de GitHub Pages envía al endpoint de `ia-bcm.pages.dev`. Su origen permitido es `https://anymuzzops.github.io` y el navegador no envía cookies a Cloudflare en ese flujo. Las solicitudes desde Cloudflare Pages siguen exigiendo la sesión local de Turnstile.

El filtro antispam admite hasta tres propuestas cada diez minutos por IP. D1 guarda huellas autenticadas del remitente y del contenido durante 24 horas para evitar reenvíos, incluidos los concurrentes o con respuesta incierta. Las huellas vencidas se limpian en lotes al procesar nuevos envíos. El formulario conserva los datos si falta una confirmación del Apps Script.
