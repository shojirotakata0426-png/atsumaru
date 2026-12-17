// Four cloisonné ornaments. No fragment ids, even when repeated in the guide.
const icons = (() => {
  const crest = body => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">' + body + '</svg>';
  const around = (n, body) => Array.from({length:n}, (_,i) => '<g transform="rotate(' + i*360/n + ')">' + body + '</g>').join('');
  const gold = '#ffe4a9';
  const sakura = crest(`<g transform="translate(50 51) rotate(-10)">
    ${around(5, `<path d="M0 1C-8-10-28-30-7-46L0-39L7-46C28-30 8-10 0 1Z" fill="#ee688d" stroke="${gold}" stroke-width="2.3"/>
      <path d="M0-9C-6-14-17-27-7-42L0-36L7-42Q23-28 0-9" fill="#ffa2b7"/>
      <path d="M0-10C-8-20-15-32-7-42L0-36Q-4-27 0-10" fill="#ffccd2"/>
      <path d="M-15-29Q-15-37-7-44L0-37" stroke="#fff1db" stroke-width="2"/>`)}
    <path d="M0-17L6-8L16-5L10 3L10 14L0 10L-10 14L-10 3L-16-5L-6-8Z" fill="#cb4369"/>
    ${around(5, `<path d="M0-5V-21M0-7L-8-16" stroke="${gold}" stroke-width="1.8"/>
      <circle cy="-21" r="2.8" fill="#fff2bf"/><circle cx="-8" cy="-16" r="1.9" fill="#ffd176"/>`)}
    <circle r="7.6" stroke="#ffefbe" stroke-width="2" fill="#f59849"/><circle r="3.2" cx="-2" cy="-2" fill="#ffebb2"/>
  </g>`);
  const jade = crest(`
    <path d="M23 77C-4 29 46 28 90 7C80 50 84 98 23 77Z" fill="#138877" stroke="${gold}" stroke-width="2.8"/>
    <path d="M24 76C0 32 47 28 87 10C65 38 45 47 24 76" fill="#56dabb"/>
    <path d="M27 41Q36 31 81 15Q36 30 23 68Q18 52 27 41" fill="#afefbf"/>
    <path d="M30 72Q67 77 76 39Q54 57 30 72" fill="#2db599"/>
    <path d="M10 92C29 59 61 45 84 16" stroke="${gold}" stroke-width="4.4"/>
    <path d="M34 62Q30 48 41 38M54 45Q53 35 61 28M38 58Q52 65 67 55M56 43Q65 45 74 39" stroke="#ffe8ad" stroke-width="2.5"/>
    <path d="M18 61C13 31 48 29 74 16" stroke="#fff4d1" stroke-width="1.6"/>
    <path d="M16 14Q17 23 25 24Q17 25 16 34Q15 25 7 24Q15 23 16 14" fill="${gold}"/>`);
  const maple = crest(`<g transform="rotate(12 50 50)">
    <path d="M50 60C50 80 46 87 40 94" stroke="#f8bf6e" stroke-width="4.3"/>
    <path d="M50 64L40 73L39 70L18 79L32 62L8 58L12 55L3 46L21 47L20 44L34 50L19 31L24 32L14 13L33 26L33 22L44 40L40 22L44 24L50 2L56 24L60 22L56 40L67 22L67 26L86 13L76 32L81 31L66 50L80 44L79 47L97 46L88 55L92 58L68 62L82 79L61 70L60 73Z" fill="#ec4b30" stroke="#ffd184" stroke-width="2.4"/>
    <path d="M50 62V7L45 27L42 25L46 46L18 17L27 34L23 33L40 53L8 48L15 55L12 57L36 61L23 75Z" fill="#ff993e"/>
    <path d="M50 62L82 18L73 35L77 34L61 54L92 48L85 56L63 61L76 74Z" fill="#ff7827"/>
    <path d="M50 64V14M50 61L24 25M50 61L76 25M50 61L14 51M50 61L86 51M50 61L29 72M50 61L71 72" stroke="#ffe6a0" stroke-width="2.4"/>
    <path d="M50 52L53 59L60 61L53 63L50 70L47 63L40 61L47 59Z" fill="#fff4c8"/>
  </g>`);
  const snow = crest(`<g transform="translate(50 50)">
    ${around(6, `<path d="M0-9V-41M-11-35L0-25L11-35M-12-22L0-13L12-22" stroke="#72b9f8" stroke-width="6"/>
      <path d="M0-14V-43M-11-36L0-26L11-36M-12-23L0-14L12-23" stroke="#d7f8ff" stroke-width="2.6"/>
      <path d="M0-48L4-42L0-36L-4-42Z" fill="#fff3ca" stroke="#ffd588" stroke-width="1.3"/>`)}
    <path d="M0-15L13-7.5V7.5L0 15L-13 7.5V-7.5Z" fill="#4283d1" stroke="#fff1be" stroke-width="2.6"/>
    <path d="M0-11L3-3L9-5L5 0L9 5L3 3L0 11L-3 3L-9 5L-5 0L-9-5L-3-3Z" fill="#e6ffff"/>
  </g>`);
  return [sakura,jade,maple,snow];
})();
