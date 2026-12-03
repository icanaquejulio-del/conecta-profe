# Conecta Profe — mi primera página

Página informativa hecha con **HTML + CSS + un poquito de JavaScript**.
Todavía no tiene base de datos ni servidor de verdad.

## Cómo se ve

Al abrir aparece **solo el inicio**: texto grande, dos botones, un selector
rápido de materias y **"Cómo funciona"** con 3 pasos. Ya no hay que dar clic en
el menú para verlo: ese contenido vive dentro del `index.html`.

Al dar clic en el menú, **el inicio desaparece** y aparece solo una sección
(la cabecera y el pie siguen visibles). Al volver a Inicio, el inicio regresa:

- **Inicio** → limpia la pantalla y vuelve arriba
- **Materias** → haz clic en una materia y se abre el formulario con esa materia ya elegida
- **Modalidades** → virtual o presencial; al pedir la clase queda marcada la elegida
- **Profesores** → ejemplos; al elegir uno se abre el formulario con su materia y modalidad

"Contacto" ya no existe: para abrir el formulario usa el botón **Pedir clase**
del header (o los botones del inicio y de cada profesor).

## Cómo abrirla

Las secciones están en archivos separados, así que hay que abrir la página con
un servidor local (Python ya está instalado). Si el servidor está apagado:

1. Abre PowerShell en esta carpeta.
2. Escribe:

```powershell
& "$env:LOCALAPPDATA\Programs\Python\Python313\python.exe" -m http.server 8000
```

3. En el navegador abre:

```text
http://127.0.0.1:8000
```

Para apagarlo: **Ctrl + C** en PowerShell.

## Estructura (todos los archivos en la misma carpeta)

```text
pagina-clases/
├── index.html            → header, main y footer (siempre visibles)
├── styles.css            → colores, diseño y versión adaptable
├── script.js             → decide qué sección mostrar
├── materias.html         → sección del menú
├── modalidades.html      → sección del menú
├── profesores.html       → sección del menú
├── pedir-clase.html      → el formulario
├── README.md             → esta guía
├── fonts/
│   ├── inter-latin.woff2 → tipografía local
│   └── OFL.txt           → licencia de Inter
└── img/
    ├── logo.png          → logo y favicon
    └── favicon.jpeg      → ícono alternativo
```

Cada link del menú tiene `data-seccion="..."`. El JavaScript lee ese dato,
busca el archivo **en esta misma carpeta** y lo pone dentro de `#contenido`.
Las secciones ya vistas se guardan en memoria (`cache`) para no volver a leerlas.

## Detalles que ya tiene

- Logo ampliado con el nombre "Conecta Profe" y su frase "Clases particulares".
- Menú con el link activo resaltado.
- Botones "Pedir clase" en el header, en el inicio y en cada profesor.
- Botón flotante **↑** para volver arriba al bajar.
- El botón **atrás** del navegador funciona.
- Materias en tarjetas clicables que rellenan el formulario.
- Selector rápido de materias dentro del inicio, con el mismo comportamiento.
- Profesores con **etiquetas Virtual / Presencial** y filtro por materia
  (Todos, Matemáticas, Física, Inglés, Programación y Química).
- Al elegir una materia, queda marcada en el filtro de Profesores.
- Diseño adaptable: 3 columnas en escritorio, 2 en tablet y 1 en celular.
- Formulario con campos obligatorios, contador de letras y mensaje de confirmación.
- **Validación en vivo**: los campos vacíos o el WhatsApp inválido se marcan en rojo.
- Al enviar, aparece un **resumen** con nombre, materia, modalidad, profesor, zona y WhatsApp.
- Botón **Copiar mensaje** para pegar la solicitud en WhatsApp.
- Etiquetas Open Graph y Twitter completas (nombre, idioma, imagen 1254×1254
  con texto alternativo) y enlace canónico para la vista previa al compartir.
- Tipografía **Inter** (variable 400–800) guardada en `fonts/`, con su licencia
  OFL. No depende de Google Fonts en cada visita.
- Estilo azul clásico: hero azul con texto blanco y subrayado amarillo.
- Menú con pastillas, tarjetas redondeadas y botones con sombra suave.
- Botón principal blanco dentro del hero para destacar sobre el azul.
- Encabezados de sección alineados a la izquierda, con `kicker` y línea azul corta.
- Pasos de "Cómo funciona" en el inicio, también en tarjetas. El texto habla del
  flujo futuro: profesores de ejemplo hoy, datos reales después y WhatsApp pendiente.
- Modalidades y profesores llevan su botón "Pedir clase" al final de cada tarjeta.
- Modalidades disponibles por ahora: **Virtual** y **Presencial** (sin "Ambas"),
  cada una con una lista corta de "Qué incluye".
- El mensaje del formulario solo aparece después de enviar.
- Cabecera **fija** al bajar; al abrir una sección se muestra desde arriba,
  sin animación que opaque el texto.
- Acabado visual más prolijo: títulos con peso 800, gris más legible,
  sombras suaves en dos capas, etiqueta pequeña antes de cada título
  (`kicker`) y pie con marca, enlaces y borde azul.
- En "Pedir clase", la explicación del proceso va al costado del formulario
  en escritorio y arriba en tablet y celular.
- En tablet y celular hay un **menú lateral azul** que entra desde la derecha
  con fondo oscuro, 5 enlaces (incluido "Pedir clase"), botón ✕ y cierre al
  tocar fuera. El scroll se bloquea mientras está abierto y las rayas se
  cruzan al abrir. La cabecera nunca se parte en dos filas.
- HTML semántico: `header`, `main` y `footer`; el pie se queda abajo aunque
  la sección sea corta.
- Enlace **Saltar al contenido**: aparece al navegar con Tab y lleva directo
  al contenido principal.
- Pie con enlaces internos a las 5 vistas.
- Las secciones se precargan al pasar el mouse por el menú.
- Botones táctiles de al menos 44 px en tablet y celular, títulos equilibrados
  (`text-wrap: balance`) y sin salto de scroll al abrir el menú.
- Respeta la opción "menos animaciones" del sistema.

## Datos que vendrán después

Los profesores y las materias que se ven ahora son **ejemplos**. Cuando el usuario
envíe la información real por WhatsApp, se reemplazan por esos datos.

Más adelante esa información saldrá de una **base de datos** (PostgreSQL) con una
API en **FastAPI**. Por ahora la página es solo front end: no envía nada a ningún
servidor ni usa WhatsApp todavía.

## En GitHub Pages

- Repo: https://github.com/icanaquejulio-del/conecta-profe
- Web: https://icanaquejulio-del.github.io/conecta-profe/

Para activar Pages (una sola vez):

1. Abre https://github.com/icanaquejulio-del/conecta-profe/settings/pages
2. En **Build and deployment** elige **Deploy from a branch**.
3. Elige la rama `main` y la carpeta `/ (root)`. Guarda.
4. Espera 1 o 2 minutos y abre la web.

Cuando cambies archivos, en esta carpeta:

```powershell
git add .
git commit -m "cambios en la pagina"
git push
```

## Retos para practicar

1. Cambia el color azul: modifica `--azul` en `styles.css`.
2. Cambia el texto grande del inicio en `index.html`.
3. Agrega una materia en `materias.html` (copia un `button` con su `data-materia`).
4. Agrega un profesor en `profesores.html`.
5. Cambia el texto de los 3 pasos en `index.html`.
6. Crea `ayuda.html`, agrégalo a `rutas` en `script.js` y pon un link en el menú.

Cuando termines, seguimos con la parte de servidor (full stack).
