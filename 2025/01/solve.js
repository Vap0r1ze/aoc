const fs = require('fs');
const rotations = fs.readFileSync(process.argv[2], 'utf-8').trim().split('\n');

let zeroCrossings = 0;

let cursor = 50;
for (const rotation of rotations) {
    const direction = rotation[0];
    const distance = parseInt(rotation.slice(1));
    const clickStep = direction === 'L' ? -1 : 1;

    for (let i = 0; i < distance; i++) {
        cursor += clickStep;
        cursor = (cursor + 100) % 100;

        if (cursor === 0) zeroCrossings++;
    }

    // if (cursor === 0) zeroCrossings++;
}

console.log(zeroCrossings);
