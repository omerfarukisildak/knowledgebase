// ikonlar.js — Inline SVG ikon seti
// Harici ikon paketi/CDN YOK (11 §2 "framework yok" + PWA çevrimdışı çalışsın).
// Referans görseldeki ince çizgili (outline) stil: stroke tabanlı, 1.7-1.9 kalınlık.

const YOLLAR = {
  sparkle:  '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
  home:     '<path d="M3 10.2L12 3l9 7.2"/><path d="M5.5 9v11h13V9"/><path d="M9.7 20v-6.2h4.6V20"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.2 9.3a2.9 2.9 0 015.6 1c0 1.9-2.8 2.2-2.8 4"/><circle cx="12" cy="17.4" r=".9" fill="currentColor" stroke="none"/>',
  doc:      '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 15.5h6M9 8.5h2"/>',
  inbox:    '<path d="M4 13l2.2-8h11.6L20 13v6H4z"/><path d="M4 13h4l1 2.4h6l1-2.4h4"/>',
  verify:   '<circle cx="12" cy="12" r="9"/><path d="M8.3 12.4l2.6 2.6 4.8-5.2"/>',
  bell:     '<path d="M6.5 10a5.5 5.5 0 0111 0c0 4 1.4 5.4 1.4 5.4H5.1S6.5 14 6.5 10z"/><path d="M10.2 18.6a2 2 0 003.6 0"/>',
  book:     '<path d="M6 3.5h9.5A2.5 2.5 0 0118 6v14.5H8.5A2.5 2.5 0 016 18z"/><path d="M6 16.2h12"/><path d="M9.2 8h5.6M9.2 11.4h5.6"/>',
  tag:      '<path d="M11.4 3.6H20V12l-8.2 8.2a1.6 1.6 0 01-2.3 0L3.8 14.6a1.6 1.6 0 010-2.3z"/><circle cx="16.1" cy="7.9" r="1.4"/>',
  building: '<path d="M5 21V4.6a1 1 0 011-1h7a1 1 0 011 1V21"/><path d="M14 9.6h4a1 1 0 011 1V21"/><path d="M3.5 21h17"/><path d="M8 7.4h3M8 10.8h3M8 14.2h3M16.4 13h1M16.4 16.4h1"/>',
  note:     '<path d="M6 3.5h12v13.2L14.2 20.5H6z"/><path d="M14.2 20.5v-3.8H18"/><path d="M9.2 8h5.6M9.2 11.4h5.6"/>',
  mail:     '<rect x="3.2" y="5.4" width="17.6" height="13.2" rx="2"/><path d="M3.8 6.4l8.2 6.4 8.2-6.4"/>',
  user:     '<circle cx="12" cy="8.2" r="3.6"/><path d="M5.2 20.4a6.8 6.8 0 0113.6 0"/>',
  roles:    '<circle cx="7.4" cy="7.6" r="2.6"/><circle cx="7.4" cy="16.4" r="2.6"/><path d="M13 6.4h7M13 9.2h4.2M13 15.2h7M13 18h4.2"/>',
  gear:     '<circle cx="12" cy="12" r="3.1"/><path d="M12 2.8l1 2.5 2.6-.9 1 1.7-1.8 2 1.8 2-1 1.7-2.6-.9-1 2.5h-.1l-1-2.5-2.6.9-1-1.7 1.8-2-1.8-2 1-1.7 2.6.9 1-2.5z" transform="translate(0 3.1) scale(1 1.05)"/>',
  chart:    '<path d="M4 20.2h16"/><rect x="5.6" y="12" width="3.2" height="6"/><rect x="10.4" y="7.4" width="3.2" height="10.6"/><rect x="15.2" y="9.8" width="3.2" height="8.2"/>',
  scale:    '<path d="M12 4v16"/><path d="M6.4 6.6h11.2"/><path d="M6.4 6.6L3.6 13h5.6z"/><path d="M17.6 6.6L14.8 13h5.6z"/><path d="M8.4 20.2h7.2"/>',
  bolt:     '<path d="M13.4 2.6L5.8 13.4h5l-1.2 8 7.6-10.8h-5z"/>',
  search:   '<circle cx="10.9" cy="10.9" r="6.6"/><path d="M15.8 15.8l4.4 4.4"/>',
  send:     '<path d="M20.4 3.6L3.6 10.4l6.6 2.6 2.6 6.6z"/><path d="M20.4 3.6l-8.6 9"/>',
  plus:     '<path d="M12 5.4v13.2M5.4 12h13.2"/>',
  arrow:    '<path d="M4.4 12h14.4"/><path d="M13.4 6.6L18.8 12l-5.4 5.4"/>',
  calc:     '<rect x="5.4" y="3.4" width="13.2" height="17.2" rx="2"/><rect x="8" y="6.4" width="8" height="3"/><path d="M8.6 13h.1M12 13h.1M15.4 13h.1M8.6 16.6h.1M12 16.6h.1M15.4 16.6h.1" stroke-width="2.4" stroke-linecap="round"/>',
  calendar: '<rect x="3.6" y="5.4" width="16.8" height="15" rx="2"/><path d="M3.6 10h16.8"/><path d="M8.4 3.4v3.6M15.6 3.4v3.6"/>',
  receipt:  '<path d="M6 3.4h12v17.2l-3-1.8-3 1.8-3-1.8-3 1.8z"/><path d="M9 8.4h6M9 12h4"/>',
  umbrella: '<path d="M12 3.6a8.4 8.4 0 018.4 8.4H3.6A8.4 8.4 0 0112 3.6z"/><path d="M12 12v6.2a2 2 0 003.8.8"/>',
  flag:     '<path d="M6 3.6v17"/><path d="M6 4.6h11l-1.8 4 1.8 4H6z"/>',
  shield:   '<path d="M12 3.2l7 2.6v5.4c0 4.4-3 7.4-7 9.6-4-2.2-7-5.2-7-9.6V5.8z"/><path d="M8.8 11.8l2.2 2.2 4-4.2"/>',
  link:     '<path d="M9.4 14.6l5.2-5.2"/><path d="M11 7l1.8-1.8a3.5 3.5 0 015 5L16 12"/><path d="M13 17l-1.8 1.8a3.5 3.5 0 01-5-5L8 12"/>',
  clock:    '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.2V12l3.4 2"/>',
  eye:      '<path d="M2.4 12S5.8 6.2 12 6.2 21.6 12 21.6 12 18.2 17.8 12 17.8 2.4 12 2.4 12z"/><circle cx="12" cy="12" r="2.8"/>',
  eyeoff:   '<path d="M4 4l16 16"/><path d="M9.6 5.2A8.6 8.6 0 0112 5c6.2 0 9.6 7 9.6 7a15 15 0 01-2.6 3.4"/><path d="M6.2 7.6A15.5 15.5 0 002.4 12s3.4 7 9.6 7a8.7 8.7 0 003.2-.6"/><path d="M9.6 9.9a3 3 0 004.3 4.3"/>',
  menu:     '<path d="M4 7h16M4 12h16M4 17h16"/>',
  merge:    '<path d="M6 4v5.4a4 4 0 004 4h8"/><path d="M6 20v-5.4a4 4 0 014-4h8"/><path d="M15.4 9.8l2.8 3.6-2.8 3.6"/>',
  refresh:  '<path d="M20 12a8 8 0 11-2.6-5.9"/><path d="M20 4v4.4h-4.4"/>',
  logout:   '<path d="M14.6 7.4V5a1.6 1.6 0 00-1.6-1.6H6.2A1.6 1.6 0 004.6 5v14a1.6 1.6 0 001.6 1.6H13a1.6 1.6 0 001.6-1.6v-2.4"/><path d="M9.4 12h10"/><path d="M16.6 8.8L19.8 12l-3.2 3.2"/>',
  thumbup:  '<path d="M7 10.6h2.4l3-6.4a2 2 0 012.8 2.4l-1 4h4a1.8 1.8 0 011.7 2.3l-1.7 6a1.8 1.8 0 01-1.7 1.3H7"/><rect x="3.4" y="10.6" width="3.6" height="9.6" rx="1"/>',
  thumbdown:'<path d="M7 13.4h2.4l3 6.4a2 2 0 002.8-2.4l-1-4h4a1.8 1.8 0 001.7-2.3l-1.7-6A1.8 1.8 0 0016.5 3.8H7"/><rect x="3.4" y="3.8" width="3.6" height="9.6" rx="1"/>',
  sparkles: '<path d="M12 4l1.4 3.8L17 9.2l-3.6 1.4L12 14.4l-1.4-3.8L7 9.2l3.6-1.4z"/><path d="M18 15l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/><path d="M6 15.6l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z"/>',
  filter:   '<path d="M3.6 5.4h16.8l-6.4 7.6v6.4l-4-2.2v-4.2z"/>',
  external: '<path d="M14 4.4h5.6V10"/><path d="M19.6 4.4L11 13"/><path d="M17 13.6v5a1.6 1.6 0 01-1.6 1.6H5.6A1.6 1.6 0 014 18.6V8.8a1.6 1.6 0 011.6-1.6h5"/>',
  lock:     '<rect x="5" y="10.6" width="14" height="9.8" rx="2"/><path d="M8.4 10.6V7.8a3.6 3.6 0 017.2 0v2.8"/>',
  unlock:   '<rect x="5" y="10.6" width="14" height="9.8" rx="2"/><path d="M8.4 10.6V7.8a3.6 3.6 0 016.8-1.7"/>',
  check:    '<path d="M5 12.6l4.4 4.4L19 7.4"/>',
  x:        '<path d="M6 6l12 12M18 6L6 18"/>',
  pencil:   '<path d="M4.6 19.4l.8-3.6L15.8 5.4a1.8 1.8 0 012.6 0l1.2 1.2a1.8 1.8 0 010 2.6L9.2 19.4z"/><path d="M14.6 6.6l2.8 2.8"/>',
  download: '<path d="M12 4v10.6"/><path d="M8.2 11.2L12 15l3.8-3.8"/><path d="M4.8 19.4h14.4"/>',
  upload:   '<path d="M12 19.4V8.8"/><path d="M8.2 12.6L12 8.8l3.8 3.8"/><path d="M4.8 4.6h14.4"/>',
  info:     '<circle cx="12" cy="12" r="8.8"/><path d="M12 11v5.4"/><circle cx="12" cy="7.9" r=".9" fill="currentColor" stroke="none"/>'
};

/** Inline SVG döndürür. HTML template'lerine doğrudan gömülür. */
export function ikon(ad, sinif = '') {
  const yol = YOLLAR[ad] || YOLLAR.info;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round" class="${sinif}" aria-hidden="true">${yol}</svg>`;
}

export const ikonVar = ad => Object.prototype.hasOwnProperty.call(YOLLAR, ad);
