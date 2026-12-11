import { readFileSync } from "node:fs"

const maps = readFileSync("2026/10/input.txt", "utf-8").trim().split('\n\n').map(group => group.split('\n'))

const groups: number[][][][] = []
for (const map of maps) {
    const robotCount = map.join('').replace(/[^@]/g, '').length
    const roomSize = (map[0].length - 1) / robotCount + 1
    const roomInnerSize = roomSize - 2

    const allCells: number[][][] = Array.from({ length: robotCount }, () => [])
    for (let robot = 0; robot < robotCount; robot++) {
        const grid = map.map(line => line.slice(robot * (roomInnerSize + 1), (robot + 1) * (roomInnerSize + 1) + 1))
        const cellIds = Array<number>(grid.length ** 2)
        let cellCount = 0
        for (let y = 0; y < roomSize; y++) {
            for (let x = 0; x < roomSize; x++) {
                if (grid[y][x] === "#") continue
                cellIds[y * roomSize + x] = cellCount++
            }
        }

        allCells[robot] = Array.from({ length: cellCount }, () => [-1, -1, -1, -1])
        cellIds.forEach((id, idx) => {
            const x = idx % roomSize
            const y = Math.floor(idx / roomSize)
            for (let side = 0; side < 4; side++) {
                const dx = (side - 1) % 2
                const dy = (2 - side) % 2
                const cellIdx = (y + dy) * roomSize + (x + dx)
                allCells[robot][id][side] = grid[y + dy][x + dx] === "#" ? +id : cellIds[cellIdx]
            }
        })
    }

    groups.push(allCells)
}

function getPositions(globalPos: number, allCells: number[][][]): number[] {
    const positions: number[] = []
    for (let robot = allCells.length - 1; robot >= 0; robot--) {
        const cellCount = allCells[robot].length
        positions[robot] = globalPos % cellCount
        globalPos = Math.floor(globalPos / cellCount)
    }
    return positions
}

const stepCounts: number[] = []
groups: for (const allCells of groups) {
    const goalPos = allCells.reduce((pos, robot) => pos * robot.length, 1) - 1
    if (goalPos > 1e8) continue

    const visited = Array.from({ length: goalPos + 1 }, () => false)
    visited[0] = true

    let queue = [0]
    let steps = 0
    while (queue.length > 0) {
        steps += 1
        const nextQueue: number[] = []
        for (const globalPos of queue) {
            const pos = getPositions(globalPos, allCells)
            for (let side = 0; side < 4; side++) {
                const nextPos = allCells.reduce((acc, robot, robotIdx) => acc * robot.length + robot[pos[robotIdx]][side], 0)
                if (nextPos === goalPos) {
                    stepCounts.push(steps)
                    continue groups
                }

                if (!visited[nextPos]) {
                    visited[nextPos] = true
                    nextQueue.push(nextPos)
                }
            }
        }
        queue = nextQueue
    }
}

console.log(stepCounts)
console.log('Part 2:', stepCounts.reduce((a, b) => a * b, 1))