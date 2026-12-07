import { readFileSync } from "node:fs"

const buttons = readFileSync("2026/05/input.txt", "utf-8").trim().split(' ').map(btn => btn.slice(1, -1))

const btnFns = buttons.map((btn) => {
    if (btn.startsWith('*')) return (display: string) => (+display * +btn.slice(1)).toString()
    if (btn.startsWith('/')) return (display: string) => Math.floor(+display / +btn.slice(1)).toString()
    if (btn === 'oct') return (display: string) => (+display).toString(8)
    if (btn === 'bksp') return (display: string) => Math.floor(+display / 10).toString()
    if (/^\d->\d$/.test(btn)) return (display: string) => display.replaceAll(btn[0], btn[3])
    return (display: string) => ((+display * 10) + +btn).toString()
})

const possible = new Set<string>(['0'])

for (let i = 0; i < btnFns.length; i++) {
    const v1 = btnFns[i]('0')
    possible.add(v1)
    for (let j = 0; j < btnFns.length; j++) {
        const v2 = btnFns[j](v1)
        possible.add(v2)
        for (let k = 0; k < btnFns.length; k++) {
            const v3 = btnFns[k](v2)
            possible.add(v3)
        }
    }
}

console.log('Part 1:', Array.from(possible).map(Number).reduce((a, b) => a + b))

function search(display: string) {
    for (const fn of btnFns) {
        const result = fn(display)
        if (result.length > 4) continue
        if (possible.has(result)) continue
        possible.add(result)
        search(result)
    }
}

possible.clear()
search('0')
console.log('Part 2:', Array.from(possible).map(Number).reduce((a, b) => a + b))
