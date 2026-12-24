// Cada página tiene su propio reto (la primera letra de "correcta" debe coincidir con una opción)
const ACCESOS = {
  papa: {
    nombre: "Papá",
    pagina: "papa.html",
    llaveSesion: "acceso_papa",
    titulo: "Enciende la moto 🏍️",
    pregunta: "¿Qué me decía usted cuando me daba plata cada fin de semana?",
    opciones: [
      "No se la gaste toda",
      "Tenga, para que no esté pelado",
      "Eso se lo descuento",
    ],
    correcta: "Tenga, para que no esté pelado",
    error: "La moto no prendió 😅 Intente otra vez.",
    exito: "¡Brum, brum! 🏍️",
  },
  mama: {
    nombre: "Mamá",
    pagina: "mama.html",
    llaveSesion: "acceso_mama",
    titulo: "¿Cuál es mi Johan? 🍄",
    pregunta: "¿Qué corte tenía su pequeñito?",
    opciones: ["Cresta", "Corte de hongo", "Totalmente calvo"],
    correcta: "Corte de hongo",
    error: "¿Segura que usted es mi mamá? 🤨",
    exito: "¡Esa sí es mi madrecita! 💗",
  },
  hermana: {
    nombre: "Hermana",
    pagina: "hermana.html",
    llaveSesion: "acceso_hermana",
    titulo: "El arma secreta 👟",
    pregunta: "¿Con qué me pegas cuando te saco la rabia?",
    opciones: ["Una almohada", "Un zapato", "El control remoto"],
    correcta: "Un zapato",
    error: "Acceso denegado, princesa 👑",
    exito: "¡Auch! Sí eres tú 👑",
  },
};

function limpiarTemas() {
  document.body.classList.remove("tema-papa", "tema-mama", "tema-hermana");
}

function protegerCarta(llaveSesion) {
  const autorizado = sessionStorage.getItem(llaveSesion);
  if (autorizado !== "true") {
    window.location.href = "index.html";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const botones = document.querySelectorAll(".btn-familiar");
  const panelClave = document.getElementById("panel-clave");
  const formClave = document.getElementById("form-clave");
  const tituloClave = document.getElementById("titulo-clave");
  const subtituloClave = document.getElementById("subtitulo-clave");
  const inputClave = document.getElementById("input-clave");
  const btnCancelar = document.getElementById("btn-cancelar");
  const mensajeError = document.getElementById("mensaje-error");

  if (!formClave || !panelClave) return;

  // Se ocultan el campo de contraseña y el botón "Entrar"
  const estilo = document.createElement("style");
  estilo.textContent = `
    #form-clave .campo-clave, #form-clave .btn-entrar { display: none !important; }
    .opciones-reto { display: grid; gap: 10px; margin-bottom: 14px; }
    .opcion-reto { font: inherit; color: inherit; padding: 13px 16px; cursor: pointer;
      background: rgba(255,255,255,.07); border: 1px solid var(--acento, #c98d5c); border-radius: 12px; }
    .opcion-reto:hover, .opcion-reto:focus-visible { background: rgba(255,255,255,.18); }
  `;
  document.head.appendChild(estilo);

  const opciones = document.createElement("div");
  opciones.className = "opciones-reto";
  formClave.prepend(opciones);

  let familiarSeleccionado = null;
  let abriendo = false;

  botones.forEach((boton) => {
    boton.addEventListener("click", () => {
      familiarSeleccionado = boton.dataset.familiar;
      const datos = ACCESOS[familiarSeleccionado];

      botones.forEach((b) => b.classList.remove("activo"));
      boton.classList.add("activo");

      limpiarTemas();
      document.body.classList.add(`tema-${familiarSeleccionado}`);

      tituloClave.textContent = datos.titulo;
      subtituloClave.textContent = datos.pregunta;
      mensajeError.textContent = "";
      inputClave.value = "";

      opciones.textContent = "";
      datos.opciones
        .slice()
        .sort(() => Math.random() - 0.5)
        .forEach((texto) => {
          const opcion = document.createElement("button");
          opcion.type = "button";
          opcion.className = "opcion-reto";
          opcion.textContent = texto;
          opcion.addEventListener("click", () => {
            inputClave.value = texto;
            formClave.requestSubmit();
          });
          opciones.appendChild(opcion);
        });

      panelClave.classList.remove("oculto");
    });
  });

  if (btnCancelar) {
    btnCancelar.addEventListener("click", () => {
      familiarSeleccionado = null;
      botones.forEach((b) => b.classList.remove("activo"));
      limpiarTemas();
      panelClave.classList.add("oculto");
      inputClave.value = "";
      mensajeError.textContent = "";
    });
  }

  formClave.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (!familiarSeleccionado || abriendo) return;

    const datos = ACCESOS[familiarSeleccionado];

    if (inputClave.value === datos.correcta) {
      abriendo = true;
      sessionStorage.setItem(datos.llaveSesion, "true");
      mensajeError.textContent = datos.exito;
      setTimeout(() => {
        abriendo = false;
        window.location.href = datos.pagina;
      }, 1200);
    } else {
      mensajeError.textContent = datos.error;
    }
  });
});
