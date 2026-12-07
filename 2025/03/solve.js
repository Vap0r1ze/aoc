const fs = require('fs');
const banks = fs.readFileSync(process.argv[2], 'utf-8').trim().split('\n');

function getMaxSubnumber(bank, digits) {
    let pool = bank;
    let subnumber = 0;
    for (let place = digits - 1; place >= 0; place--) {
        const digit = Math.max(...place === 0 ? pool : pool.slice(0, -place));
        pool = pool.slice(pool.indexOf(digit) + 1);
        subnumber += digit * 10 ** place;
    }
    return subnumber;
}

let sum = 0;
for (const bank of banks) {
    sum += getMaxSubnumber(bank, 12);
}

console.log(sum);
