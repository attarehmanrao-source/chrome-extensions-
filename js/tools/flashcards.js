/* Tool 30 — Flashcard Maker (decks and cards, study mode, local storage). */
import { storeGet, storeSet } from '../storage.js';
import { toast, esc } from '../ui.js';

const KEY = 'flashcards';

/** Pure: a new empty deck. */
export function createDeck(name) {
  return {
    id: 'd' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36),
    name: (name || '').trim() || 'Untitled deck',
    createdAt: Date.now(),
    cards: [],
  };
}

export function addDeck(decks, deck) { return [deck, ...(decks || [])]; }
export function deleteDeck(decks, id) { return (decks || []).filter(d => d.id !== id); }
export function renameDeck(decks, id, name) {
  const n = (name || '').trim();
  if (!n) return decks;
  return (decks || []).map(d => d.id === id ? { ...d, name: n } : d);
}

/** Pure: a new card (front/back text). */
export function createCard(front, back) {
  return {
    id: 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36),
    front: (front || '').trim(),
    back: (back || '').trim(),
  };
}

export function addCard(deck, card) {
  if (!deck || !card || !card.front || !card.back) return deck;
  return { ...deck, cards: [...deck.cards, card] };
}
export function deleteCard(deck, cardId) {
  if (!deck) return deck;
  return { ...deck, cards: deck.cards.filter(c => c.id !== cardId) };
}

