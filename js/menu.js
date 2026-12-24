/* menu.js — mejoras móviles del menú (no modifica auth.js, solo observa) */
(function () {
    'use strict';

    var body = document.body;
    var panel = document.getElementById('panel-clave');
    var form = document.getElementById('form-clave');
    var input = document.getElementById('input-clave');
    var ojo = document.getElementById('btn-ojo');
    var velo = document.getElementById('velo');
    var error = document.getElementById('mensaje-error');
    var reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function vibrar(patron) {
        if (navigator.vibrate) { navigator.vibrate(patron); }
    }

    /* 9. Saludo según la hora */
    (function saludo() {
        var el = document.getElementById('saludo-hora');
        if (!el) { return; }
        var h = new Date().getHours();
        el.textContent = (h >= 19 || h < 6) ? 'Buenas noches'
                       : (h < 12) ? 'Buenos días'
                       : 'Buenas tardes';
    })();

    /* 2 + 3. Destello al tocar y vibración al elegir */
    document.querySelectorAll('.btn-familiar').forEach(function (btn) {
        btn.addEventListener('pointerdown', function (e) {
            if (reducir) { return; }
            var r = btn.getBoundingClientRect();
            var onda = document.createElement('span');
            onda.className = 'onda';
            onda.style.left = (e.clientX - r.left) + 'px';
            onda.style.top = (e.clientY - r.top) + 'px';
            btn.appendChild(onda);
            onda.addEventListener('animationend', function () { onda.remove(); });
        });
        btn.addEventListener('click', function () { vibrar(12); });
    });

    /* 4. Hoja inferior: sincroniza con el panel que abre/cierra auth.js */
    function sincronizarHoja() {
        var abierta = !panel.classList.contains('oculto');
        body.classList.toggle('hoja-abierta', abierta);
        if (!abierta) {
            input.type = 'password';
            ojo.setAttribute('aria-pressed', 'false');
            ojo.setAttribute('aria-label', 'Mostrar contraseña');
        }
    }
    new MutationObserver(sincronizarHoja).observe(panel, { attributes: true, attributeFilter: ['class'] });
    sincronizarHoja();

    velo.addEventListener('click', function () {
        document.getElementById('btn-cancelar').click();
    });

    /* 4. Que el teclado no tape el panel */
    if (window.visualViewport) {
        var vv = window.visualViewport;
        var ajustar = function () {
            var hueco = window.innerHeight - (vv.height + vv.offsetTop);
            document.documentElement.style.setProperty('--teclado', Math.max(0, hueco) + 'px');
        };
        vv.addEventListener('resize', ajustar);
        vv.addEventListener('scroll', ajustar);
        ajustar();
    }

    /* 5. Ojito para mostrar/ocultar la clave */
    ojo.addEventListener('click', function () {
        var visible = input.type === 'password';
        input.type = visible ? 'text' : 'password';
        ojo.setAttribute('aria-pressed', String(visible));
        ojo.setAttribute('aria-label', visible ? 'Ocultar contraseña' : 'Mostrar contraseña');
        input.focus();
    });

    /* 6 + 3. Sacudida y vibración cuando aparece un error */
    new MutationObserver(function () {
        if (!error.textContent.trim()) { return; }
        vibrar([40, 60, 40]);
        if (reducir) { return; }
        panel.classList.remove('sacudir');
        void panel.offsetWidth; // reinicia la animación
        panel.classList.add('sacudir');
    }).observe(error, { childList: true, characterData: true, subtree: true });
    panel.addEventListener('animationend', function () { panel.classList.remove('sacudir'); });

    /* 3. Vibración de éxito: si tras enviar se guardó un permiso nuevo */
    function permisos() {
        var o = {};
        for (var i = 0; i < sessionStorage.length; i++) {
            var k = sessionStorage.key(i);
            if (k.indexOf('acceso_') === 0) { o[k] = sessionStorage.getItem(k); }
        }
        return JSON.stringify(o);
    }
    var antes = '';
    form.addEventListener('submit', function () { antes = permisos(); }, true); // fase de captura
    form.addEventListener('submit', function () {
        setTimeout(function () {
            if (permisos() !== antes) { vibrar([15, 40, 25]); }
        }, 0);
    });

    /* 8. Color de la barra del navegador según el tema */
    var colores = {
        'tema-papa': '#14201f',
        'tema-mama': '#24141a',
        'tema-hermana': '#1c1527',
        'defecto': '#0e0f14'
    };
    var metaTema = document.querySelector('meta[name="theme-color"]');
    function actualizarBarra() {
        var color = colores.defecto;
        Object.keys(colores).forEach(function (t) {
            if (body.classList.contains(t)) { color = colores[t]; }
        });
        metaTema.setAttribute('content', color);
    }
    new MutationObserver(actualizarBarra).observe(body, { attributes: true, attributeFilter: ['class'] });
    actualizarBarra();

    /* 7. Partículas de luz (18, ligeras, se pausan en segundo plano) */
    (function particulas() {
        var c = document.getElementById('particulas');
        if (!c || reducir) { return; }
        var ctx = c.getContext('2d');
        var N = 18, ps = [], w = 0, h = 0, dpr = 1, cuadro = 0, raf = null;
        var color = '#c98d5c';

        function medir() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth;
            h = window.innerHeight;
            c.width = w * dpr;
            c.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        function nueva(inicial) {
            return {
                x: Math.random() * w,
                y: inicial ? Math.random() * h : h + 10,
                r: 1 + Math.random() * 2.2,
                v: 0.15 + Math.random() * 0.35,
                d: Math.random() * Math.PI * 2,
                a: 0.3 + Math.random() * 0.45
            };
        }
        function dibujar() {
            ctx.clearRect(0, 0, w, h);
            if (cuadro++ % 15 === 0) {
                var col = getComputedStyle(body).getPropertyValue('--acento').trim();
                if (col) { color = col; }
            }
            ctx.fillStyle = color;
            for (var i = 0; i < ps.length; i++) {
                var p = ps[i];
                p.y -= p.v;
                p.d += 0.012;
                var x = p.x + Math.sin(p.d) * 14;
                var brillo = 0.55 + 0.45 * Math.sin(p.d * 3);
                ctx.globalAlpha = p.a * brillo * 0.25;
                ctx.beginPath(); ctx.arc(x, p.y, p.r * 3.2, 0, 6.2832); ctx.fill();
                ctx.globalAlpha = p.a * brillo;
                ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.2832); ctx.fill();
                if (p.y < -10) { ps[i] = nueva(false); }
            }
            raf = requestAnimationFrame(dibujar);
        }

        medir();
        for (var i = 0; i < N; i++) { ps.push(nueva(true)); }
        dibujar();

        window.addEventListener('resize', function () {
            if (window.innerWidth !== w) { medir(); } // ignora cambios por teclado/barra
        });
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) { cancelAnimationFrame(raf); raf = null; }
            else if (!raf) { dibujar(); }
        });
    })();
})();