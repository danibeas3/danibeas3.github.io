import { gsap, ScrollTrigger, ScrollToPlugin } from '../vendor/gsap.esm.min.js';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

const STOPS = {
  escenario1: 0,
  escenario2: 0.25,
  escenario3: 0.51,
  escenario4: 0.76,
  escenario5: 1.0,
};

// Centro y dimensiones exactas de la pantalla cian dentro de imagenes/pc.png (453x379)
const PC_SCREEN = {
  cx: 0.3974,
  cy: 0.2823,
  w: 0.7329,
  h: 0.4908,
};

function getSceneFromProgress(progress) {
  if (progress < 0.14) return 'escenario1';
  if (progress < 0.39) return 'escenario2';
  if (progress < 0.64) return 'escenario3';
  if (progress < 0.89) return 'escenario4';
  return 'escenario5';
}

export function initStorytelling({ onSceneChange, getEsc4SkyColor } = {}) {
  const track = document.getElementById('story-track');
  const stage = document.getElementById('story-stage');
  const backdrop = document.getElementById('story-backdrop');
  const esc1 = document.getElementById('escenario1');
  const esc2 = document.getElementById('escenario2');
  const esc3 = document.getElementById('escenario3');
  const esc4 = document.getElementById('escenario4');
  const esc5 = document.getElementById('escenario5');
  const cam = esc1?.querySelector('.esc1-camera');
  const pc = document.getElementById('pc');
  const progressNav = document.getElementById('story-progress');
  const progressFill = document.getElementById('story-progress-fill');
  const progressDots = progressNav ? Array.from(progressNav.querySelectorAll('.story-dot')) : [];

  if (!track || !stage || !backdrop || !esc1 || !esc2 || !esc3 || !esc4 || !esc5 || !cam || !pc) {
    return { isActive: () => false, refreshEsc4Sky: () => {} };
  }

  const skyColor = () => (typeof getEsc4SkyColor === 'function' ? getEsc4SkyColor() : '#FDECEA');

  let activeMode = false;
  let lastProgress = 0;
  let lastScene = 'escenario1';

  const metrics = {
    originX: 0,
    originY: 0,
    scale: 5.5,
    dx: 0,
    dy: 0,
  };

  function recomputeMetrics() {
    const prevTransform = cam.style.transform;
    const prevOrigin = cam.style.transformOrigin;
    cam.style.transform = 'none';
    cam.style.transformOrigin = '0px 0px';

    const stageRect = stage.getBoundingClientRect();
    const pcRect = pc.getBoundingClientRect();

    cam.style.transform = prevTransform;
    cam.style.transformOrigin = prevOrigin;

    const vw = stageRect.width || window.innerWidth;
    const vh = stageRect.height || window.innerHeight;
    const localLeft = pcRect.left - stageRect.left;
    const localTop = pcRect.top - stageRect.top;

    const screenW = pcRect.width * PC_SCREEN.w;
    const screenH = pcRect.height * PC_SCREEN.h;
    const screenCX = localLeft + pcRect.width * PC_SCREEN.cx;
    const screenCY = localTop + pcRect.height * PC_SCREEN.cy;

    metrics.originX = screenCX;
    metrics.originY = screenCY;
    metrics.scale = Math.max(vw / Math.max(screenW, 1), vh / Math.max(screenH, 1)) * 1.12;
    metrics.dx = vw / 2 - screenCX;
    metrics.dy = vh / 2 - screenCY;

    gsap.set(cam, { transformOrigin: `${metrics.originX}px ${metrics.originY}px` });
  }

  function updateActiveUI(progress) {
    lastProgress = progress;
    const sceneId = getSceneFromProgress(progress);
    lastScene = sceneId;

    esc1.classList.toggle('is-zooming', progress > 0.012);

    if (progressFill) {
      progressFill.style.transform = `scaleY(${Math.max(0, Math.min(1, progress))})`;
    }

    if (progressNav) {
      progressNav.setAttribute('data-theme', sceneId);
    }

    progressDots.forEach((dot) => {
      const isCurrent = dot.dataset.scene === sceneId;
      dot.classList.toggle('active', isCurrent);
      if (isCurrent) {
        dot.setAttribute('aria-current', 'step');
      } else {
        dot.removeAttribute('aria-current');
      }
    });

    if (typeof onSceneChange === 'function') {
      onSceneChange(sceneId, progress);
    }
  }

  const mm = gsap.matchMedia();

  // =====================================================
  // DESKTOP: Scrollytelling continuo con cámara fijada
  // =====================================================
  mm.add('(min-width: 769px) and (prefers-reduced-motion: no-preference)', () => {
    activeMode = true;
    document.documentElement.classList.add('story-active');

    recomputeMetrics();

    // Estados iniciales de escenas y capas de transición
    gsap.set(backdrop, { backgroundColor: '#E94E5D' });
    gsap.set(esc1, { autoAlpha: 1, pointerEvents: 'auto' });
    gsap.set([esc2, esc3, esc4, esc5], { autoAlpha: 0, pointerEvents: 'none' });
    gsap.set(['.story-clouds-transition', '.story-horizon-curtain'], { autoAlpha: 0 });
    gsap.set('#story-sky-bridge', { opacity: 0, y: -25 });

    // Centrado 1:1 con el original (CSS transform está neutralizado en storytelling.css)
    gsap.set('#montañas', { xPercent: -50, x: 0, y: 0 });
    gsap.set('#escenario3 .estrellas-contenedor', { xPercent: -50, yPercent: -45, x: 0, y: 0 });
    gsap.set('#escenario5 .rafaga-wrap-2, #escenario5 .rafaga-wrap-3', { yPercent: -50, x: 0, y: 0 });

    const bloques = gsap.utils.toArray('#escenario2 .bloques li');
    const estrellasPuntos = gsap.utils.toArray('#escenario3 .estrella');
    const globos = gsap.utils.toArray('#escenario4 .globo-item');
    const codeLines = gsap.utils.toArray('#escenario1 .pc-code-line');
    const bridgeStars = gsap.utils.toArray('.story-sky-bridge .bridge-star');
    const formParts = gsap.utils.toArray(
      '#escenario5 .formulario-contacto .contacto-cabecera, #escenario5 .formulario-contacto .fila-input, #escenario5 .formulario-contacto form > label, #escenario5 .formulario-contacto .contacto-acciones, #escenario5 .formulario-contacto .contacto-canales'
    );

    // Timeline maestra normalizada a duración 100
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.65,
        invalidateOnRefresh: true,
        onRefreshInit: recomputeMetrics,
        onUpdate: (self) => updateActiveUI(self.progress),
      },
    });

    tl.to({}, { duration: 100 }, 0);

    // -------------------------------------------------
    // 1 → 2 (t = 0..24): Entrar al mundo dentro del iMac
    // -------------------------------------------------
    tl.to('#escenario1 .scroll-cue', { autoAlpha: 0, y: 12, duration: 1.8, ease: 'power1.out' }, 0);

    // Paralaje 2.5D: elementos de pared retroceden suave, objetos de mesa salen más rápido
    tl.to('#escenario1 .presentacion', { y: -75, autoAlpha: 0, duration: 4.8, ease: 'power1.in' }, 0.4);
    tl.to('#cajonera', { x: -120, autoAlpha: 0, duration: 5, ease: 'power1.in' }, 0.4);
    tl.to('#cuadro-pared', { x: -80, y: -42, rotation: -4, autoAlpha: 0, duration: 5, ease: 'power1.in' }, 0.4);
    tl.to('#cuadro2', { x: 120, y: -24, rotation: 3, autoAlpha: 0, duration: 5, ease: 'power1.in' }, 0.4);
    tl.to('#ipad, #iphone, #lapiz, #gafas', {
      x: -210,
      scale: 1.12,
      autoAlpha: 0,
      duration: 4.5,
      stagger: 0.2,
      ease: 'power2.in',
    }, 0.7);
    tl.to('#switch, #libros', {
      x: 210,
      scale: 1.12,
      autoAlpha: 0,
      duration: 4.5,
      stagger: 0.2,
      ease: 'power2.in',
    }, 0.7);

    // Encendido de pantalla cian + código centrado
    tl.to('#escenario1 .pc-portal-screen', { opacity: 1, duration: 1.6, ease: 'power1.out' }, 0.8);
    tl.fromTo(
      codeLines,
      { x: -8, opacity: 0 },
      { opacity: 1, x: 0, duration: 1.1, stagger: 0.55, ease: 'power1.out' },
      1.2
    );

    // Zoom inmersivo de la cámara hacia el centro exacto de la pantalla cian
    tl.fromTo(
      cam,
      { scale: 1, x: 0, y: 0 },
      {
        scale: () => metrics.scale,
        x: () => metrics.dx,
        y: () => metrics.dy,
        duration: 11.4,
        ease: 'power2.inOut',
      },
      3.0
    );

    // Dentro del monitor: el código sube y se funde directo al turquesa plano del Escenario 2
    tl.to('#escenario1 .pc-portal-code', { y: -18, opacity: 0, duration: 3.2, ease: 'power1.in' }, 8.0);
    tl.to('#escenario1 .pc-portal-sky', { opacity: 1, duration: 3.8, ease: 'power1.inOut' }, 9.4);
    tl.to(backdrop, { backgroundColor: '#59BCB3', duration: 4.2, ease: 'power1.inOut' }, 10.2);

    // Transición invisible de la pantalla turquesa al Escenario 2 real
    tl.to(esc1, { autoAlpha: 0, duration: 2.2, ease: 'power1.out' }, 14.0);
    tl.set(esc1, { pointerEvents: 'none' }, 16.2);

    // Entrada del Escenario 2 (parada estable: t = 24..29)
    tl.set(esc2, { pointerEvents: 'auto' }, 14.6);
    tl.fromTo(
      esc2,
      { autoAlpha: 0, scale: 0.93 },
      { autoAlpha: 1, scale: 1, duration: 5.8, ease: 'power2.out' },
      14.6
    );
    tl.fromTo(
      '#montañas',
      { y: 210, scale: 1.07, xPercent: -50, x: 0 },
      { y: 0, scale: 1, xPercent: -50, x: 0, duration: 7, ease: 'power2.out' },
      15.2
    );
    tl.fromTo(
      '#escenario2 .nube1',
      { x: -130, opacity: 0 },
      { x: 0, opacity: 1, duration: 6, ease: 'power1.out' },
      15.8
    );
    tl.fromTo(
      '#escenario2 .nube2',
      { x: 140, opacity: 0 },
      { x: 0, opacity: 1, duration: 6, ease: 'power1.out' },
      16.0
    );
    tl.fromTo(
      bloques,
      { y: 72, scale: 0.8, opacity: 0 },
      {
        y: 0,
        scale: 1,
        opacity: 1,
        duration: 5.2,
        stagger: 0.65,
        ease: 'back.out(1.25)',
      },
      16.2
    );

    // -------------------------------------------------
    // 2 → 3 (t = 30..50): Despegue vertical hacia las estrellas
    // -------------------------------------------------
    tl.to(
      '#montañas',
      { y: 360, opacity: 0, xPercent: -50, x: 0, duration: 8.5, ease: 'power2.in' },
      30
    );
    tl.to(
      bloques,
      {
        y: 300,
        opacity: 0,
        duration: 7.2,
        stagger: { amount: 2.2, from: 'edges' },
        ease: 'power2.in',
      },
      30
    );
    tl.to('#escenario2 .nube1, #escenario2 .nube2, #escenario2 .nube3, #escenario2 .nube-lluvia', {
      y: 280,
      opacity: 0,
      duration: 7.5,
      ease: 'power2.in',
    }, 30.2);

    // Banco de nubes en 3 velocidades distintas pasando de arriba a abajo (cámara subiendo)
    tl.fromTo('.story-clouds-transition', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, 30.5);
    tl.fromTo('.tc-1', { y: '-48vh' }, { y: '118vh', duration: 11.8, ease: 'none' }, 30.8);
    tl.fromTo('.tc-2', { y: '-62vh' }, { y: '122vh', duration: 10.8, ease: 'none' }, 31.0);
    tl.fromTo('.tc-3', { y: '-36vh' }, { y: '118vh', duration: 12.6, ease: 'none' }, 31.2);
    tl.fromTo('.tc-4', { y: '-55vh' }, { y: '124vh', duration: 11.2, ease: 'none' }, 31.5);
    tl.fromTo('.tc-5', { y: '-42vh' }, { y: '120vh', duration: 13.0, ease: 'none' }, 31.8);
    tl.to('.story-clouds-transition', { autoAlpha: 0, duration: 1.5, immediateRender: false }, 43.5);

    // Luna creciente + estrellas tenues bajando desde el cielo nocturno (un solo tween con keyframes)
    tl.fromTo(
      '#story-sky-bridge',
      { opacity: 0, y: -25 },
      {
        keyframes: [
          { opacity: 1, y: 0, duration: 2.5 },
          { opacity: 1, y: 24, duration: 5.5 },
          { opacity: 0, y: 90, duration: 3.5 },
        ],
        ease: 'none',
      },
      32.5
    );
    tl.fromTo(
      '#story-sky-bridge .story-moon',
      { y: -110, rotation: -18 },
      { y: 20, rotation: 4, duration: 11.5, ease: 'power1.out' },
      32.5
    );
    tl.fromTo(
      bridgeStars,
      { y: -80, scale: 0.2 },
      { y: 25, scale: 1, duration: 6, stagger: 0.4, ease: 'power2.out' },
      33.0
    );

    // Cielo: turquesa -> crepúsculo -> morado noche
    tl.fromTo(
      backdrop,
      { backgroundColor: '#59BCB3' },
      { backgroundColor: '#473A5C', duration: 9.8, ease: 'power1.inOut', immediateRender: false },
      32.8
    );

    tl.to(esc2, { autoAlpha: 0, duration: 2.2 }, 39.0);
    tl.set(esc2, { pointerEvents: 'none' }, 41.2);

    // Entrada del Escenario 3 (parada estable: t = 50..55)
    tl.set(esc3, { pointerEvents: 'auto' }, 39.2);
    tl.fromTo(
      esc3,
      { autoAlpha: 0, y: -90 },
      { autoAlpha: 1, y: 0, duration: 8.5, ease: 'power2.out' },
      39.2
    );

    // Constelación "dR" DEAD-CENTER con revelación radial desde el centro
    tl.fromTo(
      '#escenario3 .estrellas-contenedor',
      {
        xPercent: -50,
        yPercent: -45,
        x: 0,
        y: -80,
        scale: 0.88,
        opacity: 0,
        clipPath: 'circle(8% at 50% 50%)',
      },
      {
        xPercent: -50,
        yPercent: -45,
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        clipPath: 'circle(78% at 50% 50%)',
        duration: 9.2,
        ease: 'power2.out',
      },
      39.8
    );
    tl.fromTo(
      estrellasPuntos,
      { scale: 0 },
      { scale: 1, duration: 3.2, stagger: { amount: 3.6, from: 'center' }, ease: 'back.out(2)' },
      41.8
    );

    // Planetas y destellos flat en los márgenes del Escenario 3
    tl.fromTo(
      '#escenario3 .esc3-decor',
      { opacity: 0, y: -45 },
      { opacity: 1, y: 0, duration: 8, ease: 'power2.out' },
      41.0
    );

    // 3 círculos en sus coordenadas originales exactas de daniruiz.com
    tl.fromTo(
      '.circulo-centro',
      { scale: 0.42, opacity: 0 },
      { scale: 1, opacity: 1, duration: 7.2, ease: 'back.out(1.2)' },
      41.8
    );
    tl.fromTo(
      '.circulo-izquierda',
      { x: 145, scale: 0.58, opacity: 0 },
      { x: 0, scale: 1, opacity: 1, duration: 7.2, ease: 'power2.out' },
      42.8
    );
    tl.fromTo(
      '.circulo-derecha',
      { x: -145, scale: 0.58, opacity: 0 },
      { x: 0, scale: 1, opacity: 1, duration: 7.2, ease: 'power2.out' },
      42.8
    );

    // -------------------------------------------------
    // 3 → 4 (t = 55.5..75): Del cosmos al cielo de globos
    // -------------------------------------------------
    tl.to('.circulo-izquierda', { y: -150, x: -70, opacity: 0, duration: 7, ease: 'power2.in' }, 55.5);
    tl.to('.circulo-derecha', { y: -150, x: 70, opacity: 0, duration: 7, ease: 'power2.in' }, 55.5);
    tl.to('.circulo-centro', { y: -120, scale: 0.72, opacity: 0, duration: 7.5, ease: 'power2.in' }, 56.0);
    tl.to(
      '#escenario3 .estrellas-contenedor',
      {
        xPercent: -50,
        yPercent: -45,
        x: 0,
        y: -170,
        opacity: 0,
        scale: 1.06,
        duration: 8,
        ease: 'power2.in',
      },
      56.0
    );

    tl.to('#escenario3 .esc3-decor', { y: -90, opacity: 0, duration: 7.5, ease: 'power2.in' }, 56.0);

    // Cortina de 2 nubes abriéndose hacia los lados revelando el cielo horario del Portfolio
    tl.fromTo('.story-horizon-curtain', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.4 }, 58.2);
    tl.fromTo(
      '.cc-left',
      { x: '18vw', opacity: 0 },
      { x: '-45vw', opacity: 0.92, duration: 9.5, ease: 'power1.inOut' },
      58.5
    );
    tl.fromTo(
      '.cc-right',
      { x: '-18vw', opacity: 0 },
      { x: '45vw', opacity: 0.92, duration: 9.5, ease: 'power1.inOut' },
      58.5
    );
    tl.to('.story-horizon-curtain', { autoAlpha: 0, duration: 2.2, immediateRender: false }, 66.5);

    // Transición al color horario real del Escenario 4
    tl.fromTo(
      backdrop,
      { backgroundColor: '#473A5C' },
      { backgroundColor: () => skyColor(), duration: 9.5, ease: 'power1.inOut', immediateRender: false },
      57.5
    );

    tl.to(esc3, { autoAlpha: 0, duration: 2.2 }, 63.0);
    tl.set(esc3, { pointerEvents: 'none' }, 65.2);

    // Entrada del Escenario 4 (parada estable: t = 75..80)
    tl.set(esc4, { pointerEvents: 'auto' }, 63.2);
    tl.fromTo(esc4, { autoAlpha: 0 }, { autoAlpha: 1, duration: 4, ease: 'power1.out' }, 63.2);
    tl.fromTo(
      '#escenario4 .esc4-celestial',
      { opacity: 0, y: -40 },
      { opacity: 1, y: 0, duration: 7.5, ease: 'power2.out' },
      64.2
    );
    tl.fromTo(
      '#escenario4 .sierra-fondo',
      { y: 115, opacity: 0 },
      { y: 0, opacity: 1, duration: 7.5, ease: 'power2.out' },
      63.8
    );

    const balloonOffsets = [
      { y: 330, rot: -5, start: 64.6 },
      { y: 380, rot: 5, start: 65.7 },
      { y: 350, rot: -4, start: 66.7 },
      { y: 400, rot: 4.5, start: 67.6 },
    ];
    globos.forEach((globo, idx) => {
      const cfg = balloonOffsets[idx] || { y: 350, rot: 0, start: 64.6 + idx };
      tl.fromTo(
        globo,
        { y: cfg.y, scale: 0.68, rotation: cfg.rot, opacity: 0 },
        { y: 0, scale: 1, rotation: 0, opacity: 1, duration: 7.2, ease: 'power2.out' },
        cfg.start
      );
    });

    // -------------------------------------------------
    // 4 → 5 (t = 80.5..98): Planeo con viento a Contacto
    // -------------------------------------------------
    const exitY = [-410, -475, -435, -495];
    globos.forEach((globo, idx) => {
      tl.to(
        globo,
        {
          y: exitY[idx] || -430,
          rotation: idx % 2 === 0 ? -4 : 4,
          opacity: 0,
          duration: 8.2,
          ease: 'power2.in',
        },
        80.5 + idx * 0.4
      );
    });
    tl.to('#escenario4 .esc4-celestial', { y: -70, opacity: 0, duration: 6.5, ease: 'power2.in' }, 80.5);
    tl.to('#escenario4 .sierra-fondo', { y: 130, opacity: 0, duration: 7.2, ease: 'power2.in' }, 81.0);

    tl.fromTo(
      backdrop,
      { backgroundColor: () => skyColor() },
      { backgroundColor: '#efedec', duration: 8.8, ease: 'power1.inOut', immediateRender: false },
      81.5
    );

    tl.to(esc4, { autoAlpha: 0, duration: 2.2 }, 87.8);
    tl.set(esc4, { pointerEvents: 'none' }, 90.0);

    // Entrada del Escenario 5 en 3 planos de profundidad + postal de contacto + cierre
    tl.set(esc5, { pointerEvents: 'auto' }, 88.0);
    tl.fromTo(esc5, { autoAlpha: 0 }, { autoAlpha: 1, duration: 3.8, ease: 'power1.out' }, 88.0);

    // Plano 0: cordillera arena lejana + sol cálido + pajaritos
    tl.fromTo(
      '#escenario5 .esc5-cordillera-fondo',
      { y: 120, opacity: 0 },
      { y: 0, opacity: 1, duration: 7.5, ease: 'power2.out' },
      88.2
    );
    tl.fromTo(
      '#escenario5 .esc5-sol',
      { y: 110, scale: 0.72, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 8.0, ease: 'power2.out' },
      88.6
    );
    tl.fromTo(
      '#escenario5 .esc5-pajaros',
      { x: 90, y: 24, opacity: 0 },
      { x: 0, y: 0, opacity: 1, duration: 7.5, ease: 'power2.out' },
      90.2
    );

    // Plano 1: las 3 montañas marrones escalonadas
    tl.fromTo(
      '#escenario5 .montana-peque1, #escenario5 .montana-peque2',
      { y: 195, opacity: 0 },
      { y: 0, opacity: 1, duration: 7.5, stagger: 0.75, ease: 'power2.out' },
      88.8
    );
    tl.fromTo(
      '#escenario5 .montana-grande',
      { y: 265, scale: 0.92, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 8.2, ease: 'power2.out' },
      89.6
    );

    // Plano 2: pinos geométricos flat + ráfagas de viento (que conservan su animación continua dentro del wrapper)
    tl.fromTo(
      '#escenario5 .esc5-pinos',
      { y: 145, opacity: 0 },
      { y: 0, opacity: 1, duration: 7.6, ease: 'power2.out' },
      90.3
    );
    tl.fromTo(
      '#escenario5 .rafaga-wrap-2',
      { x: 230, yPercent: -50, opacity: 0 },
      { x: 0, yPercent: -50, opacity: 1, duration: 8.2, ease: 'power2.out' },
      89.6
    );
    tl.fromTo(
      '#escenario5 .rafaga-wrap-3',
      { x: -230, yPercent: -50, opacity: 0 },
      { x: 0, yPercent: -50, opacity: 1, duration: 8.2, ease: 'power2.out' },
      90.1
    );

    // Postal de contacto + cierre inferior
    tl.fromTo(
      '#escenario5 .formulario-contacto',
      { y: 42, opacity: 0 },
      { y: 0, opacity: 1, duration: 6.2, ease: 'power2.out' },
      90.4
    );
    if (formParts.length) {
      tl.fromTo(
        formParts,
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 4.2, stagger: 0.48, ease: 'power2.out' },
        91.0
      );
    }
    tl.fromTo(
      '#escenario5 .esc5-footer',
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 5.0, ease: 'power2.out' },
      93.2
    );

    // Navegación suave desde enlaces #escenario1..5 (cabecera, logo, cuadros, rail lateral)
    const handleAnchorClick = (event) => {
      const anchor = event.target.closest('a[href^="#escenario"]');
      if (!anchor) return;
      const targetId = anchor.getAttribute('href').slice(1);
      if (!(targetId in STOPS)) return;

      event.preventDefault();
      const maxScroll = Math.max(0, track.offsetHeight - window.innerHeight);
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const targetY = trackTop + maxScroll * STOPS[targetId];

      gsap.to(window, {
        scrollTo: { y: targetY, autoKill: true },
        duration: 0.95,
        ease: 'power2.inOut',
      });

      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', `#${targetId}`);
      }
    };

    document.addEventListener('click', handleAnchorClick);

    // Estado inicial según scroll o hash actual
    const initialHash = window.location.hash.slice(1);
    if (initialHash && initialHash in STOPS && window.scrollY < 10) {
      const maxScroll = Math.max(0, track.offsetHeight - window.innerHeight);
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, trackTop + maxScroll * STOPS[initialHash]);
    }

    ScrollTrigger.refresh();
    const initMax = Math.max(1, track.offsetHeight - window.innerHeight);
    updateActiveUI(Math.max(0, Math.min(1, window.scrollY / initMax)));

    return () => {
      activeMode = false;
      document.removeEventListener('click', handleAnchorClick);
      document.documentElement.classList.remove('story-active');
      esc1.classList.remove('is-zooming');
    };
  });

  // =====================================================
  // MÓVIL (<= 768px): Storytelling ligero, táctil y sin recortes
  // =====================================================
  mm.add('(max-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    activeMode = false;
    document.documentElement.classList.remove('story-active');

    // Escenario 1 móvil: al bajar, el iMac enciende su pantalla y hace un suave zoom-in
    const mobileEsc1Tl = gsap.timeline({
      scrollTrigger: {
        trigger: esc1,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.4,
      },
    });

    mobileEsc1Tl.to('#escenario1 .pc-portal-screen', { opacity: 1, duration: 0.35 }, 0);
    mobileEsc1Tl.to('#escenario1 .pc-portal-sky', { opacity: 1, duration: 0.4 }, 0.35);
    mobileEsc1Tl.to('#escenario1 .presentacion', { y: -32, opacity: 0.35, duration: 0.7 }, 0.1);
    mobileEsc1Tl.to('#cuadro-pared', { x: -24, y: -18, opacity: 0.4, duration: 0.7 }, 0.1);
    mobileEsc1Tl.to('#cuadro2', { x: 24, y: -18, opacity: 0.4, duration: 0.7 }, 0.1);
    mobileEsc1Tl.to('#pc', { scale: 1.14, y: -18, duration: 0.9 }, 0.1);

    // Escenario 2 móvil: suave paralaje en montañas y entrada escalonada de tarjetas
    gsap.fromTo(
      '#escenario2 #montañas',
      { y: 36 },
      {
        y: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: esc2,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: 0.5,
        },
      }
    );

    // Entradas seguras para tarjetas y globos (el formulario de contacto siempre queda opaco al 100%)
    const revealSelectors = [
      '#escenario2 .bloques li',
      '#escenario3 .circulo-wrapper',
      '#escenario4 .globo-item',
    ];

    revealSelectors.forEach((selector) => {
      gsap.utils.toArray(selector).forEach((el, idx) => {
        gsap.fromTo(
          el,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.48,
            delay: Math.min(idx * 0.04, 0.16),
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 96%',
              toggleActions: 'play none none none',
              once: true,
            },
          }
        );
      });
    });

    gsap.fromTo(
      '#escenario5 .formulario-contacto',
      { y: 22 },
      {
        y: 0,
        duration: 0.45,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: esc5,
          start: 'top 92%',
          once: true,
        },
      }
    );

    // Escenario 5 móvil: montaña grande emerge suave con el scroll
    gsap.fromTo(
      '#escenario5 .montana-grande',
      { y: 65 },
      {
        y: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: esc5,
          start: 'top bottom',
          end: 'center center',
          scrub: 0.5,
        },
      }
    );

    const onWindowLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onWindowLoad);

    return () => {
      window.removeEventListener('load', onWindowLoad);
    };
  });

  return {
    isActive: () => activeMode,
    refreshEsc4Sky: () => {
      if (!activeMode) return;
      ScrollTrigger.refresh();
      if (lastScene === 'escenario4' && lastProgress >= 0.67 && lastProgress <= 0.84) {
        gsap.set(backdrop, { backgroundColor: skyColor() });
      }
    },
  };
}
