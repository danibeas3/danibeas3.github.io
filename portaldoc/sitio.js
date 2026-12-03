'use strict';

const movimientoReducido = matchMedia('(prefers-reduced-motion: reduce)');

const menu = document.querySelector('#menu');
const botonMenu = document.querySelector('.menu-toggle');
botonMenu.hidden = false;
function abrirMenu(abierto) {
    botonMenu.setAttribute('aria-expanded', String(abierto));
    botonMenu.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
}
botonMenu.addEventListener('click', () => abrirMenu(botonMenu.getAttribute('aria-expanded') === 'false'));
menu.addEventListener('click', evento => { if (evento.target.closest('a')) abrirMenu(false); });
document.addEventListener('keydown', evento => {
    if (evento.key === 'Escape' && botonMenu.getAttribute('aria-expanded') === 'true') {
        abrirMenu(false);
        botonMenu.focus();
    }
});

const tabs = [...document.querySelectorAll('.tour-tabs [role="tab"]')];
function seleccionar(tab, foco = false) {
    for (const candidato of tabs) {
        const activo = candidato === tab;
        candidato.tabIndex = activo ? 0 : -1;
        candidato.setAttribute('aria-selected', String(activo));
        const panel = document.getElementById(candidato.getAttribute('aria-controls'));
        panel.hidden = !activo;
        panel.classList.toggle('is-entering', activo);
    }
    if (foco) tab.focus();
}
tabs.forEach((tab, indice) => {
    tab.addEventListener('click', () => seleccionar(tab));
    tab.addEventListener('keydown', evento => {
        const teclas = {ArrowRight: (indice + 1) % tabs.length, ArrowLeft: (indice + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1};
        if (Object.hasOwn(teclas, evento.key)) {
            evento.preventDefault();
            seleccionar(tabs[teclas[evento.key]], true);
        }
    });
});
const vistasEnlazadas = {'#horas': tabs[1], '#como-funciona': tabs[1], '#expediente': tabs[2]};
function seleccionarEnlace(fragmento) {
    const tab = vistasEnlazadas[fragmento];
    if (tab) {
        seleccionar(tab);
        document.querySelector('#producto').scrollIntoView();
    }
}
window.addEventListener('hashchange', () => seleccionarEnlace(location.hash));
document.querySelector('.hero-index').addEventListener('click', evento => {
    const fragmento = evento.target.closest('a')?.hash;
    if (fragmento === location.hash) seleccionarEnlace(fragmento);
});
seleccionarEnlace(location.hash);

const telefono = document.querySelector('.phone');
const fichaje = document.querySelector('#demo-fichaje');
let turno = 0;
fichaje.addEventListener('click', () => {
    turno = (turno + 1) % 3;
    const dentro = turno === 1;
    telefono.toggleAttribute('data-dentro', dentro);
    fichaje.querySelector('span').textContent = ['Simular entrada', 'Simular salida', 'Repetir simulación'][turno];
    document.querySelector('#status-fichaje span').textContent = dentro ? 'Dentro del centro' : 'Fuera del centro';
    document.querySelector('#hora-demo').textContent = turno === 2 ? '09:45' : '09:00';
    document.querySelector('#detalle-fichaje').textContent = ['Sin registros en la demo', 'Entrada a las 09:00', '09:00–09:45 · 45 minutos'][turno];
});

const canvas = document.querySelector('.portal-field');
const pausa = document.querySelector('.effect-toggle');
const grafico = canvas.getContext('2d');
if (grafico) {
    let ancho, alto, escala;
    let raf = 0;
    let anterior = 0;
    let visible = false;
    let detenido = false;
    const puntero = {x: 0, y: 0, objetivoX: 0, objetivoY: 0};
    function dibujar(t) {
        grafico.clearRect(0, 0, ancho, alto);
        const centroX = ancho * .59 + puntero.x * 17;
        const centroY = alto * .54 + puntero.y * 12;
        const tiempo = t / 1000;
        const radio = Math.max(ancho, alto) * .68;
        const color = grafico.createLinearGradient(0, alto * .9, ancho, alto * .17);
        color.addColorStop(0, '#172b2310');
        color.addColorStop(.34, '#bbf486ae');
        color.addColorStop(.7, '#c2fa7bc2');
        color.addColorStop(1, '#79db9640');
        for (let linea = 0; linea < 28; linea++) {
            const fase = linea * .118;
            grafico.beginPath();
            for (let n = 0; n <= 88; n++) {
                const angulo = n / 88 * Math.PI * 2;
                const distorsion = 1 + .21 * Math.sin(2 * angulo + fase + tiempo * .43) + .105 * Math.cos(3 * angulo - tiempo * .29 + fase);
                const vuelta = radio * (.235 + linea * .0195) * distorsion;
                const x = centroX + Math.cos(angulo) * vuelta + Math.sin(angulo) * vuelta * .25;
                const y = centroY + Math.sin(angulo) * vuelta * .62 - Math.cos(angulo) * vuelta * .53;
                if (!n) grafico.moveTo(x, y); else grafico.lineTo(x, y);
            }
            grafico.lineWidth = linea % 7 === 0 ? 1.55 : .8;
            grafico.globalAlpha = linea % 7 === 0 ? .8 : .39;
            grafico.strokeStyle = color;
            grafico.stroke();
        }
        grafico.globalAlpha = 1;

        const pulso = (tiempo * .27) % (Math.PI * 2);
        for (let destello = 0; destello < 3; destello++) {
            const angulo = pulso + destello * .34 + 1.8;
            const vuelta = radio * (.64 + destello * .038) * (1 + .21 * Math.sin(2 * angulo + tiempo * .43));
            const x = centroX + Math.cos(angulo) * vuelta + Math.sin(angulo) * vuelta * .25;
            const y = centroY + Math.sin(angulo) * vuelta * .62 - Math.cos(angulo) * vuelta * .53;
            const halo = grafico.createRadialGradient(x, y, 0, x, y, 13);
            halo.addColorStop(0, '#ddffa6e6');
            halo.addColorStop(.17, '#c6f47b95');
            halo.addColorStop(1, '#c6f47b00');
            grafico.fillStyle = halo;
            grafico.fillRect(x - 13, y - 13, 26, 26);
        }
    }
    const puedeAnimar = () => visible && !document.hidden && !detenido && !movimientoReducido.matches;
    function fotograma(t) {
        if (!puedeAnimar()) { raf = 0; return; }
        if (t - anterior >= 33) {
            anterior = t;
            if (Math.abs(puntero.objetivoX - puntero.x) + Math.abs(puntero.objetivoY - puntero.y) > .001) {
                puntero.x += (puntero.objetivoX - puntero.x) * .1;
                puntero.y += (puntero.objetivoY - puntero.y) * .1;
                marco.style.setProperty('--visual-x', `${puntero.x * 17}px`);
                marco.style.setProperty('--visual-y', `${puntero.y * 13}px`);
                marco.style.setProperty('--card-x', `${puntero.x * -21}px`);
                marco.style.setProperty('--card-y', `${puntero.y * -17}px`);
            }
            dibujar(t);
        }
        raf = requestAnimationFrame(fotograma);
    }
    function iniciar() { if (puedeAnimar() && !raf) raf = requestAnimationFrame(fotograma); }
    const marco = canvas.parentElement;
    new ResizeObserver(() => {
        ancho = marco.clientWidth;
        alto = marco.clientHeight;
        escala = Math.min(devicePixelRatio, 1.5);
        canvas.width = ancho * escala;
        canvas.height = alto * escala;
        grafico.setTransform(escala, 0, 0, escala, 0, 0);
        dibujar(anterior);
    }).observe(marco);
    new IntersectionObserver(([evento]) => { visible = evento.isIntersecting; iniciar(); }).observe(marco);
    marco.addEventListener('pointermove', evento => {
        if (evento.pointerType !== 'mouse') return;
        const rectangulo = marco.getBoundingClientRect();
        puntero.objetivoX = (evento.clientX - rectangulo.left) / ancho - .5;
        puntero.objetivoY = (evento.clientY - rectangulo.top) / alto - .5;
    });
    marco.addEventListener('pointerleave', () => { puntero.objetivoX = puntero.objetivoY = 0; });
    pausa.addEventListener('click', () => {
        detenido = !detenido;
        pausa.setAttribute('aria-pressed', String(detenido));
        pausa.setAttribute('aria-label', detenido ? 'Reanudar el efecto visual' : 'Pausar el efecto visual');
        pausa.firstElementChild.textContent = detenido ? '▶' : 'Ⅱ';
        iniciar();
    });
    function adaptarMovimiento() {
        pausa.hidden = movimientoReducido.matches;
        if (movimientoReducido.matches) {
            for (const propiedad of ['--visual-x', '--visual-y', '--card-x', '--card-y']) marco.style.removeProperty(propiedad);
        }
        iniciar();
    }
    movimientoReducido.addEventListener('change', adaptarMovimiento);
    document.addEventListener('visibilitychange', iniciar);
    adaptarMovimiento();
}

const contacto = document.querySelector('#enquiry-form');
const enviar = document.querySelector('#enquiry-submit');
const estado = document.querySelector('#enquiry-status');
const produccion = location.origin === 'https://portaldoc.daniruiz.com';
const api = 'https://portaldoc-contact.dani-ruizporcel.workers.dev';
let captcha;
function informar(mensaje, error = false) {
    estado.textContent = mensaje;
    estado.toggleAttribute('data-error', error);
    estado.hidden = false;
}

async function prepararContacto() {
    try {
        const respuesta = await fetch(`${api}/config`, {signal: AbortSignal.timeout(10000)});
        if (!respuesta.ok) throw new Error('Configuración de contacto no disponible');
        const {siteKey} = await respuesta.json();
        if (!siteKey) throw new Error('Verificación no disponible');
        await new Promise((resolver, rechazar) => {
            const script = document.createElement('script');
            script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
            script.async = true;
            script.onload = resolver;
            script.onerror = rechazar;
            document.head.append(script);
        });
        captcha = window.turnstile.render('#contact-verification', {
            sitekey: siteKey, action: 'contact', theme: 'light', size: 'flexible',
            callback: () => { if (contacto.dataset.enviado !== '1' && !contacto.hasAttribute('aria-busy')) enviar.disabled = false; },
            'expired-callback': () => { enviar.disabled = true; window.turnstile.reset(captcha); },
            'error-callback': () => { enviar.disabled = true; informar('La verificación no está disponible. Puedes escribir a contacto@daniruiz.com.', true); },
        });
    } catch {
        informar('El envío directo no está disponible. Puedes escribir a contacto@daniruiz.com.', true);
    }
}

if (produccion) {
    const vigilarContacto = new IntersectionObserver(([evento], observador) => {
        if (evento.isIntersecting) { observador.disconnect(); prepararContacto(); }
    }, {rootMargin: '350px'});
    vigilarContacto.observe(contacto);
} else {
    document.querySelector('#enquiry-note').textContent = 'Vista previa. Puedes probar el formulario con datos ficticios.';
    enviar.textContent = 'Probar formulario';
    enviar.disabled = false;
}
contacto.addEventListener('submit', async evento => {
    evento.preventDefault();
    if (!contacto.reportValidity() || contacto.hasAttribute('aria-busy') || contacto.dataset.enviado === '1') return;
    if (!produccion) { informar('Formulario validado. La prueba se ha quedado en este navegador.'); estado.focus(); return; }
    const token = window.turnstile?.getResponse(captcha);
    if (!token) { informar('Completa la verificación para enviar la consulta.', true); return; }
    const datos = new FormData(contacto);
    const cuerpo = Object.fromEntries(['name', 'centre', 'email', 'teachers', 'message', 'website'].map(campo => [campo, String(datos.get(campo) ?? '').trim()]));
    contacto.setAttribute('aria-busy', 'true');
    enviar.disabled = true;
    enviar.textContent = 'Enviando consulta…';
    try {
        const respuesta = await fetch(`${api}/contact`, {
            method: 'POST', headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({...cuerpo, token}), signal: AbortSignal.timeout(25000),
        });
        const resultado = await respuesta.json();
        if (!respuesta.ok || !resultado.success) throw new Error(resultado.error || 'No se pudo confirmar el envío.');
        contacto.dataset.enviado = '1';
        contacto.reset();
        enviar.textContent = 'Consulta enviada';
        informar(resultado.message || 'Consulta enviada. Dani Ruiz se pondrá en contacto contigo.');
    } catch (error) {
        informar(error.name === 'TypeError' || error.name === 'TimeoutError'
            ? 'La conexión se interrumpió. Espera antes de volver a enviar o escribe a contacto@daniruiz.com.' : error.message, true);
        enviar.textContent = 'Enviar consulta';
        window.turnstile.reset(captcha);
    } finally {
        contacto.removeAttribute('aria-busy');
        estado.focus({preventScroll: true});
    }
});
