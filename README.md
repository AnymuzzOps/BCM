# BCM
Portafolio de Benjamín Corrales Mira. GitHub Pages sirve el HTML, los estilos y
los recursos directamente desde la raíz del repositorio.

## Vista local

Ejecuta `python3 -m http.server 8000` desde la raíz y abre
`http://localhost:8000/`.

## Capa Liquid Glass

El HTML conserva la navegación y los contenidos. `portfolio.js` carga
`assets/glass.js` en tiempo ocioso y React monta solamente las superficies
ópticas. El motor original comparte un contexto WebGL2, suspende el dibujo
fuera de la vista y deja visibles los estilos CSS si no puede dibujar.
La página sirve directamente los estilos CSS si el usuario prefiere reducir
el movimiento.

Para actualizar la capa, ejecuta `npm ci` y `npm run build`. Incluye
`assets/glass.js` en el commit para que GitHub Pages pueda servirlo sin un
paso de compilación en el despliegue.

`src/liquid-glass/` contiene los archivos originales de Liquid Glass UI
en el commit `240f035e2157ef829b8855ea11abe10dda4d57c6`, bajo licencia MIT.
El ajuste del material, el tinte y la refracción está en `src/glass.tsx`.

## Barra flotante

Arrastra el agarre de puntos para mover la navegación. Al acercarla al borde
superior o inferior se acopla y el navegador conserva la posición. Haz doble
clic o doble toque en el agarre para restablecerla. Con teclado, enfoca el
agarre y pulsa Intro o Espacio para moverla con las flechas. Intro guarda,
Escape cancela e Inicio restablece la posición original.

## Configuración

- Proyectos. Agrega entradas al arreglo `projects` de `portfolio.js`.
- Captura de M&R Consultores. Guarda una captura real del encabezado y portada
  en `images/myr-consultores.webp` (recomendado 1280 × 720) y asigna
  `'./images/myr-consultores.webp'` al campo `image` del proyecto.
- Contacto. Completa las URL oficiales en el arreglo `contacts` de
  `portfolio.js`. Usa `mailto:` para el correo y direcciones HTTPS para
  WhatsApp e Instagram. Cada botón aparece cuando su enlace está configurado.
