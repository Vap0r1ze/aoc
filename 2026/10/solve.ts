import { readFileSync } from "node:fs"
import { astar } from "./astar.ts"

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

const scores1: number[] = []
for (const robots of groups) {
    let groupScore = 0
    for (const robot of robots) {
        const goalPos = robot.length - 1
        const path = astar(0, goalPos, {
            getNeighbors: (pos: number) => {
                const neighbors: number[] = []
                for (let side = 0; side < 4; side++) {
                    neighbors.push(robot[pos][side])
                }
                return neighbors
            },
        })
        if (path === null) throw new Error("No path found")
        groupScore += path.length - 1
    }
    scores1.push(groupScore)
}

console.log('Part 1:', scores1.reduce((a, b) => a * b, 1))

const minMovesGroups = groups.map((robots) => {
    return robots.map((robot, robotIdx) => {
        const minMoves = Array.from({ length: robot.length }, () => [Infinity, Infinity, Infinity, Infinity])
        for (let side = 0; side < 4; side++) {
            const goal = robot.length - 1
            minMoves[goal][side] = 0

            const deque = [goal]
            while (deque.length > 0) {
                const pos = deque.shift()!
                const distance = minMoves[pos][side]
                for (let nextSide = 0; nextSide < 4; nextSide++) {
                    const nextPos = robot[pos][nextSide]
                    if (pos === nextPos) continue

                    const cost = nextSide === (side ^ 2) ? 1 : 0
                    if (distance + cost < minMoves[nextPos][side]) {
                        minMoves[nextPos][side] = distance + cost
                        if (cost === 0) deque.unshift(nextPos)
                        else deque.push(nextPos)
                    }
                }
            }
        }
        return minMoves
    })
})

const scores2: number[] = []
groups.forEach((robots, groupIdx) => {
    const goalPos = robots.reduce((pos, robot) => pos * robot.length, 1) - 1

    function getPositions(globalPos: number): number[] {
        const positions: number[] = []
        for (let robot = robots.length - 1; robot >= 0; robot--) {
            const cellCount = robots[robot].length
            positions[robot] = globalPos % cellCount
            globalPos = Math.floor(globalPos / cellCount)
        }
        return positions
    }

    const path = astar(0, goalPos, {
        getNeighbors: (globalPos: number) => {
            const pos = getPositions(globalPos)
            const neighbors: number[] = []
            for (let side = 0; side < 4; side++) {
                const nextPos = robots.reduce((acc, robot, robotIdx) => acc * robot.length + robot[pos[robotIdx]][side], 0)
                neighbors.push(nextPos)
            }
            return neighbors
        },
        heuristic(node) {
            const positions = getPositions(node)
            const minMoves = minMovesGroups[groupIdx]
            return Array.from({ length: 4 }, (_, side) => (
                Math.max(...robots.map((_, robotIdx) => (
                    minMoves[robotIdx][positions[robotIdx]][side]
                )))
            )).reduce((a, b) => a + b, 0)
        },
    })
    if (path === null) throw new Error("No path found")
    scores2.push(path.length - 1)
})

console.log('Part 2:', scores2.reduce((a, b) => a * b, 1))
