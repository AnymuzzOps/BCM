const services = [
 ['Diseño y desarrollo web','<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18m-7 3 2 2-2 2m-4-4-2 2 2 2"/>'],
 ['Inteligencia artificial aplicada','<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Zm7 11v6m-3-3h6"/>'],
 ['Automatización de procesos','<path d="M20 9a8 8 0 0 0-14-2L4 9m0-4v4h4m-4 6a8 8 0 0 0 14 2l2-2m0 4v-4h-4"/>'],
 ['Hosting y correos corporativos','<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>'],
 ['Integración de soluciones digitales','<path d="M10 14l4-4m-6 6-1 1a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m2 6a3 3 0 0 0 4 0l4-4a3 3 0 0 0-4-4l-1 1"/>'],
];

const technicalExperience = [
 ['Infraestructura tecnológica','<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 7.5h.01M8 16.5h.01M12 7.5h5m-5 9h5"/>'],
 ['Conectividad y redes','<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4m-6 4v-4h12v4"/>'],
 ['Administración de sistemas','<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4M7 8l2 2-2 2m5 0h4"/>'],
 ['Soporte informático','<path d="M4 14v-3a8 8 0 1 1 16 0v3m0 1c0 4-3 6-7 6"/><rect x="3" y="11" width="4" height="6" rx="1"/><rect x="17" y="11" width="4" height="6" rx="1"/>'],
 ['Seguridad informática','<path d="M12 3l7 3v5c0 4-2.7 7.2-7 10-4.3-2.8-7-6-7-10V6l7-3Zm-3 9 2 2 4-4"/>'],
];

const roles = [
 ['Agencia de Aduanas AMS','Encargado de TI','Octubre de 2023 – Noviembre de 2024',
  'Gestión de infraestructura informática, bases de datos, redes, comunicaciones, seguridad, proveedores y continuidad operativa.'],
 ['SCL Consultores','Analista de Soporte TI','Julio de 2022 – Octubre de 2023',
  'Administración de Microsoft 365 y Azure Active Directory, soporte empresarial, seguridad y gestión de equipamiento tecnológico.'],
 ['Dirección de Educación Pública','Practicante TI','Marzo de 2022 – Junio de 2022',
  'Soporte técnico, mantenimiento informático y configuración de sistemas y redes.'],
 ['Coasin Comunicaciones S.A.','Practicante de mesa de ayuda nivel 1 para Codelco','Diciembre de 2017 – Febrero de 2018',
  'Gestión de incidencias, asistencia remota y seguimiento de requerimientos técnicos.'],
];

function areas(items) {
 return `<ul class="about-areas">${items.map(([name,icon])=>`<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg><span>${name}</span></li>`).join('')}</ul>`;
}

export function aboutView({whatsapp, linkedin}) {
 return `<article class="about-profile">
  <header class="about-hero glass">
   <div class="about-identity"><span class="about-monogram" aria-hidden="true">BCM</span><p><b>BCM IA</b><small>Chile</small></p></div>
   <h2>Ingeniero en Conectividad y Redes</h2>
   <p class="about-name">Benjamín Corrales Mira</p>
   <p>Desarrollo web, inteligencia artificial y soluciones tecnológicas.</p>
  </header>

  <section aria-labelledby="about-intro">
   <h3 id="about-intro">Sobre mí</h3>
   <p>Soy Benjamín Corrales Mira, Ingeniero en Conectividad y Redes, apasionado por la tecnología, la innovación y el desarrollo de soluciones digitales.</p>
   <p>Combino mi experiencia en infraestructura tecnológica empresarial con el desarrollo web, la automatización y la inteligencia artificial para crear soluciones funcionales, modernas y adaptadas a las necesidades de cada cliente.</p>
   <p>Mi enfoque integra ingeniería, creatividad y atención al detalle, buscando transformar ideas en experiencias digitales que aporten valor real a las personas y empresas.</p>
  </section>

  <section aria-labelledby="about-specialties">
   <h3 id="about-specialties">Áreas de especialización</h3>
   <div class="about-panel glass"><h4>Soluciones de BCM IA</h4>${areas(services)}</div>
   <div class="about-panel glass"><h4>Experiencia técnica</h4>${areas(technicalExperience)}</div>
  </section>

  <section aria-labelledby="about-experience">
   <h3 id="about-experience">Experiencia profesional</h3>
   <ol class="about-timeline">${roles.map(([company,role,period,description])=>`<li>
    <h4>${company}</h4><p class="about-role">${role}</p><p class="about-date">${period}</p><p>${description}</p>
   </li>`).join('')}</ol>
  </section>

  <section aria-labelledby="about-education">
   <h3 id="about-education">Formación académica</h3>
   <div class="about-panel glass"><h4>Duoc UC</h4><p>Ingeniería en Conectividad y Redes</p><p class="about-date">2018 – 2022</p></div>
   <h4 class="about-subheading">Formación complementaria</h4>
   <ul class="about-training">
    <li><b>Cloud Computing</b><span>Google Actívate · 2023</span></li>
    <li><b>Ciberseguridad en el Teletrabajo</b><span>Google · 2022</span></li>
    <li><b>NSE 1 Network Security Associate</b><span>Fortinet · Obtenida en 2023 · Vencida en mayo de 2025</span></li>
    <li><b>Comunicación efectiva en el trabajo</b><span>SENCE · 2021</span></li>
   </ul>
  </section>

  <section class="about-panel glass" aria-labelledby="about-philosophy">
   <h3 id="about-philosophy">Filosofía profesional</h3>
   <blockquote>«La tecnología no consiste únicamente en crear herramientas, sino en transformar ideas en soluciones que generen valor».</blockquote>
   <ul class="about-values"><li>Innovación</li><li>Creatividad</li><li>Precisión</li><li>Compromiso</li><li>Mejora continua</li></ul>
  </section>

  <section class="about-panel about-cta glass" aria-labelledby="about-next">
   <h3 id="about-next">Construyamos tu próxima idea.</h3>
   <p>Desde una página web hasta una solución tecnológica personalizada, mi objetivo es ayudarte a transformar tus ideas en proyectos digitales funcionales, profesionales y preparados para evolucionar.</p>
   <div class="about-actions">
    <button class="btn pri" data-open="store">Explorar proyectos</button>
    <a class="btn" href="${whatsapp}" target="_blank" rel="noopener noreferrer">Contactar por WhatsApp</a>
    <a class="btn" href="${linkedin}" target="_blank" rel="noopener noreferrer">Ver perfil de LinkedIn</a>
   </div>
  </section>
 </article>`;
}
