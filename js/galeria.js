/* galeria.js — mini galería del menú. Lee las fotos del HTML, no hay que tocar este archivo para agregar o quitar fotos. */
(function () {
    'use strict';

    var galeria = document.getElementById('galeria');
    if (!galeria) { return; }

    var fotos = [].slice.call(galeria.querySelectorAll('.foto'));
    var n = fotos.length;
    if (!n) { return; }

    var pista = galeria.querySelector('.galeria-pista');
    var leyenda = galeria.querySelector('.galeria-leyenda');
    var contPuntos = galeria.querySelector('.galeria-puntos');
    var reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var TIEMPO = 5000;     // milisegundos entre fotos
    var actual = 0;
    var timer = null;
    var tLeyenda = null;

    /* Puntos */
    var puntos = fotos.map(function (_, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'punto';
        b.setAttribute('aria-label', 'Ver foto ' + (i + 1));
        b.addEventListener('click', function () { ir(i); reiniciar(); });
        contPuntos.appendChild(b);
        return b;
    });
    if (n < 2) { contPuntos.hidden = true; }

    /* Foto que no carga (aún no existe): muestra recuadro de ayuda */
    fotos.forEach(function (f) {
        var img = f.querySelector('img');
        if (!img) { f.classList.add('sin-foto'); return; }
        img.addEventListener('error', function () { f.classList.add('sin-foto'); });
        if (img.complete && img.naturalWidth === 0) { f.classList.add('sin-foto'); }
    });

    function ponerLeyenda(texto) {
        clearTimeout(tLeyenda);
        leyenda.classList.remove('visible');
        tLeyenda = setTimeout(function () {
            leyenda.textContent = texto || '';
            leyenda.classList.add('visible');
        }, 250);
    }

    function ir(i) {
        i = (i + n) % n;
        fotos[actual].classList.remove('activa');
        puntos[actual].classList.remove('activo');
        puntos[actual].removeAttribute('aria-current');
        actual = i;
        fotos[actual].classList.add('activa');
        puntos[actual].classList.add('activo');
        puntos[actual].setAttribute('aria-current', 'true');
        ponerLeyenda(fotos[actual].getAttribute('data-leyenda'));
    }

    /* Cambio automático (se detiene si hay panel abierto, pestaña oculta o poco movimiento) */
    function tick() {
        if (document.hidden || document.body.classList.contains('hoja-abierta')) { return; }
        ir(actual + 1);
    }
    function iniciar() {
        if (reducir || n < 2) { return; }
        clearInterval(timer);
        timer = setInterval(tick, TIEMPO);
    }
    function detener() { clearInterval(timer); timer = null; }
    function reiniciar() { detener(); iniciar(); }

    /* Deslizar con el dedo */
    var x0 = null;
    pista.addEventListener('pointerdown', function (e) {
        x0 = e.clientX;
        detener();
    });
    pista.addEventListener('pointerup', function (e) {
        if (x0 !== null) {
            var dx = e.clientX - x0;
            if (Math.abs(dx) > 40) { ir(actual + (dx < 0 ? 1 : -1)); }
        }
        x0 = null;
        iniciar();
    });
    pista.addEventListener('pointercancel', function () { x0 = null; iniciar(); });

    /* Teclado (por si se ve en computador) */
    galeria.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { ir(actual + 1); reiniciar(); }
        if (e.key === 'ArrowLeft')  { ir(actual - 1); reiniciar(); }
    });

    /* Arranque */
    fotos[0].classList.add('activa');
    puntos[0].classList.add('activo');
    puntos[0].setAttribute('aria-current', 'true');
    leyenda.textContent = fotos[0].getAttribute('data-leyenda') || '';
    leyenda.classList.add('visible');
    iniciar();

    document.addEventListener('visibilitychange', function () {
        if (document.hidden) { detener(); } else { iniciar(); }
    });
})();
