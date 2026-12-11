export type AStarOptions<TNode, TKey = TNode> = {
    getNeighbors: (node: TNode) => Iterable<TNode>
    getKey?: (node: TNode) => TKey
    getCost?: (from: TNode, to: TNode) => number
    heuristic?: (node: TNode, goal: TNode) => number
}

type QueueItem<TNode, TKey> = {
    node: TNode
    key: TKey
    priority: number
}

function push<TNode, TKey>(heap: QueueItem<TNode, TKey>[], item: QueueItem<TNode, TKey>): void {
    heap.push(item)
    let index = heap.length - 1

    while (index > 0) {
        const parent = Math.floor((index - 1) / 2)
        if (heap[parent].priority <= item.priority) break
        heap[index] = heap[parent]
        index = parent
    }

    heap[index] = item
}

function pop<TNode, TKey>(heap: QueueItem<TNode, TKey>[]): QueueItem<TNode, TKey> | undefined {
    const first = heap[0]
    const last = heap.pop()
    if (!first || !last || heap.length === 0) return first

    let index = 0
    while (true) {
        const left = index * 2 + 1
        if (left >= heap.length) break

        const right = left + 1
        const child = right < heap.length && heap[right].priority < heap[left].priority ? right : left
        if (heap[child].priority >= last.priority) break

        heap[index] = heap[child]
        index = child
    }

    heap[index] = last
    return first
}

export function astar<TNode, TKey = TNode>(
    start: TNode,
    goal: TNode,
    options: AStarOptions<TNode, TKey>,
): TNode[] | null {
    const getKey = options.getKey ?? ((node: TNode) => node as unknown as TKey)
    const getCost = options.getCost ?? (() => 1)
    const heuristic = options.heuristic ?? (() => 0)
    const goalKey = getKey(goal)

    const open: QueueItem<TNode, TKey>[] = []
    const gScores = new Map<TKey, number>()
    const cameFrom = new Map<TKey, { node: TNode; key: TKey }>()

    const startKey = getKey(start)
    gScores.set(startKey, 0)
    push(open, { node: start, key: startKey, priority: heuristic(start, goal) })

    while (open.length > 0) {
        const current = pop(open)
        if (!current) break

        const bestScore = gScores.get(current.key)
        if (bestScore === undefined || current.priority > bestScore + heuristic(current.node, goal)) continue

        if (current.key === goalKey) {
            const path = [current.node]
            let key = current.key
            while (key !== startKey) {
                const previous = cameFrom.get(key)
                if (!previous) return null
                path.push(previous.node)
                key = previous.key
            }
            return path.reverse()
        }

        for (const neighbor of options.getNeighbors(current.node)) {
            const neighborKey = getKey(neighbor)
            const cost = getCost(current.node, neighbor)
            if (cost < 0) throw new RangeError("A* edge costs cannot be negative")

            const tentativeScore = bestScore + cost
            const previousScore = gScores.get(neighborKey)
            if (previousScore !== undefined && tentativeScore >= previousScore) continue

            cameFrom.set(neighborKey, { node: current.node, key: current.key })
            gScores.set(neighborKey, tentativeScore)
            push(open, {
                node: neighbor,
                key: neighborKey,
                priority: tentativeScore + heuristic(neighbor, goal),
            })
        }
    }

    return null
}
