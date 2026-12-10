import { readFileSync } from "node:fs"

const gridChars = readFileSync("2026/09/input.txt", "utf-8").trim().split('\n').map((line) => line.split(''))
const height = gridChars.length
const width = gridChars[0].length
const tileMap: Record<string, number> = {
    "F": 0b0110,
    "7": 0b0011,
    "L": 0b1100,
    "J": 0b1001,
    "-": 0b0101,
    "|": 0b1010,
    ".": 0b1111,
    "#": 0b0000,
}
const grid = gridChars.map((row) => row.map((cell) => tileMap[cell]))
const prospects = new Set<number>()
let part2 = false

const HAS_1 = 0x116
const HAS_2 = 0x1668

function otherEnd(x: number, y: number, side: number): number {
    const start = y * width + x
    while (true) {
        x += (side - 1) % 2
        y += (2 - side) % 2
        const tile = grid[y]?.[x] ?? 0b0000
        if (tile === 0b1111) return y * width + x
        if (y * width + x === start) return -1
        side = Math.log2(tile ^ (1 << (side ^ 2)))
    }
}
function evaluatePoint(x: number, y: number): number {
    let required = 0b0000
    let free = 0b0000
    for (let side = 0; side < 4; side++) {
        const dx = (side - 1) % 2
        const dy = (2 - side) % 2
        const tile = grid[y + dy]?.[x + dx] ?? 0b0000

        if (tile === 0b1111) free |= 1 << side
        else if ((tile & (1 << (side ^ 2))) !== 0) required |= 1 << side
    }
    if ((HAS_2 >> required) & 1) return required

    if (part2 && (HAS_1 >> required) & 1) {
        const end = otherEnd(x, y, Math.log2(required))
        for (let side = 0; side < 4; side++) {
            const dx = (side - 1) % 2
            const dy = (2 - side) % 2
            if ((y + dy) * width + x + dx === end && free !== 1 << side) free &= ~(1 << side)
        }
    }

    return required | free
}
function commitResult(x: number, y: number, result: number) {
    grid[y][x] = result
    for (let side = 0; side < 4; side++) {
        const dx = (side - 1) % 2
        const dy = (2 - side) % 2
        if (grid[y + dy]?.[x + dx] === 0b1111) prospects.add((y + dy) * width + (x + dx))
        else if (part2 && result & (1 << side)) {
            const end = otherEnd(x, y, side)
            if (end !== -1) prospects.add(end)
        }
    }
}

for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
        if (grid[y][x] !== 0b1111) continue
        const result = evaluatePoint(x, y)
        if ((HAS_2 >> result) & 1) commitResult(x, y, result)
    }
}
for (const prospect of prospects) {
    prospects.delete(prospect)
    const x = prospect % width, y = Math.floor(prospect / width)
    const result = evaluatePoint(x, y)
    if ((HAS_2 >> result) & 1) commitResult(x, y, result)
}

const scoreMap = [,,,7,,3,5,,,13,2,,11]
const getScore = () => grid
    .flatMap((row, y) => row.map((tile, x) => (scoreMap[tile] ?? 0) * (1 + y + x * 1000)))
    .reduce((a, b) => a + b, 0)

console.log("Part 1:", getScore())

part2 = true
for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
        if (grid[y][x] === 0b1111) prospects.add(y * width + x)
    }
}
for (const prospect of prospects) {
    prospects.delete(prospect)
    const x = prospect % width, y = Math.floor(prospect / width)
    const result = evaluatePoint(x, y)
    if ((HAS_2 >> result) & 1) commitResult(x, y, result)
}

console.log("Part 2:", getScore())
