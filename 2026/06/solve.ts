import { readFileSync, writeFileSync } from "node:fs"

const lines = readFileSync("2026/06/input.txt", "utf-8").trim().split('\n')
type Point = [number, number]
type Matrix = [Point, Point]

const neighborsMap: Record<string, string[]> = {}
for (const line of lines) {
    const [light, neighborList] = line.split('-')
    const neighbors = neighborList.split(',')
    neighborsMap[light] ??= []
    neighborsMap[light].push(...neighbors)
    for (const neighborLight of neighbors) {
        neighborsMap[neighborLight] ??= []
        neighborsMap[neighborLight].push(light)
    }
}
const gridSize = Math.sqrt(Object.keys(neighborsMap).length)

const nonperimeter = Object.keys(neighborsMap).filter((light) => neighborsMap[light].length === 4)
const unseen = new Set(nonperimeter)

while (unseen.size > 1) {
    const toAdd: string[] = []
    for (const light of unseen) {
        if (neighborsMap[light].some((otherLight) => unseen.has(otherLight) === false)) {
            toAdd.push(light)
        }
    }
    toAdd.forEach((light) => unseen.delete(light))
}

console.log('Part 1:', Array.from(unseen)[0])

const coords: Record<string, Point> = {}
function markSquare(corner: string, pos: Point): string | null {
    const toCommit: typeof coords = {}
    toCommit[corner] = pos
    let stepSize = [-1, 0]
    let current: string | null = neighborsMap[corner].filter((light) => coords[light] == null)[0] ?? null
    let last = corner
    while (current !== null) {
        if (neighborsMap[last].filter((light) => coords[light] == null).length === 2) {
            stepSize = [stepSize[1], -stepSize[0]] // 90deg
        }
        toCommit[current] = [toCommit[last][0] + stepSize[0], toCommit[last][1] + stepSize[1]]

        last = current
        const next: string[] = neighborsMap[current].filter((light) => (
            toCommit[light] == null &&
            coords[light] == null &&
            neighborsMap[light].filter((otherLight) => coords[otherLight] == null).length <= 3
        ))
        current = next[0] ?? null
    }

    const adjacents = neighborsMap[corner].filter((light) => coords[light] == null)
    Object.assign(coords, toCommit)
    if (adjacents.length === 0) return null
    if (adjacents.length !== 2) throw Error(`corner has ${adjacents.length} adjacents?`)

    const newCorner = neighborsMap[adjacents[0]].find((light) => light !== corner && neighborsMap[adjacents[1]].includes(light))
    if (newCorner == null) throw new Error('couldnt find new corner')

    return newCorner
}

const corners = Object.keys(neighborsMap).filter((light) => neighborsMap[light].length === 2)
let currentCorner: string | null = corners[0]
let i = 0
do {
    currentCorner = markSquare(currentCorner, [i, i])
    i++
} while (currentCorner !== null)

writeFileSync('output.txt', Array.from({ length: gridSize }, (_, x) => Array.from({ length: gridSize }, (_, y) => (Object.keys(coords).find((light) => coords[light][0] === x && coords[light][1] === y) ?? ' ').padEnd(5, ' '))).map((line) => line.join('')).join('\n'))

const fixedPoints = [
    { light: '1', pos: [47, 30] },
    { light: '2', pos: [29, 59] },
    { light: '3', pos: [56, 35] },
    // { light: '1', pos: [11, 20] },
    // { light: '2', pos: [10, 22] },
    // { light: '3', pos: [12, 20] },
]

console.log(coords['1'], coords['2'], coords['3'])

const apply = ([x, y]: Point, [[a, b], [c, d]]: Matrix): Point => [a*x + b*y, c*x + d*y]
const translate = ([x, y]: Point, [a, b]: Point): Point => [x + a, y + b]

function findMapping(): ((pos: Point) => Point) | null {
    for (let i = 0; i < 8; i++) {
        const t = Math.sign(i & 0b100)
        const s1 = (-1) ** Math.sign(i & 0b010)
        const s2 = (-1) ** Math.sign(i & 0b001)
        const currentMatrix: Matrix = [[s1 * +!t, s1 * t], [s2 * t, s2 * +!t]]

        const oriented = fixedPoints.map(({ light }) => apply(coords[light], currentMatrix))
        const offset: Point = [
            -oriented[0][0] + fixedPoints[0].pos[0],
            -oriented[0][1] + fixedPoints[0].pos[1],
        ]
        const translated = oriented.map((_, i) => translate(oriented[i], offset))

        if (translated.every((pos, i) => pos.join(',') === fixedPoints[i].pos.join(','))) {
            return (pos) => translate(apply(pos, currentMatrix), offset)
        }
    }
    return null
}

const mapping = findMapping()
if (mapping === null) throw new Error('couldnt find mapping')
for (const [light, pos] of Object.entries(coords)) {
    coords[light] = mapping(pos)
}

console.log('Part 2:', coords['2026'])

// // console.log(coords['7'])
// // console.log(Array.from({ length: gridSize }, (_, x) => Array.from({ length: gridSize }, (_, y) => Object.keys(coords).find((light) => coords[light][0] === x && coords[light][1] === y) ?? ' ')).map((line) => line.join('')).join('\n'))
