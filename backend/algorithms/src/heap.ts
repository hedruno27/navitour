/**
 * Cola de prioridad mínima (montículo binario) de nodos enteros.
 * Admite entradas repetidas del mismo nodo: la búsqueda descarta las obsoletas al sacarlas.
 */
export class MinHeap {
  #nodes: number[] = [];
  #priorities: number[] = [];

  get size(): number {
    return this.#nodes.length;
  }

  push(node: number, priority: number): void {
    const nodes = this.#nodes;
    const prio = this.#priorities;
    let i = nodes.length;
    nodes.push(node);
    prio.push(priority);
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (prio[parent]! <= priority) break;
      nodes[i] = nodes[parent]!;
      prio[i] = prio[parent]!;
      i = parent;
    }
    nodes[i] = node;
    prio[i] = priority;
  }

  /** Saca el nodo de menor prioridad. Lanza si el montículo está vacío. */
  pop(): number {
    const nodes = this.#nodes;
    const prio = this.#priorities;
    if (nodes.length === 0) throw new Error('MinHeap vacío');
    const top = nodes[0]!;
    const lastNode = nodes.pop()!;
    const lastPrio = prio.pop()!;
    const n = nodes.length;
    if (n > 0) {
      let i = 0;
      for (;;) {
        const left = 2 * i + 1;
        if (left >= n) break;
        const right = left + 1;
        const child = right < n && prio[right]! < prio[left]! ? right : left;
        if (prio[child]! >= lastPrio) break;
        nodes[i] = nodes[child]!;
        prio[i] = prio[child]!;
        i = child;
      }
      nodes[i] = lastNode;
      prio[i] = lastPrio;
    }
    return top;
  }
}
