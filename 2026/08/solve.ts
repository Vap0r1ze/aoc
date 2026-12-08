import { readFileSync } from "node:fs"

const lines = readFileSync("2026/08/input.txt", "utf-8").trim().split('\n')
let [seed, offset, size] = lines.map((line, i) => i === 0 ? line.split(': ')[1] : +line.split(': ')[1]) as [string, number, number]
offset -= 1

function getChar(index: number): string {
    while (index >= seed.length) {
        const sequenceIndex = index - seed.length + 1
        const stepIndex = Math.ceil((Math.sqrt(8 * sequenceIndex + 1) - 1) / 2)
        const stepCharIndex = sequenceIndex - ((stepIndex - 1) * stepIndex) / 2
        index = 2 * stepIndex - stepCharIndex - 1
    }

    return seed[index]
}
const getString = (offset: number, length: number) => Array.from({ length }, (_, i) => getChar(offset + i)).join('')

console.log('Part 1:', getString(offset, size))
console.log('Part 2:', getString(100000000000000 + offset, size))