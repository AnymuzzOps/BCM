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

1. Crea una hoja de cálculo privada, abre **Extensiones → Apps Script** y copia el contenido de `scripts/ideas.gs`. La primera propuesta crea una pestaña **Ideas**.
2. En **Configuración del proyecto → Propiedades del script**, añade `IDEAS_SPREADSHEET_ID` con el ID de la hoja de cálculo y `IDEAS_WEBHOOK_SECRET` con un secreto aleatorio. Conserva la hoja de cálculo y el proyecto con acceso privado.
3. Despliega Apps Script como **Aplicación web**, ejecutada como el propietario y con acceso **Cualquier usuario**. Autoriza el acceso a la hoja y el envío de correo. La función rechaza solicitudes que carezcan del secreto.
4. En Cloudflare Pages, configura `IDEAS_APPS_SCRIPT_URL` con la URL de despliegue terminada en `/exec` y `IDEAS_WEBHOOK_SECRET` con el mismo valor como secreto. Conserva la configuración de Turnstile del mismo entorno. Separa la hoja y los secretos de Preview y Production si usas ambos.
5. Desde el despliegue de prueba, envía una propuesta y comprueba la fila en **Ideas**, el correo de aviso y la confirmación en BCM OS. También puedes confirmar una recepción pendiente con **Enviar mi idea** en el mismo formulario. El servidor reutiliza el identificador del intento mientras se mantengan los mismos datos.

La integración utiliza la sesión real de Turnstile, un campo trampa y un límite de tres propuestas por sesión en aproximadamente diez minutos. GitHub Pages sigue mostrando la aplicación y la edición navideña, con el envío deshabilitado. Los envíos dependen de las cuotas de Apps Script y MailApp.
