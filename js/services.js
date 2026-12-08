const catalog = [
 {
  id:'web', name:'Desarrollo web', icon:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4M3 8h18m-11 3-2 2 2 2m4-4 2 2-2 2"/>',
  headline:'Tu presencia digital, a otro nivel',
  description:'Sitios web profesionales diseñados para representar tu negocio, atraer clientes y diferenciarte de la competencia.',
  features:['Páginas web corporativas','Landing pages','Portafolios profesionales','Catálogos digitales','Sitios web interactivos','Diseño personalizado','Adaptación responsive','Optimización de rendimiento','Integración con WhatsApp','SEO básico'],
  benefits:['Presenta tu negocio con claridad desde cualquier dispositivo.','Facilita que los visitantes conozcan tu trabajo y se pongan en contacto.'],
  related:['mr'],
 },
 {
  id:'tienda', name:'Tiendas online', icon:'<path d="M4 8h16l1 12H3L4 8Zm4 1V6a4 4 0 0 1 8 0v3"/>',
  headline:'Tu negocio, abierto las 24 horas',
  description:'Experiencias comerciales digitales que facilitan la presentación y venta de productos y servicios por internet.',
  features:['Catálogos de productos','Carritos de compra','Sistemas de cotización','Integración de medios de pago','Administración de productos','Diseño de experiencias comerciales'],
  benefits:['Ofrece un recorrido claro desde el catálogo hasta la compra o cotización.','Administra tus productos desde un mismo lugar.'],
 },
 {
  id:'ia', name:'Inteligencia artificial', icon:'<path d="M12 2l1.9 5.1L19 9l-5.1 1.9L12 16l-1.9-5.1L5 9l5.1-1.9L12 2Zm7 12v6m-3-3h6M5 15v5m-2.5-2.5h5"/>',
  headline:'Inteligencia al servicio de tu negocio',
  description:'Soluciones personalizadas para aprovechar las capacidades de la inteligencia artificial y mejorar los procesos empresariales.',
  features:['Asistentes virtuales','Chatbots personalizados','Integración de modelos de IA','Procesamiento de información','Herramientas inteligentes personalizadas','Asesoría en implementación de IA'],
  benefits:['Simplifica consultas y tareas que requieren revisar información.','Prioriza los usos de IA que encajen con tus procesos y objetivos.'],
 },
 {
  id:'automatizacion', name:'Automatización', icon:'<rect x="3" y="3" width="6" height="6" rx="1.3"/><rect x="15" y="3" width="6" height="6" rx="1.3"/><rect x="9" y="15" width="6" height="6" rx="1.3"/><path d="M6 9v3h12V9m-6 3v3"/>',
  headline:'Menos tareas. Más productividad',
  description:'Optimización de procesos mediante herramientas tecnológicas que reducen las tareas repetitivas y mejoran la productividad.',
  features:['Automatización de correos','Generación de informes','Integración entre plataformas','Bots personalizados','Flujos de trabajo automatizados','Procesamiento automático de información'],
  benefits:['Reduce el tiempo que ocupa mover información entre herramientas.','Mantén pasos repetitivos más consistentes y fáciles de seguir.'],
 },
 {
  id:'hosting', name:'Hosting y correos corporativos', icon:'<rect x="4" y="3" width="16" height="7" rx="2"/><rect x="4" y="14" width="16" height="7" rx="2"/><path d="M8 6.5h.01M8 17.5h.01m4-11h4m-4 11h4"/>',
  headline:'Tu infraestructura digital',
  description:'Soluciones para mantener tu presencia digital y las comunicaciones de tu empresa disponibles y correctamente administradas.',
  features:['Hosting web','Registro y configuración de dominios','Correos corporativos personalizados','Certificados SSL','Configuración de servicios','Administración y mantenimiento'],
  benefits:['Usa un dominio y correo coherentes con tu marca.','Coordina la configuración y el mantenimiento de tus servicios.'],
 },
 {
  id:'infraestructura', name:'Infraestructura TI', icon:'<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4m-6 4v-4h12v4"/>',
  headline:'Tecnología que conecta',
  description:'Soluciones de infraestructura tecnológica respaldadas por mi formación profesional como Ingeniero en Conectividad y Redes.',
  features:['Conectividad y redes','Administración de sistemas','Configuración de servicios cloud','Microsoft 365','Infraestructura informática','Asesoría tecnológica empresarial'],
  benefits:['Organiza la conectividad y los accesos de tu equipo.','Planifica cambios de infraestructura según las necesidades de tu operación.'],
 },
 {
  id:'soporte', name:'Soporte tecnológico', icon:'<path d="M12 3l7 3v5c0 4-2.7 7.2-7 10-4.3-2.8-7-6-7-10V6l7-3Zm-3 9 2 2 4-4"/>',
  headline:'Tecnología sin complicaciones',
  description:'Asistencia técnica y mantenimiento para personas, emprendimientos y empresas que necesitan soluciones tecnológicas confiables.',
  features:['Soporte remoto','Mantenimiento web','Resolución de incidencias','Diagnóstico tecnológico','Configuración de sistemas','Asesoramiento personalizado'],
  benefits:['Entiende el origen de las incidencias y qué hacer a continuación.','Mantén tus sistemas y tu sitio con asistencia ajustada a tus necesidades.'],
 },
];

