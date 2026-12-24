// Cada página tiene su propia contraseña independiente
const ACCESOS = {
  papa: {
    nombre: "Papá",
    clave: "clave-unica-papa",
    pagina: "papa.html",
    llaveSesion: "acceso_papa",
  },
  mama: {
    nombre: "Mamá",
    clave: "clave-unica-mama",
    pagina: "mama.html",
    llaveSesion: "acceso_mama",
  },
  hermana: {
    nombre: "Hermana",
    clave: "clave-unica-hermana",
    pagina: "hermana.html",
    llaveSesion: "acceso_hermana",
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

  let familiarSeleccionado = null;

  botones.forEach((boton) => {
    boton.addEventListener("click", () => {
      familiarSeleccionado = boton.dataset.familiar;
      const datos = ACCESOS[familiarSeleccionado];

      botones.forEach((b) => b.classList.remove("activo"));
      boton.classList.add("activo");

      limpiarTemas();
      document.body.classList.add(`tema-${familiarSeleccionado}`);

      tituloClave.textContent = `Acceso para ${datos.nombre}`;
      subtituloClave.textContent = `Escribe la contraseña para abrir la carta de ${datos.nombre}.`;
      mensajeError.textContent = "";
      inputClave.value = "";
      panelClave.classList.remove("oculto");
      inputClave.focus();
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

    if (!familiarSeleccionado) {
      mensajeError.textContent = "Primero selecciona una opción del menú.";
      return;
    }

    const datos = ACCESOS[familiarSeleccionado];
    const claveIngresada = inputClave.value.trim();

    if (claveIngresada === datos.clave) {
      sessionStorage.setItem(datos.llaveSesion, "true");
      mensajeError.textContent = "";
      window.location.href = datos.pagina;
    } else {
      mensajeError.textContent = `Contraseña incorrecta para ${datos.nombre}.`;
      inputClave.select();
    }
  });
});
