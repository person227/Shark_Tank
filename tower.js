const suits = [
  { symbol: '♠', name: 'black' },
  { symbol: '♥', name: 'red' },
  { symbol: '♦', name: 'red' },
  { symbol: '♣', name: 'black' }
];

const ranks = [
  { value: 1, label: 'A' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5' },
  { value: 6, label: '6' },
  { value: 7, label: '7' },
  { value: 8, label: '8' },
  { value: 9, label: '9' },
  { value: 10, label: '10' },
  { value: 11, label: 'J' },
  { value: 12, label: 'Q' },
  { value: 13, label: 'K' }
];

let deck = [];
let tower = [];
let score = 0;
let gameOver = false;

const towerElement = document.getElementById('tower');
const currentCardElement = document.getElementById('current-card');
const statusElement = document.getElementById('status');
const scoreElement = document.getElementById('score');
const progressText = document.getElementById('progress-text');
const progressFill = document.getElementById('progress-fill');
const higherButton = document.getElementById('higher');
const lowerButton = document.getElementById('lower');
const endOverlay = document.getElementById('end-overlay');
const endTitle = document.getElementById('end-title');
const endEyebrow = document.getElementById('end-eyebrow');
const endMessage = document.getElementById('end-message');

function createDeck() {
  const cards = [];

  suits.forEach((suit, suitIndex) => {
    ranks.forEach(rank => {
      cards.push({
        suit: suitIndex,
        value: rank.value,
        label: rank.label
      });
    });
  });

  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  return cards;
}

function cardMarkup(card, className) {
  return `
    <div class="${className} ${suits[card.suit].name}" aria-label="${card.label} of ${suits[card.suit].name}">
      <span class="rank">${card.label}</span>
      <span class="suit">${suits[card.suit].symbol}</span>
    </div>
  `;
}

function render() {
  towerElement.innerHTML = '';

  tower.forEach((card, index) => {
    towerElement.insertAdjacentHTML(
      'beforeend',
      cardMarkup(card, 'tower-card')
    );

    const renderedCard = towerElement.lastElementChild;
    renderedCard.style.bottom = `${index * 24}px`;
    renderedCard.style.zIndex = index + 1;
  });

  const current = tower[tower.length - 1];
  currentCardElement.innerHTML = cardMarkup(current, 'current-card');

  scoreElement.textContent = score;
  progressText.textContent = `${tower.length} / 10`;
  progressFill.style.width = `${tower.length * 10}%`;
}

function setButtonsDisabled(disabled) {
  higherButton.disabled = disabled;
  lowerButton.disabled = disabled;
}

function makeGuess(guess) {
  if (gameOver || deck.length === 0) return;

  const nextCard = deck.pop();
  const currentCard = tower[tower.length - 1];
  const isCorrect =
    nextCard.value !== currentCard.value &&
    ((guess === 'higher' && nextCard.value > currentCard.value) ||
     (guess === 'lower' && nextCard.value < currentCard.value));

  setButtonsDisabled(true);

  if (!isCorrect) {
    statusElement.textContent =
      nextCard.value === currentCard.value
        ? `Tie: ${nextCard.label} is the same value.`
        : `Incorrect — ${nextCard.label} was not ${guess}.`;
    currentCardElement.innerHTML = cardMarkup(nextCard, 'current-card card-flip');

    window.setTimeout(() => {
      endGame(false);
    }, 480);
    return;
  }

  tower.push(nextCard);
  score++;
  statusElement.textContent = `Correct — ${nextCard.label} was ${guess}!`;
  currentCardElement.innerHTML = cardMarkup(nextCard, 'current-card card-flip');
  render();

  if (tower.length === 10) {
    setButtonsDisabled(true);
    window.setTimeout(() => endGame(true), 480);
  } else {
    window.setTimeout(() => setButtonsDisabled(false), 380);
  }
}

function endGame(won) {
  gameOver = true;
  setButtonsDisabled(true);
  endOverlay.hidden = false;

  if (won) {
    endEyebrow.textContent = 'Tower Complete';
    endTitle.textContent = 'YOU WIN';
    endMessage.textContent = `You built a tower of 10 cards with a final score of ${score}.`;
  } else {
    endEyebrow.textContent = 'Final Score';
    endTitle.textContent = 'GAME OVER';
    endMessage.textContent = `Your tower reached ${tower.length} cards.`;
  }

  document.getElementById('play-again').focus();
}

function newGame() {
  deck = createDeck();
  tower = [deck.pop()];
  score = 0;
  gameOver = false;
  statusElement.textContent = 'Guess whether the next card is higher or lower.';
  endOverlay.hidden = true;
  setButtonsDisabled(false);
  render();
}

higherButton.addEventListener('click', () => makeGuess('higher'));
lowerButton.addEventListener('click', () => makeGuess('lower'));
document.getElementById('new-game').addEventListener('click', newGame);
document.getElementById('play-again').addEventListener('click', newGame);

newGame();
