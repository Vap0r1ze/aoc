import { readFileSync } from "node:fs"

const instructions = readFileSync("2026/02/input.txt", "utf-8").trim()
const values = instructions.split('').map(c => 'roygbv'.indexOf(c))
const totalDistance = values.reduce((a, b) => {
    const delta = b - (a % 6)
    const distance = delta > 0 ? delta : (6 + delta)
    return a + distance
}, 0)
console.log('Part 1:', totalDistance)

let decrementor = 6
const existingValues = new Set(values)
for (let i = 1; i < 6; i++) {
    if (existingValues.has(i)) {
        decrementor -= i
        break
    }
}
console.log('Part 2:', values.length * 6 - decrementor)
