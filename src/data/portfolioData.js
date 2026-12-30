/**
 * Centralized Portfolio Data Store for Dani Ruiz Web
 * Organizado por ramas / categorías de proyectos
 */

export const categoriasPortfolio = [
  {
    id: "web",
    titulo: "Proyectos Web",
    subtitulo: "Diseño y desarrollo web a medida",
    icono: "🌐",
    colorClass: "globo-azul",
    badgeColor: "#3498db"
  },
  {
    id: "youtube",
    titulo: "YouTube & Media",
    subtitulo: "Canales y proyectos audiovisuales",
    icono: "🎥",
    colorClass: "globo-naranja",
    badgeColor: "#e67e22"
  },
  {
    id: "software",
    titulo: "Aplicaciones & Software",
    subtitulo: "Sistemas de gestión, automatización y apps custom",
    icono: "💻",
    colorClass: "globo-morado",
    badgeColor: "#9b59b6"
  },
  {
    id: "sistemas",
    titulo: "Sistemas & Redes IT",
    subtitulo: "Infraestructura, Servidores Linux/Windows, Docker & Redes",
    icono: "🖥️",
    colorClass: "globo-verde",
    badgeColor: "#2ecc71"
  }
];

export const proyectosPortfolio = [
  // --- APLICACIONES & SOFTWARE ---
  {
    id: "aulaqr",
    categoriaId: "software",
    titulo: "AulaQR",
    subtitulo: "Gestión de equipos e incidencias mediante códigos QR para centros educativos.",
    descripcion: "Aplicación web adaptable a móvil y escritorio. Cada equipo tiene un QR y un pasaporte digital con ubicación, características, incidencias e historial de reparaciones. Profesores y alumnos pueden comunicar problemas; los técnicos registran intervenciones; y los administradores gestionan equipos, espacios, usuarios y etiquetas.",
    tags: ["PHP 8.3", "Laravel 13", "MariaDB", "JavaScript", "CSS3"],
    imagenIlustrada: new URL('../../imagenes/portfolio/aulaqr-logo.png', import.meta.url).href,
    demoUrl: "https://aulaqr.daniruiz.com/",
    destacado: true
  },
  {
    id: "fichaje",
    categoriaId: "software",
    titulo: "PortalEmp",
    subtitulo: "Sistema web de gestión de jornada laboral y fichajes",
    descripcion: "Plataforma para registrar, gestionar, analizar y documentar la jornada laboral. Centraliza empleados, fichajes, ausencias, documentación, nóminas e informes para RR. HH. y Dirección.",
    tags: ["PHP 8", "MySQL", "JavaScript", "CSS3", "TCPDF"],
    imagenIlustrada: new URL('../../imagenes/portfolio/portalemp-logo.png', import.meta.url).href,
    demoUrl: "https://portalemp.daniruiz.com/",
    githubUrl: "#",
    destacado: true
  },
  {
    id: "portal-doc",
    categoriaId: "software",
    titulo: "portalDoc",
    subtitulo: "Presencia, horas y actividades\ndel profesorado autónomo",
    descripcion: "Plataforma para centros de formación que centraliza la presencia, las horas confirmadas, las tutorías, las extras y la documentación del profesorado autónomo.",
    tags: ["Presencia", "Horas", "Tutorías"],
    imagenIlustrada: new URL('../../imagenes/portfolio/portaldoc-logo-fondo-claro.svg', import.meta.url).href,
    demoUrl: "https://portaldoc.daniruiz.com/",
    destacado: true
  },
  {
    id: "apartamentos",
    categoriaId: "software",
    titulo: "Alozenda",
    subtitulo: "Gestión de apartamentos turísticos, reservas y cobros",
    descripcion: "Aplicación para gestionar apartamentos turísticos con calendario, reservas, cobros, facturas, recibís y planificación de limpieza. Empresa y apartamentos configurables, con demo funcional y programa gratuito bajo solicitud.",
    tags: ["Calendario", "Reservas", "Facturación"],
    imagenIlustrada: new URL('../../imagenes/portfolio/alozenda-logo.svg', import.meta.url).href,
    demoUrl: "https://alozenda.daniruiz.com/",
    githubUrl: "#",
    destacado: true
  },
  {
    id: "nintendo-lab",
    categoriaId: "software",
    titulo: "Nintendo Lab",
    subtitulo: "Lanzadera de utilidades retro y diagnóstico offline para consolas Nintendo",
    descripcion: "Colección de herramientas web 100% offline para consolas Nintendo. Incluye Switch Check (comprobador de números de serie RCM con estética Famicom) y 3DS KeyGen (generador de clave maestra de control parental para 3DS/2DS hasta versión 11.17, DSi y Wii).",
    tags: ["Switch RCM", "3DS mkey", "JavaScript", "Offline"],
    imagenIlustrada: new URL('../../imagenes/portfolio/nintendo-lab-logo.svg', import.meta.url).href,
    demoUrl: "https://nintendolab.daniruiz.com/",
    githubUrl: "https://github.com/danibeas3/nintendo-lab",
    destacado: true
  },
  {
    id: "ps-tools",
    categoriaId: "software",
    titulo: "psTools",
    subtitulo: "Central de herramientas y utilidades web para consolas PlayStation",
    descripcion: "Lanzadera de utilidades web compatible con el navegador de PS4. Incluye PS4 WebKit Central con hosts GoldHEN actualizados (hasta FW 14.05), filtro por versión y modelo PS4 Pro, guía DNS paso a paso y detección automática de firmware.",
    tags: ["PS4 WebKit", "GoldHEN", "PlayStation", "Browser PS4"],
    imagenIlustrada: new URL('../../imagenes/portfolio/ps-tools-logo.svg', import.meta.url).href,
    demoUrl: "https://pstools.daniruiz.com/",
    githubUrl: "https://github.com/danibeas3/ps-tools",
    destacado: true
  },

  // --- PROYECTOS WEB ---
  {
    id: 'beas-guadix', categoriaId: 'web', titulo: 'Beas de Guadix',
    subtitulo: 'Web turística e informativa\ndel municipio',
    tags: ['WordPress', 'Contenido'],
    imagenIlustrada: new URL('../../imagenes/portfolio/beas-guadix-atardecer.png', import.meta.url).href,
    demoUrl: 'http://beasdeguadix.com/'
  },
  {
    id: 'cronista-web', categoriaId: 'web', titulo: 'El Cronista Errante',
    subtitulo: 'Sitio web de El Cronista Errante',
    tags: ['Web'],
    imagenIlustrada: new URL('../../imagenes/portfolio/el-cronista-usuario.png', import.meta.url).href,
    demoUrl: 'https://elcronistaerrante.com/'
  },
  {
    id: 'estacion-diseno', categoriaId: 'web', titulo: 'Estación Diseño',
    subtitulo: 'Sitio web corporativo\nFormación oficial y másteres',
    tags: ['WordPress', 'Elementor'],
    imagenIlustrada: new URL('../../imagenes/portfolio/estacion-diseno-usuario.png', import.meta.url).href,
    demoUrl: 'https://estaciondiseno.es/'
  },
  {
    id: 'grupo-efp', categoriaId: 'web', titulo: 'Grupo EFP',
    subtitulo: 'Sitio web corporativo\nFormación para el empleo',
    tags: ['WordPress', 'Plesk'],
    imagenIlustrada: new URL('../../imagenes/portfolio/grupo-efp-usuario.png', import.meta.url).href,
    demoUrl: 'https://escueladeformacionprofesional.com/'
  },
  {
    id: 'arto-blanco', categoriaId: 'web', titulo: 'Arto Blanco',
    subtitulo: 'Web de apartamentos\nturísticos en Agua Amarga',
    tags: ['WordPress', 'Reservas'],
    imagenIlustrada: new URL('../../imagenes/portfolio/arto-blanco-usuario.png', import.meta.url).href,
    demoUrl: 'https://alojamiento-almeria.com/nueva/'
  },
  {
    id: 'puerta-alcala', categoriaId: 'web', titulo: 'Asociación Puerta de Alcalá',
    subtitulo: 'Actividades para personas mayores\ny servicio de comedor',
    descripcion: 'Web de una asociación para personas mayores que ofrece actividades y servicio de comedor.',
    tags: ['Web', 'Asociación'],
    imagenIlustrada: new URL('../../imagenes/portfolio/asociacion-puerta-alcala.png', import.meta.url).href,
    demoUrl: 'https://asociacionpuertaalcala.es/'
  },
  // --- CANALES DE YOUTUBE ---
  {
    id: 'el-cronista', categoriaId: 'youtube', titulo: 'El Cronista',
    subtitulo: 'El Cronista Errante',
    tags: ['YouTube', 'Lore'],
    imagenIlustrada: new URL('../../imagenes/portfolio/el-cronista-usuario.png', import.meta.url).href,
    demoUrl: 'https://www.youtube.com/@ElCronistaErranteLore'
  },
  {
    id: 'dr-tutoriales', categoriaId: 'youtube', titulo: 'DR Tutoriales',
    subtitulo: 'Mi canal de tutoriales',
    tags: ['YouTube', 'Tutoriales'],
    imagenIlustrada: new URL('../../imagenes/portfolio/dr-tutoriales-usuario.png', import.meta.url).href,
    demoUrl: 'https://www.youtube.com/@danibeas3'
  },
  // --- SISTEMAS & REDES IT ---
  {
    id: "servidor-nas",
    categoriaId: "sistemas",
    titulo: "Infraestructura NAS Synology & Backups",
    subtitulo: "Despliegue de almacenamiento seguro y copias redundantes",
    descripcion: "Configuración de servidores NAS en entorno empresarial con volumen RAID, copias de seguridad automatizadas off-site, VPN de acceso remoto y servicios Cloud privados.",
    tags: ["Synology DSM", "RAID", "Hyper Backup", "OpenVPN"],
    imagen: "imagenes/23.png",
    demoUrl: "#",
    destacado: true
  },
  {
    id: "virtualizacion-docker",
    categoriaId: "sistemas",
    titulo: "Entornos Virtualizados & Contenedores",
    subtitulo: "Servidores Proxmox / Windows Server / Docker",
    descripcion: "Administración de máquinas virtuales y servicios contenedorizados (Nginx Reverse Proxy, Pi-hole, bases de datos y microservicios).",
    tags: ["Docker", "Proxmox", "Linux Server", "Active Directory"],
    imagen: "imagenes/24.png",
    demoUrl: "#",
    destacado: false
  }
];
