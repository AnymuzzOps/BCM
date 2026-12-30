const artwork = {
 'agent-studio': '<path d="M16 8V5"/><circle cx="16" cy="4" r="1.6" fill="#8ff7df"/><rect x="4" y="8" width="24" height="19" rx="8" class="icon-surface"/><rect x="7" y="11" width="18" height="12" rx="5" fill="#201842"/><path d="M12 15v3m8-3v3m-6 2q2 2 4 0" stroke="#8ff7df"/><path d="M2 15v5m28-5v5" stroke="#d1baff"/>',
 'creator-studio': '<path class="icon-surface" d="M5 14h22v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3Z"/><path d="m5 12-1-5 21-4 1 5Z" fill="#98f3d9"/><path d="m9 6 4 4m4-5 4 4" stroke="#5746ac"/><path d="m14 17 6 3.5-6 3.5Z" fill="currentColor"/>',
 idea: '<path class="icon-surface" d="M12 22v-2c0-1.4-1-2.2-2-3.2a7 7 0 1 1 10 0c-1 1-2 1.8-2 3.2v2Z"/><path class="icon-highlight" d="M12 25h6m-4.5 3h3M15 21v-5m-2-2 2 2 2-2M25 4v6m-3-3h6"/><path d="M5.5 19v4m-2-2h4" opacity=".65"/>',
 'sobre-mi': '<rect x="6" y="4" width="20" height="24" rx="4" class="icon-surface"/><path d="M10 9h12" opacity=".55"/><circle cx="16" cy="15" r="3" class="icon-highlight"/><path d="M10.5 24v-1a5.5 5.5 0 0 1 11 0v1" class="icon-highlight"/>',
 servicios: '<rect x="4.5" y="6" width="23" height="20" rx="4" class="icon-surface"/><path d="M8.5 11h15M16 16h7.5M16 21h5" opacity=".66"/><path d="m9 17 1.5 1.5 3-3M9 22h3" class="icon-highlight"/>',
 ajustes: '<path class="icon-surface" d="m13 4-.7 3.3-2.2 1.3-3.2-1-2.2 3.8 2.5 2.3v2.6l-2.5 2.3 2.2 3.8 3.2-1 2.2 1.3L13 26h4.5l.7-3.3 2.2-1.3 3.2 1 2.2-3.8-2.5-2.3v-2.6l2.5-2.3-2.2-3.8-3.2 1-2.2-1.3-.7-3.3Z" transform="translate(.75 1)"/><circle cx="16" cy="16" r="4.4" class="icon-highlight"/><circle cx="16" cy="16" r="1" fill="currentColor" stroke="none"/>',
 reloj: '<circle cx="16" cy="16" r="11.5" class="icon-surface"/><path d="M16 7.5v1.3m0 14.4v1.3M7.5 16h1.3m14.4 0h1.3" opacity=".64"/><path d="M16 11v5l3.5 2.2" class="icon-highlight"/><circle cx="16" cy="16" r="1.15" fill="currentColor" stroke="none"/>',
 juegos: '<path class="icon-surface" d="M11 9.5h10c3.6 0 5.3 2.5 6.3 5.7l1.1 4.3c1 3.8-2.4 5.4-4.7 2.7l-2.5-2.7H10.8l-2.5 2.7c-2.3 2.7-5.7 1.1-4.7-2.7l1.1-4.3C5.7 12 7.4 9.5 11 9.5Z"/><path d="M8 15.5h6m-3-3v6" class="icon-highlight"/><circle cx="22" cy="14.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="24.5" cy="17" r="1.1" fill="currentColor" stroke="none"/>',
 store: '<path class="icon-surface" d="M4 9a3 3 0 0 1 3-3h6l3 3h9a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z"/><path d="M4 13h24" opacity=".62"/><path d="m13 17-2 2 2 2m6-4 2 2-2 2" class="icon-highlight"/>',
 noticias: '<rect x="6" y="5" width="17" height="22" rx="3" class="icon-surface"/><path d="M23 12h4v11a4 4 0 0 1-4 4M10 20h9m-9 3h6" opacity=".75"/><rect x="10" y="9" width="9" height="7" rx="1.2" class="icon-highlight"/>',
};

export function appIcon(id) {
 const symbol = artwork[id];
 return symbol
  ? `<i class="glass tl app-art" data-app="${id}"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbol}</svg></i>`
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
  ? `<svg class="system-icon weather-icon" viewBox="0 0 24 24" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${weatherArtwork[kind]}</svg>`
  : '';
}

const systemArtwork = {
 notifications:'<path d="M5.5 17.5h13l-1.5-2.6V9a5 5 0 0 0-10 0v5.9ZM10 20a2.2 2.2 0 0 0 4 0M12 4V2.8"/>',
 control:'<path d="M4 7h3m5 0h8M4 17h8m5 0h3"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/>',
 lite:'<path d="M13.5 2.5 5.5 13H11l-.5 8.5 8-10.5H13Z"/>',
 torch:'<path d="M7 3h10v5l-3 4v8h-4v-8L7 8zM7 7h10"/>',
 wallpaper:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m4 17 6-6 4 4 3-3 4 4"/>',
 cinema:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 9h18M3 15h18"/>',
 share:'<path d="M12 15V3m-4 4 4-4 4 4M6 12v8h12v-8"/>',
 project:'<path d="M3.5 8a2 2 0 0 1 2-2H10l2 2h6.5a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2ZM4 11h16"/>',
};

export function systemIcon(id) {
 const store = id === 'store';
 return `<svg class="system-icon" viewBox="0 0 ${store?'32 32':'24 24'}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${store?artwork.store:systemArtwork[id]}</svg>`;
}
