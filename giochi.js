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
    '¿Qué palabra elegirías para este primer año?',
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
      ? '19 dicembre 2025. Il nostro primo capitolo. Un anno dopo, ancora noi. ❤️‍🔥'
      : 'Riproviamo insieme? Il nostro capitolo è iniziato nel dicembre 2025.';
  });
})();
