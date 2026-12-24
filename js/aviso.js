const pagina = location.pathname.split("/").pop().replace(".html", "");
const nombre = (pagina === "" || pagina === "index") ? "el menú" : "la carta de " + pagina;

if (location.search.includes("yo")) {
  localStorage.setItem("soyYo", "si");
}

if (!localStorage.getItem("soyYo")) {
  emailjs.init("M6mOgrYVdVhsuHy0E");

  emailjs.send("service_ntxn8fx", "template_cx4c8tr", {
    carta: nombre,
    fecha: new Date().toLocaleString("es-CO")
  })
  .catch((error) => console.log("No se envió el aviso:", error));
}