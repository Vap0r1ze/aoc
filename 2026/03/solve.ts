import { readFileSync } from "node:fs"

const grid = readFileSync("2026/03/input.txt", "utf-8").trim().split('\n').map(l => l.split(''))
const points = new Set(grid.flatMap((row, i) => row.map((c, j) => c === '#' ? `${i},${j}` : null)).filter(p => p !== null))
const p = (p: string) => p.split(',').map(Number)

let squares = 0
for (const spoint of points) {
    const [px, py] = p(spoint)
    for (let cx = px + 1, cy = py + 1; cx < grid.length && cy < grid.length; cx++, cy++) {
        if (!points.has(`${cx},${cy}`)) continue
        if (!points.has(`${px},${cy}`)) continue
        if (!points.has(`${cx},${py}`)) continue
        squares++
    }
}
console.log(squares)
