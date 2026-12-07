import assert from "node:assert"
import { readFileSync } from "node:fs"

const lines = readFileSync("2026/07/input.txt", "utf-8").trim().split('\n')

let matrix: number[][]
const labelCols: Record<string, number> = {}
let labelCount = 0
for (let filling: boolean | null = false; filling !== null; filling = filling ? null : true) {
    if (filling) {
        matrix = Array.from({ length: lines.length }, () => Array.from({ length: labelCount + 2 }, () => 0))
    }
    for (let i = 0; i < lines.length; i++) {
        let match: RegExpExecArray | null
        if (match = /^(\w+) is at (\d+),(\d+)$/.exec(lines[i])) {
            const [, label, x, y] = match
            if (!filling && !labelCols[label]) labelCols[label] = labelCount++
            if (filling) {
                matrix![i][labelCols[label]] = 1
                matrix![i][labelCount] = parseInt(x)
                matrix![i][labelCount + 1] = parseInt(y)
            }
        }
        if (match = /^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$/.exec(lines[i])) {
            const [, label, x, y, from] = match
            if (!filling && !labelCols[label]) labelCols[label] = labelCount++
            if (!filling && !labelCols[from]) labelCols[from] = labelCount++
            if (filling) {
                matrix![i][labelCols[label]] = 1
                matrix![i][labelCols[from]] = -1
                matrix![i][labelCount] = parseInt(x)
                matrix![i][labelCount + 1] = parseInt(y)
            }
        }
        if (match = /^(\w+) is between (\w+) and (\w+)$/.exec(lines[i])) {
            const [, label, a, b] = match
            if (!filling && !labelCols[label]) labelCols[label] = labelCount++
            if (!filling && !labelCols[a]) labelCols[a] = labelCount++
            if (!filling && !labelCols[b]) labelCols[b] = labelCount++
            if (filling) {
                matrix![i][labelCols[label]] = 2
                matrix![i][labelCols[a]] = -1
                matrix![i][labelCols[b]] = -1
            }
        }
    }
}
assert(matrix!, 'matrix exists')

{ // Gauss-Jordan elimination
    const height = matrix.length
    const width = matrix[0].length
    let lead = 0
    for (let rowIdx = 0; rowIdx < height; rowIdx++) {
        if (width <= lead) break

        let i = rowIdx
        while (matrix[i][lead] === 0) {
            i++
            if (i === height) {
                i = rowIdx
                lead++
                if (width === lead) break
            }
        }

        ;[matrix[i], matrix[rowIdx]] = [matrix[rowIdx], matrix[i]]

        const pivot = matrix[rowIdx][lead]
        for (let j = 0; j < width; j++) matrix[rowIdx][j] /= pivot

        for (let i = 0; i < height; i++) {
            if (i !== rowIdx) {
                const factor = matrix[i][lead]
                for (let j = 0; j < width; j++) matrix[i][j] -= factor * matrix[rowIdx][j]
            }
        }

        lead++
    }
}

for (const row of matrix) {
    if (row[labelCols['SHOVEL']] === 1) {
        console.log('Part 1:', row.slice(-2).join(','))
    }
    if (row[labelCols['X']] === 1) {
        console.log('Part 2:', row.slice(-2).join(','))
    }
}
