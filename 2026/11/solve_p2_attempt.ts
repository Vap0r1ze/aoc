import { readFileSync } from "node:fs"

const lines = readFileSync("2026/11/input.txt", "utf-8").trim().split('\n')

const instructions: [bigint, bigint][] = []
const conditions: [string, bigint][] = []

for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const [, value, negate, conditionOp, comparison] = line.match(/^acc = (?:acc \+ )?(-?\d+)( - acc)?(?: if acc ([<>]) (-?\d+))?$/)!
    if (conditionOp) conditions[i] = [conditionOp, BigInt(comparison)]
    instructions.push([BigInt(value), BigInt(negate ? -1 : 1)])
}

let acc = 2026n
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

let cursors = [2026n]
for (let i = instructions.length - 1; i >= 0; i--) {
    process.stdout.clearLine(0)
    process.stdout.cursorTo(0)
    process.stdout.write('Processing instruction ' + i + ' with ' + cursors.length + ' cursors')
    const [value, negate] = instructions[i]
    cursors = cursors.flatMap(cursor => {
        const result = (cursor - value) * negate
        if (!conditions[i]) return [result]

        const [op, comparison] = conditions[i]
        const possible: bigint[] = []
        if (op === '<') {
            if (result < comparison) possible.push(result)
            if (cursor >= comparison) possible.push(cursor)
        }
        if (op === '>') {
            if (result > comparison) possible.push(result)
            if (cursor <= comparison) possible.push(cursor)
        }
        return possible
    })
}
process.stdout.clearLine(0)
process.stdout.cursorTo(0)

console.log('Part 2:', cursors.length)
