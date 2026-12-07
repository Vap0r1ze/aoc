import { readFileSync } from "node:fs"

const lines = readFileSync("2026/07/input.txt", "utf-8").trim().split('\n')

type Point = [number, number]
type Reference =
    | { from: string, offset: Point }
    | { between: [string, string] }
const points: Record<string, Point | Reference> = {}
const references: Record<string, { by: string, ref: Reference }[]> = {}
for (const line of lines) {
    let match: RegExpExecArray | null
    if (match = /^(\w+) is at (\d+),(\d+)$/.exec(line)) {
        if (points[match[1]]) console.log(points[match[1]], line)
        points[match[1]] = [parseInt(match[2]), parseInt(match[3])]
    }
    if (match = /^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$/.exec(line)) {
        if (points[match[1]]) console.log(points[match[1]], line)
        const ref = points[match[1]] = { from: match[4], offset: [parseInt(match[2]), parseInt(match[3])] }
        references[match[4]] ??= []
        references[match[4]].push({ by: match[1], ref })
    }
    if (match = /^(\w+) is between (\w+) and (\w+)$/.exec(line)) {
        if (points[match[1]]) console.log(points[match[1]], line)
        const ref = points[match[1]] = { between: [match[2], match[3]] }
        references[match[2]] ??= []
        references[match[2]].push({ by: match[1], ref })
        references[match[3]] ??= []
        references[match[3]].push({ by: match[1], ref })
    }
}

const cached: Record<string, Point> = {}
const computing = new Set<string>
function computePoint(label: string): Point {
    if (cached[label]) return cached[label]
    computing.add(label)

    if (points[label] == null) {
        for (const { by, ref } of references[label].filter(({ by }) => !computing.has(by))) {
            // TODO: multiple reference definitions per point
        }
        throw new Error(`Unknown label: ${label}`)
    }

    if (Array.isArray(points[label])) return points[label]
    if ('offset' in points[label]) {
        const [x, y] = computePoint(points[label].from)
        cached[label] = [x + points[label].offset[0], y + points[label].offset[1]]
        computing.delete(label)
        return cached[label]
    }

    const [[ax, ay], [bx, by]] = points[label].between.map((label) => computePoint(label))
    cached[label] = [(ax + bx) / 2, (ay + by) / 2]
    computing.delete(label)
    return cached[label]
}

console.log('Part 1:', computePoint('SHOVEL').join(','))
// console.log('Part 2:', computePoint('X').join(','))
