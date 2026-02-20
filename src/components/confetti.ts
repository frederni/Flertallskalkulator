import confetti from 'canvas-confetti';

const partyColors = [
    '#005FAB', '#E2001A', '#3A9D23', '#D61958',
    '#00A15C', '#B00000', '#002B7F', '#FFB000', '#7C4DFF',
];

/** Fire confetti celebration */
export function celebrateWithConfetti(): void {
    confetti({
        particleCount: 140,
        spread: 90,
        origin: { y: 0.85 },
        colors: partyColors,
    });

    setTimeout(() => {
        confetti({
            particleCount: 90,
            angle: 60,
            spread: 55,
            origin: { x: 0, y: 0.6 },
            colors: partyColors,
        });
    }, 250);

    setTimeout(() => {
        confetti({
            particleCount: 90,
            angle: 120,
            spread: 55,
            origin: { x: 1, y: 0.6 },
            colors: partyColors,
        });
    }, 400);
}
