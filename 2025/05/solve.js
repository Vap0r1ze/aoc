const fs = require('fs');
const [rangeStrings, ingredientStrings] = fs.readFileSync(process.argv[2], 'utf-8').trim().split('\n\n').map(section => section.split('\n'));
const ranges = rangeStrings.map(line => line.split('-').map(Number));
const ingredients = ingredientStrings.map(Number);

ranges.sort((a, b) => a[0] - b[0]);

// Flatten ranges
for (let i = 0; i < ranges.length; i++) {
    if (i === ranges.length - 1) continue;
    if (ranges[i][1] + 1 < ranges[i + 1][0]) continue;

    ranges[i][1] = Math.max(ranges[i][1], ranges[i + 1][1]);
    ranges.splice(i + 1, 1);
}

const flatRanges = ranges.flat();

function bsearch(array, item) {
    let minIdx = 0;
    let maxIdx = array.length - 1;

    // in loop
    while (minIdx < maxIdx) {
        const midIdx = Math.floor((maxIdx + minIdx) / 2);
        if (array[midIdx] === item) minIdx = maxIdx = midIdx;
        else if (array[midIdx] > item) maxIdx = midIdx - 1;
        else minIdx = midIdx + 1;
    }

    return array[minIdx] <= item ? minIdx + 1 : minIdx;
}

function isFresh(ingredient) {
    const idx = bsearch(flatRanges, ingredient);
    return (idx % 2) !== 0 || flatRanges[idx - 1] === ingredient;
}

let totalFresh = 0;
for (const ingredient of ingredients) {
    if (isFresh(ingredient)) totalFresh++;
}

console.log(totalFresh);
