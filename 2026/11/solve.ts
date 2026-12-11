import { readFileSync } from "node:fs"

const lines = readFileSync("2026/11/input.txt", "utf-8").trim().split('\n')

const instructions: [number,number][] = []
const conditions: [string, number][] = []

for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const [, value, negate, conditionOp, comparison] = line.match(/^acc = (?:acc \+ )?(-?\d+)( - acc)?(?: if acc ([<>]) (-?\d+))?$/)!
    if (conditionOp) conditions[i] = [conditionOp, parseInt(comparison)]
    instructions.push([parseInt(value), negate ? -1 : 1])
}

let acc = 2026
for (let i = 0; i < instructions.length; i++) {
    const [value, negate] = instructions[i]
    if (conditions[i]) {
        const [op, comparison] = conditions[i]
        if (op === '<' && acc >= comparison) continue
        if (op === '>' && acc <= comparison) continue
    }
    acc = acc * negate + value
}

console.log('Part 1:', acc.toString())

type Range = [number, number]

function merge(ranges: Range[]): Range[] {
    ranges.sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    const merged: Range[] = []
    for (const [start, end] of ranges) {
        const previous = merged.at(-1)
        if (previous && start <= previous[1] + 1) {
            previous[1] = end > previous[1] ? end : previous[1]
        } else {
            merged.push([start, end])
        }
    }
    return merged
}

function intersect([start, end]: Range, [lower, upper]: Range): Range | null {
    if (start < lower) start = lower
    if (end > upper) end = upper
    return start <= end ? [start, end] : null
}

function evaluate(range: Range, value: number, negate: number): Range {
    const [start, end] = range
    const startResult = (start - value) * negate
    const endResult = (end - value) * negate
    return startResult <= endResult ? [startResult, endResult] : [endResult, startResult]
}

let ranges: Range[] = [[2026, 2026]]
for (let i = instructions.length - 1; i >= 0; i--) {
    const [value, negate] = instructions[i]
    const condition = conditions[i]
    const newRanges: Range[] = []

    for (const range of ranges) {
        if (!condition) {
            newRanges.push(evaluate(range, value, negate))
            continue
        }

        const [op, comparison] = condition
        const trueBound: Range = [-Infinity, Infinity]
        const falseBound: Range = [-Infinity, Infinity]

        if (op === '<') {
            if (negate === 1) trueBound[1] = value + comparison - 1
            else trueBound[0] = value - comparison + 1
            falseBound[0] = comparison
        } else {
            if (negate === 1) trueBound[0] = value + comparison + 1
            else trueBound[1] = value - comparison - 1
            falseBound[1] = comparison
        }

        const trueRange = intersect(range, trueBound)
        if (trueRange) newRanges.push(evaluate(trueRange, value, negate))

        const falseRange = intersect(range, falseBound)
        if (falseRange) newRanges.push(falseRange)
    }

    ranges = merge(newRanges)
}

const part2 = ranges.reduce((count, [start, end]) => count + end - start + 1, 0)
console.log('Part 2:', part2.toString())
