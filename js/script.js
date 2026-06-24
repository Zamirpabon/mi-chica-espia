  const slides = Array.from(document.querySelectorAll('.slide'));
  const dotsBox = document.getElementById('dots');
  const counter = document.getElementById('counter');
  const hint = document.getElementById('hint');
  const stage = document.getElementById('stage');
  const progress = document.getElementById('progress');
  let i = 0;

  // puntos de navegación
  slides.forEach((s, idx) => {
    const d = document.createElement('i');
    d.addEventListener('click', () => go(idx));
    dotsBox.appendChild(d);
  });
  const dots = Array.from(dotsBox.children);

  // precargar todas las fotos para que las transiciones nunca parpadeen
  slides.forEach(s => s.querySelectorAll('img').forEach(img => {
    const pre = new Image();
    pre.src = img.getAttribute('src');
  }));

  // ----- el secreto censurado (folio 06) -----
  const secret = document.getElementById('secret');
  const redactBtn = document.getElementById('redactBtn');
  let revealTimer = null;
  function openSecret(){
    if(!secret) return;
    secret.classList.add('open');
    const stamp = secret.closest('.slide').querySelector('.confirm');
    if(stamp){ stamp.style.opacity = '.84'; stamp.style.animation = 'stampIn .5s cubic-bezier(.2,.8,.3,1.25) both'; }
  }
  function resetSecret(){
    if(!secret) return;
    secret.classList.remove('open');
    const stamp = secret.closest('.slide').querySelector('.confirm');
    if(stamp){ stamp.style.opacity = '0'; stamp.style.animation = 'none'; }
  }
  if(redactBtn){
    redactBtn.addEventListener('click', (e) => { e.stopPropagation(); clearTimeout(revealTimer); openSecret(); });
  }

  // ----- navegación -----
  function go(n){
    const prev = i;
    i = Math.max(0, Math.min(slides.length - 1, n));
    const dir = i < prev ? 'prev' : 'next';
    stage.classList.remove('stage-next', 'stage-prev');
    void stage.offsetWidth;                 // reinicia la animación de entrada
    stage.classList.add('stage-' + dir);

    slides.forEach((s, idx) => s.classList.toggle('active', idx === i));
    dots.forEach((d, idx) => d.classList.toggle('on', idx === i));
    counter.textContent = 'Folio ' + (i + 1) + ' / ' + slides.length;
    if(progress) progress.style.width = ((i + 1) / slides.length * 100) + '%';

    const active = slides[i];
    if(active.dataset.reveal){
      resetSecret();
      clearTimeout(revealTimer);
      revealTimer = setTimeout(openSecret, 1300);
    } else {
      resetSecret();
    }
    active.scrollTop = 0;
  }
  const next = () => go(i + 1);
  const prev = () => go(i - 1);

  document.getElementById('next').addEventListener('click', next);
  document.getElementById('prev').addEventListener('click', prev);

  document.addEventListener('keydown', (e) => {
    if(e.target && e.target.closest && e.target.closest('audio')) return;
    if(['ArrowRight','PageDown',' '].includes(e.key)){ e.preventDefault(); next(); }
    else if(['ArrowLeft','PageUp'].includes(e.key)){ e.preventDefault(); prev(); }
    else if(e.key === 'Home'){ go(0); }
    else if(e.key === 'End'){ go(slides.length - 1); }
  });

  // zonas táctiles (ignora botones, enlaces y el secreto)
  stage.addEventListener('click', (e) => {
    if(e.target.closest('button, a, audio, .track, .secret')) return;
    const x = e.clientX, w = window.innerWidth;
    if(x > w * 0.62) next();
    else if(x < w * 0.38) prev();
  });

  // deslizar
  let sx = 0, sy = 0;
  stage.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, {passive:true});
  stage.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    if(Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)){ dx < 0 ? next() : prev(); }
  }, {passive:true});

  // ocultar la pista tras la primera interacción / tiempo
  let hintGone = false;
  function killHint(){ if(hintGone) return; hintGone = true; hint.style.opacity = '0'; setTimeout(() => hint.remove(), 700); }
  ['click','keydown','touchstart'].forEach(ev => document.addEventListener(ev, killHint, {once:true}));
  setTimeout(killHint, 4500);

  // pista dedicada del folio final: el disco gira mientras suena
  const song = document.getElementById('song');
  if(song){
    const track = song.closest('.track');
    song.addEventListener('play', () => track && track.classList.add('playing'));
    song.addEventListener('pause', () => track && track.classList.remove('playing'));
    song.addEventListener('ended', () => track && track.classList.remove('playing'));
  }

  go(0);
