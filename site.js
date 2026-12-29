// סקריפט עמוד הבית (הועבר מהעמוד כדי לאפשר מדיניות אבטחה CSP קשיחה)
{
  const PHONE = '972584272327';
  const greet = 'שלום, אשמח לקבל פרטים על הפעילות בחווה. הגעתי דרך האתר.';
  document.querySelectorAll('.wa-link').forEach(a => {
    a.href = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(greet);
    a.target = '_blank'; a.rel = 'noopener';
  });

  const pics = [
    ['adult-field.jpg','רכיבה בשדות',1],['sunset2.jpg','שביל בשקיעה',1],['adult-tan.jpg','בחווה',0],['trail2.jpg','בין העצים',1],
    ['coffee.jpg','עצירה לקפה',1],['sunset3.jpg','שקט של ערב',1],['arena3.jpg','במגרש הרכיבה',0],
    ['hero.jpg','שביל בין השדות',0],['treats.jpg','קפה ופינוקים בשטח',1],['forest.jpg','שבילי אקליפטוס',0]
  ];
  const hv = document.getElementById('heroVid');
  const pickHero = () => {
    const tall = innerHeight > innerWidth;
    const src = tall ? 'vid/hero-tall.mp4' : 'vid/hero-wide.mp4';
    if (hv.dataset.src === src) return;
    hv.dataset.src = src; hv.poster = tall ? 'img/p-hero-tall.jpg' : 'img/p-hero.jpg';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { hv.src = src; hv.play().catch(() => {}); }
  };
  pickHero(); addEventListener('resize', pickHero);
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; if (v.muted) v.play().catch(() => {}); }
    else v.pause();
  }), {threshold: .5});
  document.querySelectorAll('.vc video').forEach(v => vio.observe(v));
  const gal = document.getElementById('gal');
  gal.innerHTML = pics.map(([s,c,t]) => `<figure class="${t?'t':''}"><img src="img/${s}" alt="${c}" loading="lazy"><figcaption>${c}</figcaption></figure>`).join('');
  const step = d => gal.scrollBy({left: d * Math.min(gal.clientWidth * .8, 440), behavior: 'smooth'});
  document.getElementById('gNext').onclick = () => step(-1);
  document.getElementById('gPrev').onclick = () => step(1);
  gal.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });

  document.querySelectorAll('.form-link,.nav-btn,footer a[href^="https"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
}
