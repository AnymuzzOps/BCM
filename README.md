# BCM OS

Portafolio estático de Benjamín Corrales Mira basado en el prototipo original
de Claude Design. GitHub Pages sirve la raíz del repositorio sin compilación.
No requiere dependencias, WebGL ni servicios externos.

## Vista local

Ejecuta `python3 -m http.server 8000` desde la raíz y abre
`http://localhost:8000/`. El HTML carga `css/styles.css` y `js/app.js`.

Las aplicaciones admiten los enlaces `#mr`, `#proyectos`, `#sobre-mi`,
`#servicios`, `#contacto`, `#navegador`, `#archivos`, `#ajustes` y `#lab`.
M&R utiliza la captura real de `images/myr-consultores.webp` y ofrece acceso
directo al sitio original. El navegador ofrece acceso externo y, para otros
sitios HTTPS, una vista integrada opcional. Cada sitio controla si permite
esa vista.

## Recuperar la versión anterior

La etiqueta `backup/pre-bcm-os-v1` identifica el sitio anterior. Para
inspeccionarlo, usa `git switch --detach backup/pre-bcm-os-v1`. Para recuperar
esa versión en GitHub Pages después de publicar BCM OS, revierte el commit
de integración de BCM OS mediante un PR a `main`.