/** Pure: Fisher–Yates shuffle; `rand` is injectable so tests are deterministic. */
export function shuffleCards(cards, rand = Math.random) {
  const arr = [...(cards || [])];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Pure: next card index, wrapping around; -1 when the deck is empty. */
export function nextCardIndex(current, total, dir = 1) {
  if (!total) return -1;
  return (((current + dir) % total) + total) % total;
}

export const flashcardMakerMeta = {
  id: 'flashcard-maker', name: 'Flashcard Maker', category: 'productivity',
  icon: 'note', desc: 'Create decks of flashcards, flip and shuffle them, and study card by card.',
};

export async function mountFlashcards(el) {
  el.innerHTML = `
    <p class="muted">Decks and cards are saved only in this browser. Pick a deck to study it, or make a new one.</p>
    <div class="row"><div><label for="fc-deck-name">New deck name</label>
      <input id="fc-deck-name" placeholder="e.g. Urdu vocabulary" maxlength="60"></div></div>
    <div class="btn-row"><button class="btn primary" id="fc-create-deck">Create Deck</button></div>
    <div id="fc-main"></div>`;
  let decks = await storeGet(KEY, []);
  let selectedId = null;
  let studyOrder = [];
  let studyIndex = 0;
  let showingBack = false;
  const mainEl = el.querySelector('#fc-main');

  async function save() { await storeSet(KEY, decks); }

  function renderDecks() {
    if (!decks.length) {
      mainEl.innerHTML = '<div class="empty">No decks yet — create your first deck above.</div>';
      return;
    }
    mainEl.innerHTML = decks.map(d => `
      <div class="list-item" data-id="${d.id}">
        <div class="grow"><b>${esc(d.name)}</b>
          <div class="note-body">${d.cards.length} card${d.cards.length === 1 ? '' : 's'}</div></div>
        <button class="btn" data-act="open">Open</button>
        <button class="btn" data-act="del">Delete</button>
      </div>`).join('');
    mainEl.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', async () => {
      const id = b.closest('.list-item').dataset.id;
      if (b.dataset.act === 'del') {
        if (!confirm('Delete this deck and all its cards?')) return;
        decks = deleteDeck(decks, id);
        await save(); renderDecks(); toast('Deck deleted');
      } else {
        selectedId = id; studyIndex = 0; showingBack = false;
        studyOrder = decks.find(d => d.id === id).cards;
        renderStudy();
      }
    }));
  }

  function renderStudy() {
    const deck = decks.find(d => d.id === selectedId);
    if (!deck) { renderDecks(); return; }
    if (!deck.cards.length) {
      mainEl.innerHTML = `
        <button class="back-link" id="fc-back">← Back to Decks</button>
        <h2>${esc(deck.name)}</h2>
        <p class="muted">This deck has no cards yet. Add one below.</p>
        <div class="row">
          <div><label for="fc-front">Front</label><input id="fc-front" placeholder="Question or word"></div>
          <div><label for="fc-back">Back</label><input id="fc-back" placeholder="Answer or meaning"></div>
        </div>
        <div class="btn-row"><button class="btn primary" id="fc-add">Add Card</button></div>`;
      bindAddCard(deck);
      mainEl.querySelector('#fc-back').addEventListener('click', () => { selectedId = null; renderDecks(); });
      return;
    }
    const card = studyOrder[studyIndex];
    const pos = `${studyIndex + 1} of ${studyOrder.length}`;
    mainEl.innerHTML = `
      <button class="back-link" id="fc-back">← Back to Decks</button>
      <h2>${esc(deck.name)}</h2>
      <p class="muted">Card ${pos} · click the card to flip it</p>
      <div class="result-box plain" id="fc-card" style="cursor:pointer;min-height:120px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:18px;padding:28px" tabindex="0" role="button" aria-label="Flashcard, click to flip">
        ${esc(showingBack ? card.back : card.front)}
      </div>
      <p class="center muted">${showingBack ? 'Back — answer' : 'Front — question'}</p>
      <div class="btn-row" style="justify-content:center">
        <button class="btn" id="fc-prev">← Previous</button>
        <button class="btn primary" id="fc-flip">Flip</button>
        <button class="btn" id="fc-next">Next →</button>
        <button class="btn" id="fc-shuffle">Shuffle</button>
      </div>
      <h3>Add a card to this deck</h3>
      <div class="row">
        <div><label for="fc-front">Front</label><input id="fc-front" placeholder="Question or word"></div>
        <div><label for="fc-back">Back</label><input id="fc-back" placeholder="Answer or meaning"></div>
      </div>
      <div class="btn-row">
        <button class="btn primary" id="fc-add">Add Card</button>
        <button class="btn" id="fc-del-card">Delete This Card</button>
      </div>`;
    bindAddCard(deck);
    const flip = () => { showingBack = !showingBack; renderStudy(); };
    mainEl.querySelector('#fc-card').addEventListener('click', flip);
    mainEl.querySelector('#fc-card').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    mainEl.querySelector('#fc-flip').addEventListener('click', flip);
    mainEl.querySelector('#fc-prev').addEventListener('click', () => { studyIndex = nextCardIndex(studyIndex, studyOrder.length, -1); showingBack = false; renderStudy(); });
    mainEl.querySelector('#fc-next').addEventListener('click', () => { studyIndex = nextCardIndex(studyIndex, studyOrder.length, 1); showingBack = false; renderStudy(); });
    mainEl.querySelector('#fc-shuffle').addEventListener('click', () => {
      studyOrder = shuffleCards(deck.cards);
      studyIndex = 0; showingBack = false; renderStudy(); toast('Cards shuffled');
    });
    mainEl.querySelector('#fc-del-card').addEventListener('click', async () => {
      const updated = deleteCard(deck, card.id);
      decks = decks.map(d => d.id === deck.id ? updated : d);
      await save();
      studyOrder = updated.cards;
      studyIndex = studyOrder.length ? Math.min(studyIndex, studyOrder.length - 1) : 0;
      showingBack = false;
      renderStudy(); toast('Card deleted');
    });
    mainEl.querySelector('#fc-back').addEventListener('click', () => { selectedId = null; renderDecks(); });
  }

  function bindAddCard(deck) {
    mainEl.querySelector('#fc-add').addEventListener('click', async () => {
      const front = mainEl.querySelector('#fc-front').value;
      const back = mainEl.querySelector('#fc-back').value;
      if (!front.trim() || !back.trim()) { toast('Write both sides of the card first.'); return; }
      const updated = addCard(deck, createCard(front, back));
      decks = decks.map(d => d.id === deck.id ? updated : d);
      await save();
      studyOrder = updated.cards;
      studyIndex = updated.cards.length - 1;
      showingBack = false;
      renderStudy(); toast('Card added');
    });
  }

  el.querySelector('#fc-create-deck').addEventListener('click', async () => {
    const name = el.querySelector('#fc-deck-name').value;
    if (!name.trim()) { toast('Give the deck a name first.'); return; }
    decks = addDeck(decks, createDeck(name));
    await save();
    el.querySelector('#fc-deck-name').value = '';
    renderDecks(); toast('Deck created');
  });
  renderDecks();
}
