import { readFileSync } from "node:fs"

const ids = readFileSync("2026/01/input.txt", "utf-8").trim().split("\n")
const uniqueIds = ids.filter((id, index) => ids.indexOf(id) === index)

const counts: Record<string, number> = {}
for (const id of ids) {
    counts[id] ??= 0
    counts[id] += 1
}

uniqueIds.sort((a, b) => counts[b] - counts[a])

const getTop3Product = () => uniqueIds.slice(0, 3).map(x => parseInt(x)).reduce((a, b) => a * b)

console.log('Part 1:', getTop3Product())
uniqueIds.reverse()
console.log('Part 2:', getTop3Product())
