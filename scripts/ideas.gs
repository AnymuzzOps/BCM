function doPost(event) {
 const properties = PropertiesService.getScriptProperties();
 const secret = properties.getProperty('IDEAS_WEBHOOK_SECRET');
 const spreadsheetId = properties.getProperty('IDEAS_SPREADSHEET_ID');
 let input;
 try { input = JSON.parse(event.postData.contents); }
 catch { return ideaResponse({error:'invalid'}); }
 if (!secret || !spreadsheetId || input?.secret !== secret) return ideaResponse({error:'unauthorized'});

 const lock = LockService.getScriptLock();
 if (!lock.tryLock(4000)) return ideaResponse({error:'busy'});
 try {
  const workbook = SpreadsheetApp.openById(spreadsheetId);
  const sheet = workbook.getSheetByName('Ideas') || workbook.insertSheet('Ideas');
  if (!sheet.getLastRow()) {
   sheet.appendRow(['Fecha', 'Nombre', 'Correo', 'Idea', 'Descripción', 'ID', 'Notificación', 'Sesión']);
  }
  const last = sheet.getLastRow();
  const existing = last > 1
   ? sheet.getRange(2, 6, last - 1, 1).createTextFinder(input.id).matchEntireCell(true).findNext()
   : null;
  if (existing && sheet.getRange(existing.getRow(), 8).getValue() !== input.session) {
   return ideaResponse({error:'invalid'});
  }
  let row = existing?.getRow();
  if (!row) {
   const cache = CacheService.getScriptCache();
   const key = 'ideas:' + input.session;
   const count = Number(cache.get(key) || 0);
   if (count >= 3) return ideaResponse({error:'rate'});
   row = last + 1;
   // Store visitor content as literal text, including strings that begin like spreadsheet formulas.
   const values = [input.name, input.email, input.title, input.description].map(value => "'" + value);
   sheet.getRange(row, 2, 1, 4).setNumberFormat('@');
   sheet.getRange(row, 1, 1, 8).setValues([[new Date(), ...values, input.id, 'Pendiente', input.session]]);
   SpreadsheetApp.flush();
   cache.put(key, String(count + 1), 600);
  }
  const notification = sheet.getRange(row, 7);
  if (notification.getValue() !== 'Enviada') {
   const [name, email, title, description] = sheet.getRange(row, 2, 1, 4).getValues()[0];
   MailApp.sendEmail({
    to:'benjamincorrales20@gmail.com',
    subject:'Nueva propuesta para BCM IA',
    body:['Nombre: ' + name, 'Correo: ' + email, 'Idea: ' + title, '', description].join('\n')
   });
   notification.setValue('Enviada');
   SpreadsheetApp.flush();
  }
  return ideaResponse({received:true, id:input.id});
 } catch {
  return ideaResponse({error:'unavailable'});
 } finally {
  lock.releaseLock();
 }
}

function ideaResponse(payload) {
 return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
