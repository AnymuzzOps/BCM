const apiUrl = location.origin === 'https://anymuzzops.github.io'
 ? 'https://ia-bcm.pages.dev/api/ideas'
 : new URL('./api/ideas', document.baseURI);

export function ideaView() {
 return `<section class="idea-page">
  <header class="idea-hero glass glass-enhanced">
   <span>Mándame tu idea</span>
   <h2>Tú imagínalo, yo lo hago realidad</h2>
   <p>Cuéntame qué quieres crear: una aplicación, una página web, un sistema, un SaaS o cualquier otra idea tecnológica.</p>
  </header>
  <form class="idea-form" data-idea-form>
   <label>Nombre<input name="name" required autocomplete="name" maxlength="100"></label>
   <label>Correo electrónico<input name="email" required type="email" autocomplete="email" maxlength="254"></label>
   <label class="idea-wide">Nombre de la idea<input name="title" required maxlength="120"></label>
   <label class="idea-wide">Describe tu idea<textarea name="description" required rows="5" maxlength="3000"></textarea></label>
   <div class="idea-trap" aria-hidden="true"><label>Sitio web<input name="website" tabindex="-1" autocomplete="off"></label></div>
   <button class="btn pri idea-wide" type="submit">Enviar mi idea</button>
   <p class="idea-status idea-wide" role="status">Usaré tu correo para responderte.</p>
  </form>
 </section>`;
}

export async function submitIdea(form) {
 const button = form.querySelector('button[type="submit"]');
 if (button.disabled) return;
 const status = form.querySelector('[role="status"]');
 const original = Object.fromEntries(new FormData(form));
 const fields = {...original};
 for (const field of ['name', 'email', 'title', 'description']) {
  fields[field] = fields[field].trim();
  if (!fields[field]) {
   status.textContent = 'Completa todos los campos para enviar tu idea.';
   form.elements[field].focus();
   return;
  }
 }
 button.disabled = true;
 status.textContent = 'Enviando tu idea…';
 try {
  const response = await fetch(apiUrl, {
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify(fields),
   signal:AbortSignal.timeout(20000)
  });
  const result = await response.json();
  if (response.ok && result?.received === true) {
   status.textContent = 'Tu idea fue recibida. ¡Gracias por compartirla!';
   if (JSON.stringify(Object.fromEntries(new FormData(form))) === JSON.stringify(original)) form.reset();
  } else if (response.status === 409) {
   status.textContent = 'Ya hay un intento con estos datos. Aún no pudimos confirmar la recepción.';
  } else if (response.status === 429) {
   status.textContent = 'Alcanzaste el límite de envíos. Inténtalo en unos minutos.';
  } else if (response.status === 403) {
   status.textContent = 'La verificación de seguridad venció. Copia tu propuesta antes de recargar la página.';
  } else if (response.status === 400) {
   status.textContent = 'Revisa los datos e inténtalo de nuevo.';
  } else {
   status.textContent = 'No pudimos confirmar la recepción. Conserva los datos de tu propuesta.';
  }
 } catch {
  status.textContent = 'No pudimos confirmar la recepción. Conserva los datos de tu propuesta.';
 } finally {
  button.disabled = false;
 }
}
