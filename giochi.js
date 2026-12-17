// Foto scelte da Mattia e giochi locali. Nessun dato viene inviato.
(() => {
  'use strict';
  const board = document.querySelector('#memory-carte');
  if (!board) return;
  const status = document.querySelector('#memory-stato');
  const symbols = [ ['❤️‍🔥', 'Cuore in fiamme'], ['🌙', 'Luna'], ['🌷', 'Fiore'], ['⭐', 'Stella'], ['🦋', 'Farfalla'], ['☀️', 'Sole'] ];
  const photoPool = (CONFIG.fotoGiochi || []).filter(p => p.f && !CONFIG.galleria.some(g => g.f === p.f));
  let photos = [];
  let open = [], pairs = 0, moves = 0, timer = null, locked = false;
  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }
  function cover(button) {
    const sigla = document.createElement('span'); sigla.className = 'memory-sigla';
    sigla.textContent = 'S & M'; sigla.setAttribute('aria-hidden', 'true');
    button.replaceChildren(sigla); button.classList.remove('scoperta');
    button.setAttribute('aria-label', `Carta ${Number(button.dataset.position) + 1}, coperta`);
    button.setAttribute('aria-pressed', 'false');
  }
  function choose(button) {
    if (locked || button.disabled || open.includes(button)) return;
    const [symbol, label] = symbols[Number(button.dataset.pair)];
    button.textContent = symbol;
    const photo = photos[Number(button.dataset.pair)];
    if(photo){const image=new Image();image.src=photo.f;image.alt='';button.replaceChildren(image);}
    button.classList.add('scoperta');
    button.setAttribute('aria-label', photo ? photo.t : label); button.setAttribute('aria-pressed', 'true');
    open.push(button);
    if (open.length !== 2) return;
    moves++;
    if (open[0].dataset.pair === open[1].dataset.pair) {
      pairs++;
      open.forEach(card => { card.disabled = true; card.classList.add('trovata'); });
      open = [];
      status.textContent = pairs === symbols.length ? `Tutte le metà si sono ritrovate. ${moves} tentativi, un piccolo noi.` : `${pairs} coppie su ${symbols.length} · ${moves} tentativi`;
    } else {
      locked = true; status.textContent = `Non sono ancora una coppia. ${moves} tentativi.`;
      timer = setTimeout(() => { open.forEach(cover); open = []; locked = false; timer = null; }, 900);
    }
  }
  function start() {
    clearTimeout(timer); timer = null; open = []; pairs = 0; moves = 0; locked = false;
    photos = photoPool.length >= 6 ? shuffle([...photoPool]).slice(0,6) : [];
    board.replaceChildren(); status.textContent = 'Trova le 6 coppie.';
    const deck = shuffle(symbols.flatMap((_, pair) => [pair, pair]));
    deck.forEach((pair, position) => {
      const card = document.createElement('button'); card.type = 'button'; card.className = 'memory-carta';
      card.dataset.pair = String(pair); card.dataset.position = String(position); cover(card);
      card.addEventListener('click', () => choose(card)); board.appendChild(card);
    });
  }
  document.querySelector('#memory-nuovo').addEventListener('click', start); start();
  const questions = [
    '¿Qué pequeña cosa te hace sentir querido?',
    '¿Qué momento de este año te gustaría volver a vivir?',
    '¿Qué canción pondrías para bailar ahora?',
    '¿Qué te gustaría que hiciéramos más a menudo?',
    '¿Qué te hace sonreír cuando piensas en nosotros?',
    '¿Qué lugar te gustaría descubrir juntos?',
    '¿Qué has aprendido de nosotros este año?',
    '¿Cómo sería una tarde perfecta, sin gastar nada?',
    '¿Qué palabra elegirías para este año juntos?',
    '¿Qué te gustaría contarme que aún no te he preguntado?',
    '¿Qué pequeño gesto quieres regalarme hoy?',
    '¿Qué te ilusiona de nuestro próximo capítulo?'
  ];
  let queue = shuffle(questions.slice(1));
  document.querySelector('#domanda-altra').addEventListener('click', () => {
    const text = document.querySelector('#domanda-coppia');
    if (!queue.length) queue = shuffle(questions.filter(q => q !== text.textContent));
    text.textContent = queue.shift();
  });
  document.querySelector('#data-gioco').addEventListener('submit', event => {
    event.preventDefault();
    const value = id => Number(document.querySelector(id).value);
    const correct = value('#data-giorno') === 19 && value('#data-mese') === 12 && value('#data-anno') === 2025;
    document.querySelector('#data-esito').textContent = correct
      ? '19 dicembre 2025. Il nostro primo capitolo. Un altro capitolo, ancora noi. ❤️‍🔥'
      : 'Riproviamo insieme? Il nostro capitolo è iniziato nel dicembre 2025.';
  });
  // Tris locale a due: nessun punteggio o risposta lascia il telefono.
  const tris = document.querySelector('#tris-caselle');
  const trisStatus = document.querySelector('#tris-stato');
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  let cells, turn, ended;
  function newTris() {
    cells = Array(9).fill(''); turn = '♥'; ended = false; tris.replaceChildren();
    trisStatus.textContent = 'Cominciano i cuori ♥';
    cells.forEach((_, i) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'tris-casella';
      button.setAttribute('aria-label', `Riga ${Math.floor(i/3)+1}, colonna ${i%3+1}, vuota`);
      button.addEventListener('click', () => {
        if (ended || cells[i]) return;
        cells[i] = turn; button.textContent = turn; button.disabled = true;
        button.setAttribute('aria-label', `Riga ${Math.floor(i/3)+1}, colonna ${i%3+1}, ${turn === '♥' ? 'cuore' : 'stella'}`);
        const winner = wins.find(line => line.every(index => cells[index] === turn));
        if (winner) {
          ended = true; trisStatus.textContent = turn === '♥' ? 'Hanno vinto i cuori! Un sorriso alle stelle.' : 'Hanno vinto le stelle! Un sorriso ai cuori.';
          winner.forEach(index => tris.children[index].classList.add('vincente'));
        } else if (cells.every(Boolean)) {
          ended = true; trisStatus.textContent = 'Parità: abbiamo vinto cinque minuti insieme.';
        } else {
          turn = turn === '♥' ? '★' : '♥'; trisStatus.textContent = turn === '♥' ? 'Tocca ai cuori ♥' : 'Tocca alle stelle ★';
        }
        if (ended) [...tris.children].forEach(card => { card.disabled = true; });
      });
      tris.appendChild(button);
    });
  }
  document.querySelector('#tris-nuovo').addEventListener('click', newTris); newTris();

  // Il secondo giocatore vede le opzioni soltanto dopo il passaggio esplicito.
  const rounds = shuffle([
    ['Una tarde libre…', 'Mar', 'Montaña'], ['Para ver juntos…', 'Comedia', 'Aventura'],
    ['Un plan sencillo…', 'Paseo', 'Cocinar'], ['Para desconectar…', 'Música', 'Una película'],
    ['Algo dulce…', 'Helado', 'Chocolate'], ['Una escapada…', 'Ciudad nueva', 'Naturaleza'],
    ['El mejor momento…', 'Amanecer', 'Atardecer'], ['Un detalle bonito…', 'Carta', 'Playlist']
  ]);
  const choiceBoard = document.querySelector('#sintonia-opzioni');
  const pass = document.querySelector('#sintonia-passa');
  const reveal = document.querySelector('#sintonia-rivela');
  const next = document.querySelector('#sintonia-altra');
  const roundStatus = document.querySelector('#sintonia-turno');
  const result = document.querySelector('#sintonia-esito');
  let round = -1, phase = 0, choices = [];
  function options() {
    choiceBoard.replaceChildren();
    rounds[round].slice(1).forEach(label => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'opzione'; button.textContent = label;
      button.addEventListener('click', () => {
        if (phase !== 0 && phase !== 2) return;
        choices.push(label); choiceBoard.replaceChildren();
        if (phase === 0) {
          phase = 1; roundStatus.textContent = 'Primera respuesta guardada para esta ronda. Pasa el teléfono sin decirla.'; pass.hidden = false; pass.focus();
        } else {
          phase = 3; roundStatus.textContent = 'Ya habéis elegido los dos. Descubridlo juntos.'; reveal.hidden = false; reveal.focus();
        }
      });
      choiceBoard.appendChild(button);
    });
  }
  function newRound() {
    round = (round + 1) % rounds.length; phase = 0; choices = [];
    pass.hidden = true; reveal.hidden = true; result.textContent = '';
    document.querySelector('#sintonia-domanda').textContent = rounds[round][0];
    roundStatus.textContent = 'Primera persona: elige sin decir tu respuesta.';
    next.textContent = 'Cambiar pregunta'; options();
  }
  pass.addEventListener('click', () => {
    if (phase !== 1) return;
    phase = 2; pass.hidden = true; roundStatus.textContent = 'Segunda persona: ahora elige tú.'; options(); choiceBoard.firstElementChild.focus();
  });
  reveal.addEventListener('click', () => {
    if (phase !== 3) return;
    phase = 4; reveal.hidden = true; roundStatus.textContent = 'Vuestras respuestas';
    result.textContent = `Primera persona: ${choices[0]}. Segunda persona: ${choices[1]}. ` +
      (choices[0] === choices[1] ? '¡En sintonía! ¿Qué os gusta de ese plan?' : 'Dos ideas distintas. ¿Qué os gusta de cada una?');
    next.textContent = 'Otra ronda'; next.focus();
  });
  next.addEventListener('click', newRound); newRound();

  const gestures = shuffle([
    ['♡', 'Ditevi una piccola cosa che apprezzate l’uno dell’altra.'],
    ['♪', 'Scegliete una canzone e ascoltatene un pezzetto insieme.'],
    ['✉', 'Scrivetevi una frase gentile e leggetela nello stesso momento.'],
    ['☀', 'Raccontatevi una cosa bella della giornata, anche piccolissima.'],
    ['☺', 'Fate a turno la vostra faccia più buffa. Vince chi ride per primo.'],
    ['♥', 'Se vi va, abbracciatevi. Da lontano, mandatevi un abbraccio a voce.']
  ]);
  let gesture = -1;
  document.querySelector('#dado-lancia').addEventListener('click', () => {
    gesture = (gesture + 1) % gestures.length;
    document.querySelector('#dado-faccia').textContent = gestures[gesture][0];
    document.querySelector('#dado-esito').textContent = gestures[gesture][1];
    document.querySelector('#dado-lancia').textContent = 'Un’altra idea';
  });
})();

