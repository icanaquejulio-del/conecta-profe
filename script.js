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


/* ---------- 1c) Menú lateral (solo se ve en celular) ---------- */

const btnMenu = document.getElementById("btn-menu");
const btnCerrar = document.getElementById("btn-cerrar");
const fondoMenu = document.getElementById("fondo-menu");
const menu = document.getElementById("menu");

function cerrarMenu(devolverFoco) {
  if (!menu || !btnMenu) return;
  const estabaAbierto = menu.classList.contains("abierto");

  menu.classList.remove("abierto");
  btnMenu.classList.remove("abierto");
  document.body.classList.remove("menu-abierto");
  btnMenu.setAttribute("aria-expanded", "false");
  btnMenu.setAttribute("aria-label", "Abrir menú");

  if (estabaAbierto && devolverFoco) btnMenu.focus();
}

if (btnMenu && menu) {
  btnMenu.addEventListener("click", function () {
    const abierto = !menu.classList.contains("abierto");

    menu.classList.toggle("abierto", abierto);
    btnMenu.classList.toggle("abierto", abierto);
    document.body.classList.toggle("menu-abierto", abierto);
    btnMenu.setAttribute("aria-expanded", String(abierto));
    btnMenu.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");

    if (abierto && btnCerrar) btnCerrar.focus();
  });
}

// Botón ✕ y fondo oscuro: cierran el panel y devuelven el foco.
if (btnCerrar) {
  btnCerrar.addEventListener("click", function () {
    cerrarMenu(true);
  });
}

if (fondoMenu) {
  fondoMenu.addEventListener("click", function () {
    cerrarMenu(true);
  });
}

// Escape cierra el menú y devuelve el foco al botón hamburguesa.
document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape") cerrarMenu(true);
});

