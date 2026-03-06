export type KnowledgeNode = {
  id: string;
  text: string;
  source: string;
  kind: "chunk";
  metadata: Record<string, string | number>;
};

export type KnowledgeEdge = {
  from: string;
  to: string;
  type: "next" | "same-source" | "semantic";
  weight: number;
};

export type TraversedNode = {
  id: string;
  hop: number;
  via: KnowledgeEdge["type"] | "seed";
  weight: number;
};

export class KnowledgeGraph {
  private readonly nodes = new Map<string, KnowledgeNode>();
  private readonly adjacency = new Map<string, KnowledgeEdge[]>();

  addNode(node: KnowledgeNode): void {
    this.nodes.set(node.id, node);
    if (!this.adjacency.has(node.id)) {
      this.adjacency.set(node.id, []);
    }
  }

  addEdge(edge: KnowledgeEdge): void {
    if (!this.adjacency.has(edge.from)) {
      this.adjacency.set(edge.from, []);
    }
    if (!this.adjacency.has(edge.to)) {
      this.adjacency.set(edge.to, []);
    }
    this.adjacency.get(edge.from)!.push(edge);
    this.adjacency.get(edge.to)!.push({ ...edge, from: edge.to, to: edge.from });
  }

  getNode(id: string): KnowledgeNode | undefined {
    return this.nodes.get(id);
  }

  size(): number {
    return this.nodes.size;
  }

  edgeCount(): number {
    let total = 0;
    for (const edges of this.adjacency.values()) {
      total += edges.length;
    }
    return Math.floor(total / 2);
  }

  traverse(seedIds: string[], maxHops: number, maxNodes: number): TraversedNode[] {
    const seen = new Set<string>();
    const visited: TraversedNode[] = [];
    const frontier: Array<{ id: string; hop: number; score: number; via: TraversedNode["via"] }> = [];

    for (const seedId of seedIds) {
      frontier.push({ id: seedId, hop: 0, score: 1, via: "seed" });
    }

    while (frontier.length > 0 && visited.length < maxNodes) {
      frontier.sort((a, b) => b.score - a.score);
      const current = frontier.shift()!;
      if (seen.has(current.id)) {
        continue;
      }
      seen.add(current.id);
      visited.push({ id: current.id, hop: current.hop, weight: current.score, via: current.via });

      if (current.hop >= maxHops) {
        continue;
      }

      const edges = this.adjacency.get(current.id) ?? [];
      for (const edge of edges) {
        if (seen.has(edge.to)) {
          continue;
        }
        frontier.push({
          id: edge.to,
          hop: current.hop + 1,
          score: current.score * edge.weight,
          via: edge.type,
        });
      }
    }

    return visited;
  }
}
