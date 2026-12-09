const artwork = {
 'sobre-mi': '<rect x="6" y="4" width="20" height="24" rx="4" class="icon-surface"/><path d="M10 9h12" opacity=".55"/><circle cx="16" cy="15" r="3" class="icon-highlight"/><path d="M10.5 24v-1a5.5 5.5 0 0 1 11 0v1" class="icon-highlight"/>',
 servicios: '<rect x="4.5" y="6" width="23" height="20" rx="4" class="icon-surface"/><path d="M8.5 11h15M16 16h7.5M16 21h5" opacity=".66"/><path d="m9 17 1.5 1.5 3-3M9 22h3" class="icon-highlight"/>',
 ajustes: '<path class="icon-surface" d="m13 4-.7 3.3-2.2 1.3-3.2-1-2.2 3.8 2.5 2.3v2.6l-2.5 2.3 2.2 3.8 3.2-1 2.2 1.3L13 26h4.5l.7-3.3 2.2-1.3 3.2 1 2.2-3.8-2.5-2.3v-2.6l2.5-2.3-2.2-3.8-3.2 1-2.2-1.3-.7-3.3Z" transform="translate(.75 1)"/><circle cx="16" cy="16" r="4.4" class="icon-highlight"/><circle cx="16" cy="16" r="1" fill="currentColor" stroke="none"/>',
 reloj: '<circle cx="16" cy="16" r="11.5" class="icon-surface"/><path d="M16 7.5v1.3m0 14.4v1.3M7.5 16h1.3m14.4 0h1.3" opacity=".64"/><path d="M16 11v5l3.5 2.2" class="icon-highlight"/><circle cx="16" cy="16" r="1.15" fill="currentColor" stroke="none"/>',
 juegos: '<path class="icon-surface" d="M11 9.5h10c3.6 0 5.3 2.5 6.3 5.7l1.1 4.3c1 3.8-2.4 5.4-4.7 2.7l-2.5-2.7H10.8l-2.5 2.7c-2.3 2.7-5.7 1.1-4.7-2.7l1.1-4.3C5.7 12 7.4 9.5 11 9.5Z"/><path d="M8 15.5h6m-3-3v6" class="icon-highlight"/><circle cx="22" cy="14.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="24.5" cy="17" r="1.1" fill="currentColor" stroke="none"/>',
 store: '<path class="icon-surface" d="M4 9a3 3 0 0 1 3-3h6l3 3h9a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z"/><path d="M4 13h24" opacity=".62"/><path d="m13 17-2 2 2 2m6-4 2 2-2 2" class="icon-highlight"/>',
 noticias: '<rect x="6" y="5" width="17" height="22" rx="3" class="icon-surface"/><path d="M23 12h4v11a4 4 0 0 1-4 4M10 20h9m-9 3h6" opacity=".75"/><rect x="10" y="9" width="9" height="7" rx="1.2" class="icon-highlight"/>',
};

export function dockIcon(id) {
 const symbol = artwork[id];
 return symbol
  ? `<i class="glass tl dock-app-art" data-app="${id}"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbol}</svg></i>`
  : '';
}

const cloud = '<path class="weather-cloud" d="M6.2 18.5a3.8 3.8 0 1 1 .9-7.5 5.3 5.3 0 0 1 10.2.6 3.5 3.5 0 1 1 1 6.9Z"/>';
const sun = '<circle class="weather-sun" cx="12" cy="12" r="4"/><path class="weather-sun" d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/>';
const weatherArtwork = {
 sun,
 cloud,
 partly: '<g transform="translate(-1 -2) scale(.75)">'+sun+'</g>'+cloud,
 fog: cloud+'<path class="weather-cloud" d="M5 21h14"/>',
 night: '<path class="weather-sun" d="M19.7 15.5A8.2 8.2 0 0 1 8.5 4.3a8.2 8.2 0 1 0 11.2 11.2Z"/><path class="weather-cloud" d="M17.5 4v4m-2-2h4"/>',
 rain: '<g transform="translate(0 -3)">'+cloud+'</g><path class="weather-water" d="m8 18-1 2.5m6-2.5-1 2.5m6-2.5-1 2.5"/>',
 snow: '<g transform="translate(0 -3)">'+cloud+'</g><path class="weather-cloud" d="M8 19h.01m4 2h.01m4-2h.01"/>',
 storm: '<g transform="translate(0 -3)">'+cloud+'</g><path class="weather-sun" d="m13 16-3 3h4l-2 3"/>',
};

export function weatherIcon(kind) {
 return Object.hasOwn(weatherArtwork, kind)
  ? `<svg class="desktop-weather-icon" viewBox="0 0 24 24" aria-hidden="true">${weatherArtwork[kind]}</svg>`
  : '';
}