// Si hacemos la ventana más grande, el panel ya no debe quedar abierto.
window.addEventListener("resize", function () {
  if (window.innerWidth > 768) cerrarMenu();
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
let materiaFiltro = "Todos";                   // recuerda el filtro de profesores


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


/* ---------- 3b) Filtrar profesores por materia ---------- */

function aplicarFiltro(materia) {
  materiaFiltro = materia || "Todos";

  const tarjetas = document.querySelectorAll("#profesores .profesor");
  const botones = document.querySelectorAll("#profesores .filtro");
  let visibles = 0;

  tarjetas.forEach(function (tarjeta) {
    const materias = (tarjeta.dataset.materias || "").split(" ");
    const coincide =
      materiaFiltro === "Todos" || materias.indexOf(materiaFiltro) !== -1;
    tarjeta.classList.toggle("filtrado", !coincide);
    if (coincide) visibles++;
  });

  botones.forEach(function (boton) {
    const activo = boton.dataset.filtro === materiaFiltro;
    boton.classList.toggle("activo", activo);
    boton.setAttribute("aria-pressed", String(activo));
  });

  const vacio = document.getElementById("filtro-vacio");
  if (vacio) vacio.hidden = visibles !== 0;
}


/* ---------- 3c) Precargar al pasar el mouse ---------- */

const enlacesVistos = new WeakSet();

async function precargar(clave) {
  if (!rutas[clave] || cache[clave]) return;
  try {
    const respuesta = await fetch(rutas[clave]);
    if (respuesta.ok) cache[clave] = await respuesta.text();
  } catch (error) {
    // Si falla, el clic normal ya mostrará el aviso de error.
  }
}

document.addEventListener("mouseover", function (evento) {
  const enlace = evento.target.closest("[data-seccion]");
  if (!enlace || enlacesVistos.has(enlace)) return;
  enlacesVistos.add(enlace);
  precargar(enlace.dataset.seccion);
});


/* ---------- 4) Mostrar una sección ---------- */

// Vuelve al principio sin animación: al cambiar de sección queremos verla entera.
function irAlComienzo() {
  window.scrollTo({ top: 0, behavior: "instant" });
}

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
    irAlComienzo();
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

    if (clave === "profesores") {
      aplicarFiltro(materiaFiltro);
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

    // Siempre empezar por arriba: así el título no queda tapado ni a mitad de página.
    irAlComienzo();
  } catch (error) {
    contenido.innerHTML =
      '<p class="nota">No se pudo cargar esta sección. ' +
      "Abre la página con el servidor local (no con doble clic).</p>";
    console.error(error);
  }
}


/* ---------- 5) Clics en el menú, botones y materias ---------- */

// Si el usuario llega desde una modalidad o desde un profesor,
// dejamos el formulario con esa elección ya marcada.
function aplicarPreferencias(elemento) {
  const modalidad = elemento.dataset.modalidad;
  const profesor = elemento.dataset.profesor;
  const materia = elemento.dataset.profeMateria;

  if (modalidad) {
    const selector = document.getElementById("modalidad");
    if (selector) selector.value = modalidad;
  }

  if (materia) {
    const selector = document.getElementById("materia");
    if (selector) selector.value = materia;
  }

  if (profesor) {
    const selector = document.getElementById("profesor");
    if (selector) selector.value = profesor;
  }
}

document.addEventListener("click", async function (evento) {

  // Si el menú está abierto y haces clic fuera de la cabecera, se cierra.
  if (menu && menu.classList.contains("abierto") && !evento.target.closest(".cabecera")) {
    cerrarMenu();
  }

  // Si hiciste clic en un botón del filtro de profesores...
  const botonFiltro = evento.target.closest("[data-filtro]");
  if (botonFiltro) {
    evento.preventDefault();
    aplicarFiltro(botonFiltro.dataset.filtro);
    return;
  }

  // Si hiciste clic en una materia del listado...
  const botonMateria = evento.target.closest("[data-materia]");
  if (botonMateria) {
    evento.preventDefault();
    const materia = botonMateria.dataset.materia;
    materiaFiltro = materia === "Otra" ? "Todos" : materia;
    await mostrar("pedir-clase");
    const selector = document.getElementById("materia");
    if (selector) {
      selector.value = materia;
    }
    return;
  }

  // Si hiciste clic en cualquier enlace o botón con data-seccion...
  const elemento = evento.target.closest("[data-seccion]");
  if (!elemento) return;

  evento.preventDefault(); // evita que el navegador salte solo con el #
  cerrarMenu();            // en celular el menú se cierra al elegir
  await mostrar(elemento.dataset.seccion);

  if (elemento.dataset.seccion === "pedir-clase") {
    aplicarPreferencias(elemento);
  }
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

// Dirección del backend. En local usa 127.0.0.1:8000.
// Para producción, define window.CONECTA_PROFE_API antes de cargar script.js.
const API_BASE = window.CONECTA_PROFE_API || "http://127.0.0.1:8000";

function inicializarFormulario() {
  const formulario = document.getElementById("formulario");
  if (!formulario) return;

  const mensaje = document.getElementById("mensaje");
  const resumen = document.getElementById("resumen");
  const resumenTexto = document.getElementById("resumen-texto");
  const btnCopiar = document.getElementById("btn-copiar");
  const notas = document.getElementById("notas");
  const contador = document.getElementById("contador");

  // Contador de letras del cuadro de texto.
  if (notas && contador) {
    notas.addEventListener("input", function () {
      contador.textContent = notas.value.length + "/300";
    });
  }

  // Validación en vivo de los campos obligatorios.
  const campos = [
    { id: "nombre", error: "error-nombre" },
    { id: "telefono", error: "error-telefono", telefono: true },
    { id: "ciudad", error: "error-ciudad" }
  ];

  campos.forEach(function (campo) {
    const input = document.getElementById(campo.id);
    const error = document.getElementById(campo.error);
    if (!input || !error) return;

    function validar() {
      const valor = input.value.trim();
      let aviso = "";

      if (!valor) {
        aviso = "Este dato es obligatorio";
      } else if (campo.telefono && !/^\d{7,15}$/.test(valor.replace(/\s/g, ""))) {
        aviso = "Escribe un número de 7 a 15 dígitos";
      }

      input.classList.toggle("invalido", Boolean(aviso));
      input.setAttribute("aria-invalid", aviso ? "true" : "false");
      error.textContent = aviso;
    }

    input.addEventListener("input", validar);
    input.addEventListener("blur", validar);
  });

  // Copiar el resumen para pegarlo en WhatsApp.
  if (btnCopiar) {
    btnCopiar.addEventListener("click", function () {
      const texto =
        "Hola Conecta Profe, quiero pedir una clase.\n" +
        (resumenTexto ? resumenTexto.textContent : "");

      // Forma clásica: funciona incluso si el navegador no da permiso.
      let copiado = false;
      try {
        const temporal = document.createElement("textarea");
        temporal.value = texto;
        temporal.style.position = "fixed";
        temporal.style.opacity = "0";
        document.body.appendChild(temporal);
        temporal.select();
        copiado = document.execCommand("copy");
        temporal.remove();
      } catch (error) {
        copiado = false;
      }

      // Si no funcionó, lo intentamos con la API moderna (sin esperar).
      if (!copiado && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texto).catch(function () {});
        copiado = true;
      }

      btnCopiar.textContent = copiado ? "¡Copiado!" : "No se pudo copiar";
      setTimeout(function () {
        btnCopiar.textContent = "Copiar mensaje";
      }, 1800);
    });
  }

  function validarCampo(input, error, esTelefono) {
    const valor = input.value.trim();
    let aviso = "";

    if (!valor) {
      aviso = "Este dato es obligatorio";
    } else if (esTelefono && !/^\d{7,15}$/.test(valor.replace(/\s/g, ""))) {
      aviso = "Escribe un número de 7 a 15 dígitos";
    }

    input.classList.toggle("invalido", Boolean(aviso));
    input.setAttribute("aria-invalid", aviso ? "true" : "false");
    error.textContent = aviso;
    return !aviso;
  }

  formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault(); // no recargar la página

    const nombreInput = document.getElementById("nombre");
    const telefonoInput = document.getElementById("telefono");
    const ciudadInput = document.getElementById("ciudad");
    const nombreOk = validarCampo(nombreInput, document.getElementById("error-nombre"), false);
    const telefonoOk = validarCampo(telefonoInput, document.getElementById("error-telefono"), true);
    const ciudadOk = validarCampo(ciudadInput, document.getElementById("error-ciudad"), false);

    if (!nombreOk || !telefonoOk || !ciudadOk) {
      const primero = [nombreInput, telefonoInput, ciudadInput].find(function (input) {
        return input.classList.contains("invalido");
      });
      if (primero) primero.focus();
      if (mensaje) mensaje.textContent = "Revisa los campos marcados antes de enviar.";
      return;
    }

    const datos = {
      nombre: nombreInput.value.trim(),
      materia: document.getElementById("materia").value,
      modalidad: document.getElementById("modalidad").value,
      profesor: document.getElementById("profesor").value || null,
      ciudad: ciudadInput.value.trim(),
      telefono: telefonoInput.value.trim().replace(/\s/g, ""),
      notas: document.getElementById("notas").value.trim() || null
    };

    const botonEnviar = formulario.querySelector('button[type="submit"]');
    const textoOriginal = botonEnviar ? botonEnviar.textContent : "";
    if (botonEnviar) {
      botonEnviar.disabled = true;
      botonEnviar.textContent = "Enviando...";
    }
    if (mensaje) mensaje.textContent = "Enviando tu solicitud...";

    try {
      const respuesta = await fetch(API_BASE + "/api/solicitudes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos)
      });

      if (!respuesta.ok) {
        let detalle = "No se pudo guardar la solicitud.";
        try {
          const error = await respuesta.json();
          if (typeof error.detail === "string") detalle = error.detail;
        } catch (e) {
          // Si no viene JSON, usamos el mensaje por defecto.
        }
        throw new Error(detalle);
      }

      const guardada = await respuesta.json();

      mensaje.textContent =
        "¡Gracias, " + datos.nombre + "! Tu solicitud de " + datos.materia +
        " quedó registrada. Pronto te contactaremos.";

      if (resumen && resumenTexto) {
        resumenTexto.textContent =
          "Solicitud #" + guardada.id +
          " · Nombre: " + guardada.nombre +
          " · Materia: " + guardada.materia +
          " · Modalidad: " + guardada.modalidad +
          " · Profesor: " + (guardada.profesor || "Sin preferencia") +
          " · Zona: " + guardada.ciudad +
          " · WhatsApp: " + guardada.telefono;
        resumen.hidden = false;
      }

      formulario.reset();
      campos.forEach(function (campo) {
        const input = document.getElementById(campo.id);
        const error = document.getElementById(campo.error);
        if (input) {
          input.classList.remove("invalido");
          input.removeAttribute("aria-invalid");
        }
        if (error) error.textContent = "";
      });
      if (contador) contador.textContent = "0/300";
    } catch (error) {
      mensaje.textContent =
        "No se pudo enviar ahora. Verifica que el backend esté encendido e inténtalo otra vez. " +
        "Mientras tanto, puedes copiar tu mensaje.";

      if (resumen && resumenTexto) {
        resumenTexto.textContent =
          "Nombre: " + datos.nombre +
          " · Materia: " + datos.materia +
          " · Modalidad: " + datos.modalidad +
          " · Profesor: " + (datos.profesor || "Sin preferencia") +
          " · Zona: " + datos.ciudad +
          " · WhatsApp: " + datos.telefono;
        resumen.hidden = false;
      }
      console.error(error);
    } finally {
      if (botonEnviar) {
        botonEnviar.disabled = false;
        botonEnviar.textContent = textoOriginal;
      }
    }
  });
}