const budgets = ['Por definir','Menos de $100.000','$100.000 – $300.000','$300.000 – $500.000','Más de $500.000'];
const arrow='<svg class="services-arrow" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9 9 3M3 3h6v6"/></svg>';
const ServiceIcon = (service) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${service.icon}</svg>`;
const getService = id => catalog.find(service=>service.id===id);

function catalogView(){
 return `<section class="services-page services-catalog">
  <header class="services-header">
   <p class="services-kicker">BCM IA · SERVICIOS</p>
   <h2 tabindex="-1">Soluciones digitales.</h2>
   <p>Tecnología diseñada para impulsar tu negocio.</p>
  </header>
  <div class="services-bento">${catalog.map(service=>`
   <button type="button" class="services-card glass glass-enhanced" data-service="${service.id}" data-view="${service.id}">
    <span class="services-icon">${ServiceIcon(service)}</span>
    <strong>${service.name}</strong>
    ${service.id==='web'?`<span class="services-card-headline">${service.headline}</span>`:''}
    <span class="services-explore">Explorar ${arrow}</span>
   </button>`).join('')}</div>
  <button type="button" class="btn services-action" data-view="cotizar">Configura tu proyecto</button>
 </section>`;
}

function detailView(service, projects){
 const related=projects.filter(project=>service.related?.includes(project.app));
 return `<section class="services-page services-detail" data-service="${service.id}">
  <div class="services-detail-bar">
   <button type="button" class="services-detail-back" data-back aria-label="Volver al catálogo">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.5 5-7 7 7 7m-7-7H21"/></svg>
   </button>
   <p>BCM IA · SERVICIOS</p>
  </div>
  <header class="services-feature glass-enhanced">
   <span class="services-detail-icon">${ServiceIcon(service)}</span>
   <h2 tabindex="-1">${service.name}</h2>
   <p class="services-tagline">${service.headline}</p>
   <p>${service.description}</p>
  </header>
  <section class="services-block">
   <h3>Qué incluye</h3>
   <ul class="services-features">${service.features.map(item=>`<li><svg class="services-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 2.8 2.8 5.2-5.3"/></svg><span>${item}</span></li>`).join('')}</ul>
  </section>
  <section class="services-block">
   <h3>Beneficios para tu negocio</h3>
   <ul class="services-benefits">${service.benefits.map(item=>`<li>${item}</li>`).join('')}</ul>
  </section>
  ${related.length?`<section class="services-block">
   <h3>Proyectos relacionados</h3>
   ${related.map(project=>`<button type="button" class="services-project glass" data-open="${project.app}">
    <span><b>${project.name}</b><small>${project.summary}</small></span>${arrow}
   </button>`).join('')}
  </section>`:''}
  <button type="button" class="btn services-action" data-view="cotizar/${service.id}">Cotizar mi proyecto</button>
 </section>`;
}

function quoteView(selected){
 return `<section class="services-page services-quote"${selected?` data-service="${selected.id}"`:''}>
  ${selected?`<button type="button" class="services-back" data-view="${selected.id}">‹ Volver al servicio</button>`:
  '<button type="button" class="services-back" data-back>‹ Volver al catálogo</button>'}
  <header class="services-header">
   <p class="services-kicker">BCM IA · COTIZACIÓN</p>
   <h2 tabindex="-1">Configura tu proyecto</h2>
  </header>
  <form class="services-form" data-service-quote>
   <label>Nombre o empresa<input class="glass" name="nombre" type="text" autocomplete="name" maxlength="120" required></label>
   <fieldset>
    <legend>Servicio requerido</legend>
    <div class="services-choices">${catalog.map(s=>`<label class="glass" data-service="${s.id}"><input type="checkbox" name="servicio" value="${s.id}"${s===selected?' checked':''}><span>${s.name}</span></label>`).join('')}</div>
   </fieldset>
   <label>¿Qué necesitas?<textarea class="glass" name="descripcion" rows="4" maxlength="1000" required></textarea></label>
   <label>Presupuesto aproximado (CLP) <small>Opcional</small>
    <select class="glass" name="presupuesto">${budgets.map((budget,index)=>`<option value="${index}">${budget}</option>`).join('')}</select>
   </label>
   <p class="services-budget-note">Los rangos son orientativos y no representan precios oficiales.</p>
   <p class="services-error" role="alert" hidden></p>
   <button type="submit" class="btn services-action">Enviar por WhatsApp</button>
   <p class="services-budget-note">Sin compromiso de contratación</p>
  </form>
 </section>`;
}

export function servicesView(view, projects){
 const service=getService(view);
 const quote=view==='cotizar'||view.startsWith('cotizar/');
 const content=quote?quoteView(getService(view.split('/')[1])):service?detailView(service,projects):catalogView();
 const sidebar=`<nav class="services-sidebar" aria-label="Catálogo de servicios">
  <button type="button" data-back${!view?' aria-current="true"':''}>Catálogo</button>
  ${catalog.map(item=>`<button type="button" data-view="${item.id}"${item===service?' aria-current="true"':''}>${item.name}</button>`).join('')}
 </nav>`;
 return sidebar+content;
}

export function submitServiceQuote(form, whatsapp){
 const data=new FormData(form);
 const name=data.get('nombre').trim();
 const description=data.get('descripcion').trim();
 const selected=catalog.filter(service=>data.getAll('servicio').includes(service.id)).map(service=>service.name);
 const error=form.querySelector('.services-error');
 const field=!name?'nombre':!selected.length?'servicio':!description?'descripcion':'';
 if(field){
  const messages={nombre:'Escribe tu nombre o el de tu empresa.',servicio:'Selecciona al menos un servicio.',descripcion:'Describe brevemente qué necesitas.'};
  error.textContent=messages[field];
  error.hidden=false;
  form.querySelector(`[name="${field}"]`).focus();
  return;
 }
 error.hidden=true;
 const budget=budgets[data.get('presupuesto')]||budgets[0];
 const message=[
  'Hola Benjamín, me interesa cotizar un proyecto con BCM IA.',
  `Nombre o empresa: ${name}`,
  `Servicio: ${selected.join(', ')}`,
  `Descripción del proyecto: ${description}`,
  `Presupuesto aproximado: ${budget}`,
  'Me gustaría conocer más información y conversar sobre las posibilidades.',
 ].join('\n\n');
 window.open(`${whatsapp}?text=${encodeURIComponent(message)}`,'_blank','noopener,noreferrer');
}
