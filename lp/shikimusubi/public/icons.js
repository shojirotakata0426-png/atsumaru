// Seasonal crests. No SVG ids, so repeated tiles can share a document.
const icons = (() => {
  const crest = art => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">' + art + '</svg>';
  const around = (n, art) => Array.from({length:n}, (_,i) => '<g transform="rotate(' + i*360/n + ')">' + art + '</g>').join('');
  return [
    crest(`<g transform="translate(50 52) rotate(-9)">
      ${around(5, `<path fill="#dc4266" stroke="#b93056" stroke-width="1.6" d="M0 0C-13-6-26-31-6-46L0-38L6-46C26-31 13-6 0 0Z"/>
        <path fill="#fa7890" d="M0-6C-8-14-19-29-6-42L0-34Z"/>
        <path d="M0-7V-19" stroke="#fff2d9" stroke-width="2.4"/>
        <circle cy="-19" r="3.1" fill="#ffdf86"/>`)}
      <circle r="8" fill="#ffce60" stroke="#fff1cc" stroke-width="3"/>
    </g>`),
    crest(`<path fill="#12815b" stroke="#07634c" stroke-width="2.4" d="M24 77Q1 35 51 23Q78 17 89 7C87 41 79 97 24 77Z"/>
      <path fill="#48b46b" d="M24 74Q7 37 52 25Q73 20 84 13C69 40 50 45 24 74Z"/>
      <path d="M11 91Q25 66 49 50T78 23" stroke="#096448" stroke-width="6"/>
      <path d="M24 75C40 52 63 46 78 23M35 62Q33 48 38 40M51 49L55 33M39 60Q52 63 66 58M57 45L73 42" stroke="#e1ef9a" stroke-width="3.6"/>`),
    crest(`<g transform="rotate(12 50 50)">
      <path d="M50 61Q51 82 41 94" stroke="#9e3721" stroke-width="5"/>
      <path fill="#de4522" stroke="#b83318" stroke-width="1.8" d="M50 63L39 75L39 71L22 79L31 65L8 61L15 57L3 48L23 48L20 44L34 49L20 32L25 32L15 15L34 27L34 22L44 40L40 20L44 23L50 2L56 23L60 20L56 40L66 22L66 27L85 15L75 32L80 32L66 49L80 44L77 48L97 48L85 57L92 61L69 65L78 79L61 71L61 75Z"/>
      <path fill="#f98328" d="M50 60V7L55 26L58 24L54 45L81 20L62 52L91 50L66 61L74 75Z"/>
      <path d="M50 65V18M50 61L27 29M50 61L73 29M50 61L17 53M50 61L83 53" stroke="#ffd586" stroke-width="2.6"/>
    </g>`),
    crest(`<g transform="translate(50 50)">
      ${around(6, `<path d="M0-10V-43M-10-36L0-26L10-36" stroke="#236eb0" stroke-width="6.7"/>
        <path d="M-12-23L0-14L12-23" stroke="#319ace" stroke-width="5"/>
        <circle cy="-43" r="4.4" fill="#368aca"/>`)}
      <path d="M0-14L12-7V7L0 14L-12 7V-7Z" fill="#cef4f8" stroke="#1b659e" stroke-width="5"/>
      <circle r="4" fill="#2796cc"/>
    </g>`)
  ];
})();
