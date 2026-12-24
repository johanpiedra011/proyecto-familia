document.addEventListener("DOMContentLoaded", () => {
  const audio = document.getElementById("musica-fondo");
  const boton = document.getElementById("btn-musica");
  if (!audio || !boton) return;

  audio.volume = 0.6;

  const actualizar = () => {
    const suena = !audio.paused;
    boton.classList.toggle("sonando", suena);
    boton.setAttribute("aria-pressed", String(suena));
    boton.setAttribute("aria-label", suena ? "Pausar música" : "Reproducir música");
  };

  boton.addEventListener("click", () => {
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  });

  audio.addEventListener("play", actualizar);
  audio.addEventListener("pause", actualizar);

  // Intenta sonar sola; si el navegador la bloquea, queda el botón.
  audio.play().catch(() => {});
});

/* carta.js — lo usan las tres cartas.
   Música + (si existe #apertura) pantalla de sello + progreso de lectura + párrafos que aparecen al hacer scroll. */
(function () {
    'use strict';

    var body = document.body;
    var audio = document.getElementById('musica-fondo');
    var btn = document.getElementById('btn-musica');
    var apertura = document.getElementById('apertura');
    var sello = document.getElementById('btn-sello');
    var barra = document.querySelector('#progreso-lectura span');
    var reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var VOLUMEN = 0.6;
    var pausadoPorOcultar = false;

    function vibrar(p) { if (navigator.vibrate) { navigator.vibrate(p); } }

    /* ---------- Música ---------- */
    function marcar(sonando) {
        if (!btn) { return; }
        btn.classList.toggle('sonando', sonando);
        btn.setAttribute('aria-pressed', String(sonando));
        btn.setAttribute('aria-label', sonando ? 'Pausar música' : 'Reproducir música');
    }

    function entradaSuave() {
        if (reducir) { audio.volume = VOLUMEN; return; }
        audio.volume = 0;
        var paso = setInterval(function () {
            var v = audio.volume + 0.04;
            if (v >= VOLUMEN) { audio.volume = VOLUMEN; clearInterval(paso); }
            else { audio.volume = v; }
        }, 120);
    }

    function reproducir(suave) {
        if (!audio) { return; }
        if (suave) { entradaSuave(); } else { audio.volume = VOLUMEN; }
        var p = audio.play();
        if (p && p.then) {
            p.then(function () { marcar(true); })
             .catch(function () { audio.volume = VOLUMEN; marcar(false); });
        } else {
            marcar(!audio.paused);
        }
    }

    function pausar() {
        audio.pause();
        marcar(false);
    }

    if (audio && btn) {
        btn.addEventListener('click', function () {
            if (audio.paused) { reproducir(false); } else { pausar(); }
        });
        audio.addEventListener('play', function () { marcar(true); });
        audio.addEventListener('pause', function () { marcar(false); });

        /* Si cambia de pestaña o bloquea el celular, pausa y retoma al volver */
        document.addEventListener('visibilitychange', function () {
            if (document.hidden && !audio.paused) {
                pausadoPorOcultar = true;
                audio.pause();
            } else if (!document.hidden && pausadoPorOcultar) {
                pausadoPorOcultar = false;
                reproducir(false);
            }
        });
    }

    /* ---------- Progreso de lectura ---------- */
    function iniciarProgreso() {
        if (!barra) { return; }
        var esperando = false;
        function actualizar() {
            esperando = false;
            var total = document.documentElement.scrollHeight - window.innerHeight;
            var p = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 1;
            barra.style.transform = 'scaleX(' + p + ')';
        }
        window.addEventListener('scroll', function () {
            if (!esperando) { esperando = true; requestAnimationFrame(actualizar); }
        }, { passive: true });
        window.addEventListener('resize', actualizar);
        actualizar();
    }

    /* ---------- Párrafos que aparecen al hacer scroll ---------- */
    function iniciarRevelado() {
        var items = [].slice.call(document.querySelectorAll('.tarjeta-carta p:not(.saludo), .tarjeta-carta .firma'));
        if (!items.length) { return; }
        if (!('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('visible'); }); return; }
        items.forEach(function (el) { el.classList.add('revelar'); });
        var io = new IntersectionObserver(function (entradas) {
            var k = 0;
            entradas.forEach(function (e) {
                if (!e.isIntersecting) { return; }
                e.target.style.transitionDelay = (k * 130) + 'ms';
                e.target.classList.add('visible');
                io.unobserve(e.target);
                k++;
            });
        }, { threshold: 0.25, rootMargin: '0px 0px -8% 0px' });
        items.forEach(function (el) { io.observe(el); });
    }

    function iniciarLectura() {
        iniciarProgreso();
        iniciarRevelado();
    }

    /* ---------- Arranque ---------- */
    if (apertura && sello) {
        /* Con sello: el toque da el permiso para que suene la música */
        var abierto = false;
        sello.addEventListener('click', function () {
            if (abierto) { return; }
            abierto = true;
            apertura.classList.add('abriendo');
            vibrar([20, 40, 30]);
            reproducir(true);
            setTimeout(function () {
                apertura.classList.add('salida');
                body.classList.remove('carta-cerrada');
                iniciarLectura();
                setTimeout(function () { apertura.style.display = 'none'; }, 1000);
            }, reducir ? 100 : 800);
        });
    } else {
        /* Sin sello (Mamá y Hermana por ahora): intenta autoplay y deja el botón */
        reproducir(false);
        iniciarLectura();
    }
})();