const fs = require('fs');
const grid = fs.readFileSync(process.argv[2], 'utf-8').trim().split('\n').map(row => row.split(''));

const height = grid.length;
const width = grid[0].length;

function getKernel(x, y, size) {
    const radius = (size - 1) / 2;
    return grid.slice(Math.max(0, y - radius), Math.min(height, y + radius + 1))
        .map(row => row.slice(Math.max(0, x - radius), Math.min(width, x + radius + 1)));
}

function tryRemove() {
    let removed = 0;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (grid[y][x] !== '@') continue;
            const nearbyRolls = getKernel(x, y, 3).flat().filter(char => char === '@').length - 1;
            if (nearbyRolls < 4) {
                grid[y][x] = 'x';
                removed++;
            }
        }
    }
    return removed;
}

let totalRemoved = 0;
while (true) {
    const removed = tryRemove();
    if (removed === 0) break;
    totalRemoved += removed;
}

console.log(totalRemoved);
