import { createBoard, getMaxCardCount } from './board.js';

document.addEventListener('DOMContentLoaded', () => {
    const slider = document.getElementById('cardCount');
    const valueLabel = document.getElementById('cardCountValue');
    const startBtn = document.getElementById('startBtn');
    const cardType = document.getElementById('cardType');

    function updateSliderMax() {
        const max = getMaxCardCount(cardType.value);
        slider.max = max;
        if (parseInt(slider.value, 10) > max) slider.value = max;
        valueLabel.textContent = slider.value;
    }

    slider.addEventListener('input', () => {
        valueLabel.textContent = slider.value;
    });
    cardType.addEventListener('change', updateSliderMax);

    startBtn.addEventListener('click', () => {
        createBoard(Number(slider.value));
    });

    updateSliderMax();
});