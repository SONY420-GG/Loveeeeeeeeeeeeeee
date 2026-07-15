(function(){
  "use strict";

  // ------- CONFIG: แก้ตรงนี้ได้เลยค่ะ -------
  const CONFIG = {
    words: ["รัก","คิดถึง","อบอุ่น","ยิ้ม","เธอ","ตลอดไป","หัวใจ","ห่วงใย","ดีใจ","อุ่นใจ","มีเธอ","หวาน","ปลอดภัย","ผูกพัน"]
  };
  // -------------------------------------------

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ambient bokeh particles
  const bokehCount = reduceMotion ? 0 : 14;
  for(let i=0;i<bokehCount;i++){
    const b = document.createElement('div');
    b.className = 'bokeh';
    const size = 20 + Math.random()*50;
    b.style.width = size+'px';
    b.style.height = size+'px';
    b.style.left = Math.random()*100+'vw';
    b.style.top = 100+Math.random()*20+'vh';
    b.style.animationDuration = (10+Math.random()*14)+'s';
    b.style.animationDelay = (Math.random()*10)+'s';
    document.body.appendChild(b);
  }

  // build heart shape from words using parametric heart curve
  const wrap = document.getElementById('heart-wrap');
  const W = wrap.clientWidth || 480;
  const H = wrap.clientHeight || 440;
  const scale = Math.min(W, H) / 34;
  const N = 30;

  for(let i=0;i<N;i++){
    const t = (i / N) * Math.PI * 2;
    let x = 16 * Math.pow(Math.sin(t), 3);
    let y = -(13*Math.cos(t) - 5*Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t));
    x *= scale; y *= scale;
    // slight jitter so it feels organic, not a perfect outline
    x += (Math.random()-0.5)*14;
    y += (Math.random()-0.5)*14;

    const petal = document.createElement('div');
    petal.className = 'word-petal';
    petal.textContent = CONFIG.words[i % CONFIG.words.length];
    petal.style.setProperty('--dx', x.toFixed(1)+'px');
    petal.style.setProperty('--dy', y.toFixed(1)+'px');
    petal.style.animationDelay = (Math.random()*2.5).toFixed(2)+'s';
    petal.style.animationDuration = (4+Math.random()*2.5).toFixed(2)+'s';
    wrap.appendChild(petal);
  }

  const btn = document.createElement('button');
  btn.id = 'heart-center-btn';
  btn.type = 'button';
  btn.textContent = 'กดตรงนี้';
  btn.setAttribute('aria-haspopup','dialog');
  wrap.appendChild(btn);

  const overlay = document.getElementById('letter-overlay');
  const closeBtn = document.getElementById('close-letter');

  function openLetter(){
    overlay.classList.add('show');
    closeBtn.focus();
    burst();
  }
  function closeLetter(){
    overlay.classList.remove('show');
    btn.focus();
  }
  btn.addEventListener('click', openLetter);
  closeBtn.addEventListener('click', closeLetter);
  overlay.addEventListener('click', (e)=>{ if(e.target === overlay) closeLetter(); });
  document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape' && overlay.classList.contains('show')) closeLetter(); });

  // tiny heart burst effect on open
  function burst(){
    if(reduceMotion) return;
    for(let i=0;i<16;i++){
      const h = document.createElement('div');
      h.textContent = '♥';
      h.style.position = 'fixed';
      h.style.left = '50%';
      h.style.top = '50%';
      h.style.fontSize = (14+Math.random()*16)+'px';
      h.style.color = Math.random() > 0.5 ? '#ff6f9c' : '#f2c879';
      h.style.pointerEvents = 'none';
      h.style.zIndex = 40;
      h.style.transition = 'transform 1s ease-out, opacity 1s ease-out';
      document.body.appendChild(h);
      const angle = Math.random()*Math.PI*2;
      const dist = 80 + Math.random()*160;
      requestAnimationFrame(()=>{
        h.style.transform = `translate(${Math.cos(angle)*dist}px, ${Math.sin(angle)*dist - 60}px) scale(0.6)`;
        h.style.opacity = '0';
      });
      setTimeout(()=> h.remove(), 1050);
    }
  }

  // ---- gentle background music via Tone.js (soft pad loop) ----
  const musicBtn = document.getElementById('music-btn');
  const musicLabel = document.getElementById('music-label');
  let playing = false;
  let synth, loop, started = false;

  function setupMusic(){
    const reverb = new Tone.Reverb({decay: 6, wet: 0.55}).toDestination();
    synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: { attack: 1.2, decay: 0.6, sustain: 0.5, release: 3 }
    }).connect(reverb);
    synth.volume.value = -14;

    const notes = ["C4","E4","G4","B4","A3","C4","D4","F4"];
    let idx = 0;
    loop = new Tone.Loop((time)=>{
      synth.triggerAttackRelease(notes[idx % notes.length], "2n", time);
      idx++;
    }, "1.5n");
    Tone.Transport.bpm.value = 62;
  }

  musicBtn.addEventListener('click', async ()=>{
    if(!started){
      await Tone.start();
      setupMusic();
      started = true;
    }
    if(!playing){
      loop.start(0);
      Tone.Transport.start();
      playing = true;
      musicLabel.textContent = 'ปิดเพลง';
      musicBtn.setAttribute('aria-pressed','true');
    } else {
      Tone.Transport.stop();
      loop.stop();
      playing = false;
      musicLabel.textContent = 'เปิดเพลง';
      musicBtn.setAttribute('aria-pressed','false');
    }
  });

})();