// I tre giochi personali compaiono solo con domande e risposte confermate.
// Le date EXIF e le foto, da sole, non costituiscono una risposta.
(() => {
  'use strict';
  const host = document.querySelector('#s-altri-giochi .giochi-coppia');
  if (!host) return;
  const safePhoto = q => typeof q.f === 'string' && q.f && !(CONFIG.galleria || []).some(g => g.f === q.f);
  const choicesValid = q => Array.isArray(q.opzioni) && q.opzioni.length >= 2 && q.opzioni.every(v=>typeof v==='string' && v.trim()) && new Set(q.opzioni).size===q.opzioni.length && Number.isInteger(q.corretta) && q.corretta>=0 && q.corretta<q.opzioni.length;
  const realDate = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d;
  const confirmed = items => (Array.isArray(items)?items:[]).filter(q => q && q.confermato===true);
  const groups = [
    {key:'ricordiQuiz',id:'gioco-ricordo',title:'Indovina il ricordo',items:confirmed(CONFIG.ricordiQuiz).filter(q=>safePhoto(q)&&q.domanda&&choicesValid(q))},
    {key:'veritaQuiz',id:'gioco-verita',title:'Vero o falso, noi due',items:confirmed(CONFIG.veritaQuiz).filter(q=>typeof q.domanda==='string'&&q.domanda.trim()&&typeof q.vero==='boolean').map(q=>({...q,opzioni:['Vero','Falso'],corretta:q.vero?0:1}))},
    {key:'dateQuiz',id:'gioco-fotodata',title:'Abbina la foto alla data',items:confirmed(CONFIG.dateQuiz).filter(q=>safePhoto(q)&&choicesValid(q)&&q.opzioni.every(realDate)).map(q=>({...q,domanda:'Quando abbiamo scattato questa foto?',opzioni:q.opzioni.map(d=>new Intl.DateTimeFormat('it-IT',{dateStyle:'long',timeZone:'UTC'}).format(new Date(d)))}))}
  ];
  const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
  for(const group of groups){
    if(!group.items.length)continue;
    const card=make('div','gioco-personale');card.id=group.id;
    const title=make('h3','serif',group.title),progress=make('p'),question=make('p','serif'),photo=make('img','foto-ricordo'),options=make('div','opzioni'),result=make('p');
    result.setAttribute('role','status');photo.alt='La foto del nostro ricordo';
    const again=make('button','btn pic','Ricomincia');again.type='button';again.hidden=true;
    card.append(title,progress,photo,question,options,result,again);host.append(card);
    let index=0,score=0,locked=false,timer=null;
    function render(){
      locked=false;const item=group.items[index];progress.textContent=`${index+1} di ${group.items.length}`;
      question.textContent=item.domanda;photo.hidden=!item.f;if(item.f)photo.src=item.f;
      result.textContent='';options.replaceChildren();
      item.opzioni.forEach((text,i)=>{
        const button=make('button','btn pic',text);button.type='button';
        button.onclick=()=>{
          if(locked)return;locked=true;
          const right=i===item.corretta;if(right)score++;
          result.textContent=right?'Esatto! ❤️‍🔥':`Il nostro ricordo: ${item.opzioni[item.corretta]}.`;
          [...options.children].forEach(b=>b.disabled=true);
          if(index+1===group.items.length){result.textContent+=` ${score} su ${group.items.length}.`;again.hidden=false;}
          else timer=setTimeout(()=>{index++;render();},2200);
        };options.append(button);
      });
    }
    again.onclick=()=>{clearTimeout(timer);index=0;score=0;again.hidden=true;render();};render();
  }
})();
