import { readFileSync } from "node:fs"

const grid = readFileSync("2026/03/input.txt", "utf-8").trim().split('\n').map(l => l.split(''))
const points = new Set(grid.flatMap((row, i) => row.map((c, j) => c === '#' ? `${i},${j}` : null)).filter(p => p !== null))
const p = (p: string) => p.split(',').map(Number)

let orthoSquares = 0
for (const spoint of points) {
    const [px, py] = p(spoint)
    for (let cx = px + 1, cy = py + 1; cx < grid.length && cy < grid.length; cx++, cy++) {
        if (!points.has(`${cx},${cy}`)) continue
        if (!points.has(`${px},${cy}`)) continue
        if (!points.has(`${cx},${py}`)) continue
        orthoSquares++
    }
}
console.log('Part 1:', orthoSquares)

let allSquares = 0
for (const spoint of points) {
    const [px, py] = p(spoint)
    for (let cx = px + 1; cx < grid.length; cx++) {
        for (let cy = py; cy <= Math.min(grid.length - 1, px + py); cy++) {
            if (cy >= grid.length - cx + px) break
            if (!points.has(`${cx},${cy}`)) continue
            if (!points.has(`${px - cy + py},${py + cx - px}`)) continue
            if (!points.has(`${cx - cy + py},${cy + cx - px}`)) continue
            allSquares++
        }
    }
}
console.log('Part 2:', allSquares)
