const fs = require('fs');
const input = fs.readFileSync(process.argv[2], 'utf-8').trim();
const ranges = input.split(',').map(range => range.split('-').map(n => parseInt(n)));

function isElfishlyValid(n) {
    const str = n.toString();
    if (/^(\d+)\1$/.test(str)) return false;
    return true;
}

let sum = 0;
for (const [min, max] of ranges) {
    for (let i = min; i <= max; i++) {
        if (isElfishlyValid(i) === false) sum += i;
    }
}

console.log(sum);
