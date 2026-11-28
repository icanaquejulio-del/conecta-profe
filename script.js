/* ==========================================================
   CONECTA PROFE — cerebro de la página

   Al abrir, solo se ve el INICIO.
   Al dar clic en el menú, aparece UNA sección a la vez.
   Las secciones se guardan en "cache" para no buscarlas dos veces.
   ========================================================== */

/* ---------- 1) Año actual en el pie ---------- */

document.getElementById("anio").textContent = new Date().getFullYear();


/* ---------- 1b) Botón flotante para volver arriba ---------- */

const btnArriba = document.getElementById("btn-arriba");

window.addEventListener("scroll", function () {
  if (window.scrollY > 320) {
    btnArriba.classList.add("visible");
  } else {
    btnArriba.classList.remove("visible");
  }
});

btnArriba.addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: "smooth" });
});


/* ---------- 1c) Menú hamburguesa (solo se ve en celular) ---------- */

const btnMenu = document.getElementById("btn-menu");
const menu = document.getElementById("menu");

function cerrarMenu() {
  if (!menu || !btnMenu) return;
  menu.classList.remove("abierto");
  btnMenu.setAttribute("aria-expanded", "false");
  btnMenu.setAttribute("aria-label", "Abrir menú");
  btnMenu.textContent = "☰";
}

if (btnMenu && menu) {
  btnMenu.addEventListener("click", function () {
    const abierto = menu.classList.toggle("abierto");
    btnMenu.setAttribute("aria-expanded", String(abierto));
    btnMenu.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
    btnMenu.textContent = abierto ? "✕" : "☰";
  });
}

// Escape cierra el menú si está abierto.
document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape") cerrarMenu();
});


/* ---------- 2) Qué archivo corresponde a cada sección ---------- */

const rutas = {
  "inicio": null,                              // no carga nada
  "materias": "materias.html",
  "modalidades": "modalidades.html",
  "profesores": "profesores.html",
  "pedir-clase": "pedir-clase.html"
};

const cache = {};                              // aquí guardamos lo que ya se cargó
const contenido = document.getElementById("contenido");
const enlacesMenu = document.querySelectorAll(".cabecera nav a");
let ultimaPeticion = 0;


/* ---------- 3) Marcar el link activo del menú ---------- */

function marcarActivo(clave) {
  enlacesMenu.forEach(function (enlace) {
    const activo = enlace.dataset.seccion === clave;
    enlace.classList.toggle("activo", activo);

    // aria-current le dice a los lectores de pantalla dónde estamos
    if (activo) {
      enlace.setAttribute("aria-current", "page");
    } else {
      enlace.removeAttribute("aria-current");
    }
  });
}


/* ---------- 4) Mostrar una sección ---------- */

async function mostrar(clave, guardarHistorial = true) {
  if (!(clave in rutas)) return;

  marcarActivo(clave);

  // El inicio solo se ve en Inicio. En las demás secciones se esconde.
  const inicio = document.getElementById("inicio");
  if (inicio) {
    inicio.classList.toggle("oculto", clave !== "inicio");
  }

  // Inicio no trae archivo: solo limpia y vuelve arriba.
  if (clave === "inicio") {
    contenido.innerHTML = "";
    if (guardarHistorial) history.pushState(null, "", "#inicio");
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const numero = ++ultimaPeticion;
  contenido.innerHTML = '<p class="nota cargando"><span class="girador"></span> Cargando…</p>';

  try {
    // Si ya está en la memoria, no vuelve a buscar el archivo.
    if (!cache[clave]) {
      const respuesta = await fetch(rutas[clave]);

      if (!respuesta.ok) {
        throw new Error("No se pudo cargar " + rutas[clave]);
      }

      cache[clave] = await respuesta.text();
    }

    // Si hiciste clic en otro link mientras cargaba, ignora este resultado.
    if (numero !== ultimaPeticion) return;

    contenido.innerHTML = cache[clave];

    if (guardarHistorial) {
      history.pushState(null, "", "#" + clave);
    }

    if (clave === "pedir-clase") {
      inicializarFormulario();
    }

    // Dejar el foco en el título (ayuda a navegar con teclado).
    const titulo = contenido.querySelector("h2");
    if (titulo) {
      titulo.setAttribute("tabindex", "-1");
      titulo.focus({ preventScroll: true });
    }

    contenido.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    contenido.innerHTML =
      '<p class="nota">No se pudo cargar esta sección. ' +
      "Abre la página con el servidor local (no con doble clic).</p>";
    console.error(error);
  }
}


/* ---------- 5) Clics en el menú, botones y materias ---------- */

document.addEventListener("click", async function (evento) {

  // Si el menú está abierto y haces clic fuera de la cabecera, se cierra.
  if (menu && menu.classList.contains("abierto") && !evento.target.closest(".cabecera")) {
    cerrarMenu();
  }

  // Si hiciste clic en una materia del listado...
  const botonMateria = evento.target.closest("[data-materia]");
  if (botonMateria) {
    evento.preventDefault();
    await mostrar("pedir-clase");
    const selector = document.getElementById("materia");
    if (selector) {
      selector.value = botonMateria.dataset.materia;
    }
    return;
  }

  // Si hiciste clic en cualquier enlace o botón con data-seccion...
  const elemento = evento.target.closest("[data-seccion]");
  if (!elemento) return;

  evento.preventDefault(); // evita que el navegador salte solo con el #
  cerrarMenu();            // en celular el menú se cierra al elegir
  mostrar(elemento.dataset.seccion);
});


/* ---------- 6) Botón "atrás" y "adelante" del navegador ---------- */

window.addEventListener("popstate", function () {
  const clave = location.hash.replace("#", "") || "inicio";
  mostrar(clave, false); // no agregamos otra entrada al historial
});


/* ---------- 7) Si la dirección ya trae #algo, abrir esa sección ---------- */

const claveDelLink = location.hash.replace("#", "");
if (claveDelLink && rutas[claveDelLink]) {
  mostrar(claveDelLink, false);
} else {
  marcarActivo("inicio");
}


/* ---------- 8) Formulario (se crea al mostrar Pedir clase) ---------- */

function inicializarFormulario() {
  const formulario = document.getElementById("formulario");
  if (!formulario) return;

  const mensaje = document.getElementById("mensaje");
  const resumen = document.getElementById("resumen");
  const resumenTexto = document.getElementById("resumen-texto");
  const notas = document.getElementById("notas");
  const contador = document.getElementById("contador");

  // Contador de letras del cuadro de texto.
  if (notas && contador) {
    notas.addEventListener("input", function () {
      contador.textContent = notas.value.length + "/300";
    });
  }

  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault(); // no recargar la página

    const nombre = document.getElementById("nombre").value.trim() || "amigo";
    const materia = document.getElementById("materia").value;
    const modalidad = document.getElementById("modalidad").value;
    const ciudad = document.getElementById("ciudad").value.trim();
    const telefono = document.getElementById("telefono").value.trim();

    mensaje.textContent =
      "¡Gracias, " + nombre + "! Tu solicitud de " + materia + " está lista. " +
      "(Por ahora es una demostración: todavía no se envía a ningún servidor.)";

    if (resumen && resumenTexto) {
      resumenTexto.textContent =
        "Nombre: " + nombre +
        " · Materia: " + materia +
        " · Modalidad: " + modalidad +
        " · Zona: " + (ciudad || "Por definir") +
        " · WhatsApp: " + (telefono || "No indicado");
      resumen.hidden = false;
    }

    formulario.reset();
    if (contador) contador.textContent = "0/300";
  });
}
