import { readFileSync } from "node:fs"

const barcodes = readFileSync("2026/04/input.txt", "utf-8").trim().split('\n')

const primeMap: Record<string, bigint> = { "r": 3n, "o": 5n, "y": 7n, "g": 11n, "b": 13n, "v": 17n }
const primes = Object.values(primeMap)

function countUniquePrimeFactors(value: bigint): number {
    let factors = 0
    for (let i = 0; i < primes.length; i++) {
        if (value % primes[i] === 0n) factors++
    }
    return factors
}

function findSolution(barcode: string): string {
    const code = barcode.split('').map(char => primeMap[char] ?? 1n)
    for (let size = 1; size < barcode.length; size++) {
        const solution = Array.from({ length: size }, () => 1n)
        for (let i = 0; i < code.length; i++) solution[i % size] *= code[i]
        if (solution.every(value => countUniquePrimeFactors(value) <= 1)) {
            return solution.map(value => Object.keys(primeMap).find(key => value % primeMap[key] === 0n) ?? "?").join('')
        }
    }
    return barcode
}

const solutions = barcodes.map(findSolution)
console.log('Part 1:', solutions.map(solution => solution.length).reduce((a, b) => a + b))

console.time('Part 2')
console.log('Part 2:', findSolution(barcodes.join('')).length)
console.timeEnd('Part 2')
