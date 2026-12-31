import { initPortfolioModal } from '../src/js/portfolioModal.js?v=storytelling-20261231d';
import { initStorytelling } from '../src/js/storytelling.js?v=storytelling-20261231d';

document.addEventListener("DOMContentLoaded", function () {
  // 1. INICIALIZACIÓN DEL VISOR MODAL DE PORTFOLIO
  initPortfolioModal();

  // 1B. ESCRITURA FLUIDA DE CÓDIGO EN LA PANTALLA DEL PC AL HACER HOVER (SIN MOVER EL MONITOR)
  (function initPcHoverTypewriter() {
    const pcEl = document.getElementById("pc");
    const esc1El = document.getElementById("escenario1");
    const terminalEl = document.getElementById("pc-hover-terminal");
    const codeEl = document.getElementById("pc-hover-code");
    if (!pcEl || !terminalEl || !codeEl) return;

    const snippet = [
      "<html>",
      "  <head>",
      "    <title>Daniel Ruiz</title>",
      "  </head>",
      "  <body>",
      "    <h1>Sistemas IT & Web</h1>",
      "    <p>¡Bienvenido a mi web!</p>",
      "  </body>",
      "</html>"
    ].join("\n");

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let charIndex = 0;
    let typingTimer = null;
    let hovered = false;

    function stopTyping() {
      if (typingTimer) {
        clearTimeout(typingTimer);
        typingTimer = null;
      }
    }

    function stepTyping() {
      if (!hovered || esc1El?.classList.contains("is-zooming")) {
        stopTyping();
        terminalEl.classList.remove("active");
        return;
      }
      if (charIndex < snippet.length) {
        charIndex += 1;
        codeEl.textContent = snippet.slice(0, charIndex);
        const ch = snippet[charIndex - 1];
        const delay = ch === "\n" ? 130 : 34;
        typingTimer = setTimeout(stepTyping, delay);
      } else {
        typingTimer = setTimeout(() => {
          if (!hovered) return;
          charIndex = 0;
          codeEl.textContent = "";
          stepTyping();
        }, 2200);
      }
    }

    pcEl.addEventListener("mouseenter", () => {
      if (esc1El?.classList.contains("is-zooming")) return;
      hovered = true;
      terminalEl.classList.add("active");
      stopTyping();
      if (reduceMotion.matches) {
        codeEl.textContent = snippet;
        return;
      }
      if (charIndex >= snippet.length) {
        charIndex = 0;
        codeEl.textContent = "";
      }
      stepTyping();
    });

    pcEl.addEventListener("mouseleave", () => {
      hovered = false;
      stopTyping();
      terminalEl.classList.remove("active");
    });
  })();

  // 2. CONTROL DEL MENÚ MÓVIL (HAMBURGUESA)
  const menuToggle = document.getElementById("menu-toggle");
  const navMenu = document.getElementById("nav-menu");
  const menuLinks = document.querySelectorAll(".menu a");
  const mainHeader = document.getElementById("main-header");
  const headerLogo = mainHeader?.querySelector(".logo img");
  const originalLogo = headerLogo?.src;
  const contactLogo = new URL('../imagenes/logo-contacto.png', import.meta.url).href;
  const brownContactLogo = new URL('../imagenes/logo-contacto-marron.png', import.meta.url).href;
  const sections = document.querySelectorAll("section[id]");

  if (menuToggle && navMenu) {
    const mobileMenu = window.matchMedia("(max-width: 768px)");
    const isMenuOpen = () => navMenu.classList.contains("open");

    function setMenuOpen(open) {
      menuToggle.classList.toggle("open", open);
      navMenu.classList.toggle("open", open);
      navMenu.inert = mobileMenu.matches && !open;
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Cerrar menú de navegación" : "Abrir menú de navegación");
    }

    setMenuOpen(false);
    mobileMenu.addEventListener("change", () => {
      const focusInNav = navMenu.contains(document.activeElement);
      setMenuOpen(false);
      if (mobileMenu.matches && focusInNav) menuToggle.focus();
    });
    menuToggle.addEventListener("click", () => setMenuOpen(!isMenuOpen()));
    menuLinks.forEach(link => link.addEventListener("click", () => setMenuOpen(false)));

    function closeOutside(event) {
      if (isMenuOpen() && !navMenu.contains(event.target) && !menuToggle.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("click", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && isMenuOpen()) {
        event.preventDefault();
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  // 3. CAMBIO DE COLOR DINÁMICO DEL MENÚ + MOTOR STORYTELLING
  let currentEsc4SkyColor = "#FDECEA";
  let storyController = { isActive: () => false, refreshEsc4Sky: () => {} };

  function applyHeaderTheme(currentSectionId, isScrolled) {
    if (mainHeader) {
      mainHeader.classList.toggle("scrolled", isScrolled);
      mainHeader.setAttribute("data-theme", currentSectionId);
      if (headerLogo) {
        const useCoralLogo = currentSectionId === "escenario4" &&
          document.getElementById("escenario4")?.classList.contains("modo-salmon");
        const logoSrc = currentSectionId === "escenario5" ? brownContactLogo :
          (useCoralLogo ? contactLogo : originalLogo);
        if (headerLogo.src !== logoSrc) headerLogo.src = logoSrc;
      }
    }

    menuLinks.forEach((link) => {
      const href = link.getAttribute("href");
      if (href === `#${currentSectionId}`) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  }

  function onScroll() {
    if (storyController.isActive()) return;

    const scrollY = window.scrollY;
    const scrollPosition = scrollY + 200;

    let currentSectionId = "escenario1";
    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPosition >= top && scrollPosition < top + height) {
        currentSectionId = section.getAttribute("id");
      }
    });

    // Detectar si está en la parte inferior de la página (escenario 5)
    if (window.innerHeight + scrollY >= document.body.offsetHeight - 80) {
      currentSectionId = "escenario5";
    }

    applyHeaderTheme(currentSectionId, scrollY > 40);
  }

  window.addEventListener("scroll", onScroll);

  // 4. ENVÍO DE FORMULARIO DE CONTACTO VÍA EMAILJS (AJAX)
  const formContacto = document.getElementById("form-contacto");
  const formRespuesta = document.getElementById("form-respuesta");

  if (formContacto && formRespuesta) {
    const campoContacto = formContacto.elements.contacto;
    const validadorEmail = document.createElement("input");
    validadorEmail.type = "email";
    validadorEmail.required = true;

    function mostrarRespuesta(tipo, texto) {
      formRespuesta.className = `form-respuesta ${tipo}`;
      formRespuesta.textContent = texto;
    }

    campoContacto.addEventListener("input", () => campoContacto.setCustomValidity(""));

    formContacto.addEventListener("submit", function (e) {
      e.preventDefault();

      const btnSubmit = formContacto.querySelector("button[type='submit']");
      if (btnSubmit.disabled) return;
      const rawFormData = new FormData(formContacto);

      // Verificación de Honeypot Anti-Spam (Si el bot lo marca, simular éxito sin gastar cuota)
      if (rawFormData.get("botcheck")) {
        mostrarRespuesta("exito", "¡Mensaje enviado con éxito! Me pondré en contacto contigo pronto.");
        formContacto.reset();
        return;
      }

      const nombre = (rawFormData.get("nombre") || "").trim();
      const apellidos = (rawFormData.get("apellidos") || "").trim();
      const contacto = (rawFormData.get("contacto") || "").trim();
      const mensaje = (rawFormData.get("mensaje") || "").trim();

      validadorEmail.value = contacto;
      const digitosTelefono = contacto.replace(/\D/g, "").replace(/^00/, "");
      const telefonoValido = /^\+?[\d\s().-]+$/.test(contacto) && /^\d{7,15}$/.test(digitosTelefono);
      if (!validadorEmail.checkValidity() && !telefonoValido) {
        campoContacto.setCustomValidity("Introduce un teléfono válido o un email, por ejemplo nombre@ejemplo.es.");
        campoContacto.reportValidity();
        return;
      }

      const originalBtnText = btnSubmit.textContent;
      btnSubmit.disabled = true;
      btnSubmit.textContent = "ENVIANDO…";
      mostrarRespuesta("", "Enviando mensaje…");

      const avionPapel = document.getElementById("contacto-avion-papel");
      if (avionPapel && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        avionPapel.classList.remove("volando");
        void avionPapel.offsetWidth;
        avionPapel.classList.add("volando");
        avionPapel.addEventListener("animationend", () => {
          avionPapel.classList.remove("volando");
        }, { once: true });
      }

      const nombreCompleto = `${nombre} ${apellidos}`.trim();
      const fechaActual = new Date().toLocaleString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });

      // Payload para la API REST de EmailJS
      const payload = {
        service_id: "service_4w5xz7l",
        template_id: "template_xhrs979",
        user_id: "QAo2uBtzOXiFasLt8",
        template_params: {
          from_name: nombreCompleto,
          reply_to: contacto,
          message: mensaje,
          date_time: fechaActual
        }
      };

      fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      })
        .then((response) => {
          if (response.ok) {
            mostrarRespuesta("exito", "¡Mensaje enviado con éxito! Me pondré en contacto contigo pronto.");
            formContacto.reset();
          } else {
            mostrarRespuesta("error", "Ocurrió un error al enviar el mensaje. Inténtalo de nuevo.");
          }
        })
        .catch((err) => {
          console.error("Error al enviar el formulario:", err);
          mostrarRespuesta("error", "Hubo un problema al conectar con el servidor. Inténtalo de nuevo.");
        })
        .finally(() => {
          btnSubmit.disabled = false;
          btnSubmit.textContent = originalBtnText;
        });
    });
  }

  // 4B. COPIAR CORREO DIRECTO EN 1 CLIC (ESCENARIO 5)
  const btnCopyEmail = document.getElementById("btn-copy-email");
  const emailCopyBadge = document.getElementById("email-copy-badge");
  if (btnCopyEmail && emailCopyBadge) {
    let copyResetTimer = null;

    function markCopied() {
      btnCopyEmail.classList.add("copiado");
      emailCopyBadge.textContent = "¡Copiado!";
      if (copyResetTimer) clearTimeout(copyResetTimer);
      copyResetTimer = setTimeout(() => {
        btnCopyEmail.classList.remove("copiado");
        emailCopyBadge.textContent = "Copiar";
      }, 2200);
    }

    btnCopyEmail.addEventListener("click", () => {
      const email = btnCopyEmail.dataset.email || "hola@daniruiz.com";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(markCopied).catch(() => {
          window.location.href = `mailto:${email}`;
        });
      } else {
        const temp = document.createElement("textarea");
        temp.value = email;
        temp.setAttribute("readonly", "");
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        try {
          document.execCommand("copy");
          markCopied();
        } catch {
          window.location.href = `mailto:${email}`;
        } finally {
          document.body.removeChild(temp);
        }
      }
    });
  }

  // 5. FONDO DINÁMICO DEL ESCENARIO 4 SEGÚN LA HORA DEL DÍA
  //    Cambia el color del cielo de forma suave dependiendo de la hora local
  (function aplicarFondoHorario() {
    const escenario4 = document.getElementById("escenario4");
    if (!escenario4) return;

    // Paleta pastel armoniosa con la web — colores planos, sin degradados
    // Base: coral #E94E5D, turquesa #59BCB3, morado #473A5C, rosa #FDECEA, lavanda #D0C7E0
    const paleta = [
      { desde: 0,  hasta: 6,  fondo: "#1A2A3A", oscuro: true,  franja: "noche"     }, // Madrugada: azul marino noche
      { desde: 6,  hasta: 9,  fondo: "#C9A8B8", oscuro: false, franja: "amanecer"  }, // Amanecer:  rosa lavanda pastel
      { desde: 9,  hasta: 12, fondo: "#B8D8D5", oscuro: false, franja: "manana"    }, // Mañana:    turquesa claro pastel
      { desde: 12, hasta: 16, fondo: "#FDECEA", oscuro: false, franja: "mediodia"  }, // Mediodía:  rosa pálido original
      { desde: 16, hasta: 19, fondo: "#F5D9C8", oscuro: false, franja: "tarde"     }, // Tarde:     melocotón suave
      { desde: 19, hasta: 21, fondo: "#E8B4A0", oscuro: false, franja: "atardecer" }, // Atardecer: salmón pastel
      { desde: 21, hasta: 23, fondo: "#7A6A8E", oscuro: true,  franja: "noche"     }, // Anochecer: morado medio pastel
      { desde: 23, hasta: 24, fondo: "#1A2A3A", oscuro: true,  franja: "noche"     }  // Noche:     azul marino noche
    ];

    function actualizarFondo() {
      const ahora = new Date();
      const hora  = ahora.getHours() + ahora.getMinutes() / 60;
      const tramo = paleta.find(p => hora >= p.desde && hora < p.hasta);
      if (tramo) {
        currentEsc4SkyColor = tramo.fondo;
        document.documentElement.style.setProperty("--esc4-sky-color", tramo.fondo);
        escenario4.dataset.franja = tramo.franja;
        escenario4.style.backgroundImage = "none";
        escenario4.style.backgroundColor = storyController.isActive() ? "" : tramo.fondo;
        escenario4.classList.toggle("modo-anochecer", tramo.fondo === "#7A6A8E");
        escenario4.classList.toggle("modo-salmon", tramo.fondo === "#E8B4A0");
        if (tramo.oscuro) {
          escenario4.classList.add("modo-oscuro");
        } else {
          escenario4.classList.remove("modo-oscuro");
        }
        storyController.refreshEsc4Sky();
        onScroll();
      }
    }

    actualizarFondo();
    setInterval(actualizarFondo, 60 * 1000);
  })();

  // Inicializar storytelling después de calcular el color horario de Escenario 4
  storyController = initStorytelling({
    getEsc4SkyColor: () => currentEsc4SkyColor,
    onSceneChange: (sceneId, progress) => applyHeaderTheme(sceneId, progress > 0.015),
  });
  if (!storyController.isActive()) {
    onScroll();
  } else {
    document.getElementById("escenario4")?.style.removeProperty("background-color");
  }

});
