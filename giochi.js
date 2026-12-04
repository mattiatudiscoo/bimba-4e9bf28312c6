// Piccoli giochi senza foto o ricordi inventati. Nessun dato viene inviato.
(() => {
  'use strict';
  const board = document.querySelector('#memory-carte');
  if (!board) return;
  const status = document.querySelector('#memory-stato');
  const symbols = [ ['❤️‍🔥', 'Cuore in fiamme'], ['🌙', 'Luna'], ['🌷', 'Fiore'], ['⭐', 'Stella'], ['🦋', 'Farfalla'], ['☀️', 'Sole'] ];
  let open = [], pairs = 0, moves = 0, timer = null, locked = false;
  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }
  function cover(button) {
    button.textContent = 'B & M'; button.classList.remove('scoperta');
    button.setAttribute('aria-label', `Carta ${Number(button.dataset.position) + 1}, coperta`);
    button.setAttribute('aria-pressed', 'false');
  }
  function choose(button) {
    if (locked || button.disabled || open.includes(button)) return;
    const [symbol, label] = symbols[Number(button.dataset.pair)];
    button.textContent = symbol; button.classList.add('scoperta');
    button.setAttribute('aria-label', label); button.setAttribute('aria-pressed', 'true');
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
