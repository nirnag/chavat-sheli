import { save, isMobile } from './track.js?v=4';
document.querySelectorAll('.wa-link').forEach(a => a.addEventListener('click', () => save('clicks', { src: 'site', mobile: isMobile(), ref: (document.referrer || '').slice(0, 200) })));
