// Fuochi d'artificio con suono quando si vince, banner e sorpresa del 20 dicembre.
(() => {
  const fermo = matchMedia('(prefers-reduced-motion: reduce)');
  let audio = null;

  // Suono generato al momento: tre scoppi e una scala allegra, niente file audio.
  function suono() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const t0 = audio.currentTime + 0.02;
      const scoppio = t => {
        const durata = 0.35, buf = audio.createBuffer(1, audio.sampleRate * durata, audio.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
        const src = audio.createBufferSource(), filtro = audio.createBiquadFilter(), g = audio.createGain();
        filtro.type = 'bandpass'; filtro.frequency.value = 900 + Math.random() * 900;
        g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + durata);
        src.buffer = buf; src.connect(filtro).connect(g).connect(audio.destination); src.start(t);
      };
      [0, 0.28, 0.5].forEach(d => scoppio(t0 + d));
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const o = audio.createOscillator(), g = audio.createGain(), t = t0 + 0.15 + i * 0.11;
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
        o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.55);
      });
    } catch {}
  }

  function fuochi() {
    if (fermo.matches) return;
    const tela = document.createElement('canvas'); tela.className = 'fuochi'; tela.setAttribute('aria-hidden', 'true');
    document.body.appendChild(tela);
    const ctx = tela.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
    const w = tela.width = innerWidth * dpr, h = tela.height = innerHeight * dpr;
    const colori = ['#f3b6c8', '#e0789b', '#f7d488', '#ffffff', '#c86a8e', '#ffd1dc'];
    const scintille = [];
    const esplodi = (x, y) => {
      const c = colori[Math.floor(Math.random() * colori.length)];
      for (let i = 0; i < 46; i++) {
        const a = (Math.PI * 2 * i) / 46, v = (2 + Math.random() * 2.6) * dpr;
        scintille.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vita: 1, c: Math.random() < 0.2 ? '#fff' : c });
      }
    };
    [[0.3, 0.32, 0], [0.7, 0.26, 280], [0.5, 0.42, 520]].forEach(([fx, fy, ritardo]) => setTimeout(() => esplodi(w * fx, h * fy), ritardo));
    const inizio = performance.now();
    (function passo(ora) {
      ctx.clearRect(0, 0, w, h);
      for (const s of scintille) {
        s.x += s.vx; s.y += s.vy; s.vy += 0.05 * dpr; s.vx *= 0.985; s.vy *= 0.985; s.vita -= 0.012;
        if (s.vita <= 0) continue;
        ctx.globalAlpha = s.vita; ctx.fillStyle = s.c;
        ctx.beginPath(); ctx.arc(s.x, s.y, 2.2 * dpr, 0, Math.PI * 2); ctx.fill();
      }
      if (ora - inizio < 2600) requestAnimationFrame(passo); else tela.remove();
    })(inizio);
  }

  window.festeggia = () => { fuochi(); suono(); };

  // Banner: la foto orizzontale, grande.
  const banner = document.querySelector('#foto-banner');
  if (banner) {
    if (CONFIG.banner) { banner.onerror = () => { document.querySelector('#s-banner').hidden = true; }; banner.src = CONFIG.banner; }
    else document.querySelector('#s-banner').hidden = true;
  }

  // La sorpresa dell'anello compare solo dal 20 dicembre 2026 (ora italiana).
  // Il testo è codificato, così non si legge aprendo il codice della pagina prima del tempo.
  const quando = Date.parse('2026-12-20T00:00:00+01:00');
  // Anteprima temporanea per Mattia: l'indirizzo con ?anteprima-anello-7f3k mostra la sezione prima del 20/12. Da togliere dopo l'ok.
  const anteprima = location.search.includes('anteprima-anello-7f3k');
  const ora = anteprima ? quando : window.ORA_PROVA ? Date.parse(window.ORA_PROVA) : Date.now();
  const spazio = document.querySelector('#sorpresa-spazio');
  if (spazio && ora >= quando) {
    const leggi = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));
    const sezione = document.createElement('section'); sezione.id = 's-anello'; sezione.lang = 'it';
    sezione.innerHTML = '<div class="carta sorpresa-box"><div class="cuore" aria-hidden="true">💍</div><h2 class="serif"></h2><p></p></div>';
    sezione.querySelector('h2').textContent = leggi('TGUgc29ycHJlc2Ugbm9uIGVyYW5vIGZpbml0ZSBxdWkg8J+Yjw==');
    sezione.querySelector('p').textContent = leggi('QydlcmEgYW5jaGUgcXVlc3RvOiBpbCB0dW8gYW5lbGxvLiBUaSBhbW8sIGJpbWJhIOKdpO+4j+KAjfCflKU=');
    const foto = new Image(); foto.src = (CONFIG.banner || 'foto/x').replace(/[^/]*$/, 'anello-20dic.jpg'); foto.alt = 'Il tuo anello'; foto.className = 'foto-anello';
    foto.onerror = () => foto.remove();
    sezione.querySelector('p').after(foto);
    spazio.appendChild(sezione);
  }
})();
