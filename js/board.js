
import { createCardElement } from './card.js';

const allCards=[['🍎', '🍐', '🍒', '🍉', '🍇', '🍓', '🍌', '🍍', '🥝', '🥥', '🍑', '🍈', '🍋', '🍊', '🍏', '🍅'],
                ['files/cards/fruits/Apple-Fruit.png', 'files/cards/fruits/banana.png',
                     'files/cards/fruits/Cherry.png', 'files/cards/fruits/coconut.png',
                      'files/cards/fruits/Grape-fruit.png', 'files/cards/fruits/Green-Apple.png',
                      'files/cards/fruits/kiwi.png','files/cards/fruits/lemon.png',
                       'files/cards/fruits/melon.png','files/cards/fruits/orange.png',
                        'files/cards/fruits/peach.png', 'files/cards/fruits/Pear.png',
                         'files/cards/fruits/pineapple.png','files/cards/fruits/Strawberry.png',
                         'files/cards/fruits/tomato.png', 'files/cards/fruits/Watermelon.png'],
            ]
let selectedCardType = 0

const cardTypeInput = document.getElementById('cardType')

cardTypeInput.addEventListener('change', (e) => {
    const new_idx = e.target.value;
    change_card_type(new_idx);
} );

// console.log(allCards)

const bgColorPicker = document.getElementById('bgColorPicker')

bgColorPicker.addEventListener('input', (e) => {
    const newColor = e.target.value;
    change_background(newColor);
});

const baseBGColor ='#ffffff'
const BGColor = localStorage.getItem('BGColor') ?? baseBGColor;

const gameBoard = document.getElementById('game-board');
const timerDisplay = document.getElementById('timer');
const triesDisplay = document.getElementById('tries');

const flip_sound ='files/card_flip.mp3'
const correct_sound = 'files/correct_sound.mp3'

const slider = document.getElementById('cardCount');

let firstCard = null;
let secondCard = null;
let lockBoard = false;

let totalPairs = 0;
let matchedPairs = 0;
let tries = 0;

let cardsFlippedCount = 0

let timerInterval = null;
let startTime = null;
let time_elapsed = 0;

function shuffle(array) {
    let c_idx = array.length;
    while (c_idx != 0) {
        let r_idx = Math.floor(Math.random() * c_idx);
        c_idx--;
        [array[c_idx], array[r_idx]] = [array[r_idx], array[c_idx]];
    }
    return array;
}

function change_background(newColor) {
    document.body.style.backgroundColor = newColor;
    document.documentElement.style.setProperty('--bg', newColor);
    localStorage.setItem('BGColor', newColor);
}

function change_card_type(newType) {
    selectedCardType = newType
    localStorage.setItem('CardType',newType)
}

export function createBoard(cardCount) {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
    matchedPairs = 0;
    tries = 0
    totalPairs = cardCount / 2;
    gameBoard.innerHTML = '';
    gameBoard.style.setProperty('--cols', Math.ceil(Math.sqrt(cardCount)));
    triesDisplay.textContent = 'Yrityksiä: 0';

    const selectedCards = allCards[selectedCardType].slice(0, cardCount / 2);
    const cards = [...selectedCards, ...selectedCards];
    shuffle(cards);

    cards.forEach(card => {
        const cardElement = createCardElement(card);
        const onClick = () => handleCardFlip(cardElement, onClick);
        cardElement._clickHandler = onClick;
        cardElement.addEventListener('click', onClick);
        gameBoard.appendChild(cardElement);
    });

    startTimer();
}

export function getMaxCardCount(type) {
    return allCards[type].length * 2;
}

function startTimer() {
    stopTimer();
    startTime = Date.now();
    timerDisplay.textContent = '0.0s';

    timerInterval = setInterval(() => {
        time_elapsed = (Date.now() - startTime) / 1000;
        timerDisplay.textContent = `${time_elapsed.toFixed(1)}s`;
    }, 100);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function handleCardFlip(cardElement) {
    if (lockBoard || cardElement.classList.contains('flipped') || (firstCard && secondCard)) {
        return;
    }
    
    cardElement.classList.add('flipped');
    showFace(cardElement);

    cardsFlippedCount += 1
    var audio = new Audio(flip_sound)
    audio.preservesPitch = false
    audio.playbackRate = 0.6  + Math.random()
    audio.volume = 0.1
    audio.play()

    if (!firstCard) {
        firstCard = cardElement;
        return;
    }

    secondCard = cardElement;
    lockBoard = true;


    checkForMatch();
}

function checkForMatch() {
    tries++;
    triesDisplay.textContent = `Yrityksiä: ${tries}`;
    const isMatch = firstCard.dataset.card === secondCard.dataset.card;
    isMatch ? disableCards() : unflipCards();
}

function disableCards() {
    firstCard.removeEventListener('click', firstCard._clickHandler);
    secondCard.removeEventListener('click', secondCard._clickHandler);

    matchedPairs++;
    var audio = new Audio(correct_sound)
    audio.volume = 0.02
    audio.play()
    resetBoard();

    if (matchedPairs === totalPairs) {
        handleWin();
    }
}

function unflipCards() {
    setTimeout(() => {
        firstCard.classList.remove('flipped');
        secondCard.classList.remove('flipped');
        firstCard.innerHTML = '';
        secondCard.innerHTML = '';
        firstCard.style.backgroundColor = '';
        secondCard.style.backgroundColor = '';
        resetBoard();
    }, 1500);
}

function showFace(cardElement) {
    const card = cardElement.dataset.card;
    cardElement.innerHTML = card.endsWith('.png')
        ? `<img src='${card}' alt=''>`
        : card;
}

function resetBoard() {
    [firstCard, secondCard, lockBoard] = [null, null, false];
}

function handleWin() {
    stopTimer();
    const finalTimeElapsed = (Date.now() - startTime) / 1000
    const finalTime = timerDisplay.textContent;
    const points = get_points(finalTimeElapsed)

    setTimeout(() => {
        alert(`Voitit pelin ajassa ${finalTime} ja ${tries} yrityksellä! ja sait ${points} pistettä`);
    }, 300);
}

function get_points(time) {
    const BASE = totalPairs * 100
    const extraTries = tries - totalPairs;
    const triesPen = extraTries * 10;
    const timePen = Math.round(time * 2);

    return Math.max(0, BASE - triesPen - timePen);
}


bgColorPicker.value = BGColor;
change_background(BGColor);

selectedCardType = localStorage.getItem('CardType') ?? 0;
cardTypeInput.value = selectedCardType;