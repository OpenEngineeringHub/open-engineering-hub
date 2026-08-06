import type { RoadmapNode } from "@/lib/content/roadmap";

export type LaidOutNode = {
  node: RoadmapNode;
  depth: number;
  index: number;
  x: number;
  y: number;
};

export type Layout = {
  nodes: LaidOutNode[];
  byId: Map<string, LaidOutNode>;
  layers: LaidOutNode[][];
  width: number;
  height: number;
};

export const NODE_W = 190;
export const NODE_H = 88;
export const COL_GAP = 96;
export const ROW_GAP = 40;
export const PAD = 24;

export function layoutGraph(nodes: RoadmapNode[]): Layout {
  const depthOf = new Map<string, number>();
  const byIdSrc = new Map(nodes.map((n) => [n.id, n]));

  function depth(id: string, seen: Set<string> = new Set()): number {
    if (depthOf.has(id)) return depthOf.get(id)!;
    if (seen.has(id)) return 0;
    seen.add(id);
    const n = byIdSrc.get(id);
    if (!n || n.prerequisites.length === 0) {
      depthOf.set(id, 0);
      return 0;
    }
    const d = 1 + Math.max(...n.prerequisites.map((p) => depth(p, seen)));
    depthOf.set(id, d);
    return d;
  }

  nodes.forEach((n) => depth(n.id));

  const maxDepth = Math.max(0, ...nodes.map((n) => depthOf.get(n.id) ?? 0));
  const layers: LaidOutNode[][] = Array.from({ length: maxDepth + 1 }, () => []);

  nodes.forEach((n) => {
    const d = depthOf.get(n.id) ?? 0;
    layers[d]!.push({ node: n, depth: d, index: layers[d]!.length, x: 0, y: 0 });
  });

  const maxRows = Math.max(...layers.map((l) => l.length));
  const height = PAD * 2 + maxRows * NODE_H + (maxRows - 1) * ROW_GAP;

  layers.forEach((layer) => {
    const layerHeight = layer.length * NODE_H + (layer.length - 1) * ROW_GAP;
    const offsetY = (height - layerHeight) / 2;
    layer.forEach((ln, i) => {
      ln.x = PAD + ln.depth * (NODE_W + COL_GAP);
      ln.y = offsetY + i * (NODE_H + ROW_GAP);
    });
  });

  const width = PAD * 2 + (maxDepth + 1) * NODE_W + maxDepth * COL_GAP;
  const allNodes = layers.flat();
  const byId = new Map(allNodes.map((n) => [n.node.id, n]));

  return { nodes: allNodes, byId, layers, width, height };
}

export function upstreamOf(id: string, nodes: RoadmapNode[]): Set<string> {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const seen = new Set<string>();
  const visit = (nid: string) => {
    const n = byId.get(nid);
    if (!n) return;
    n.prerequisites.forEach((p) => {
      if (!seen.has(p)) {
        seen.add(p);
        visit(p);
      }
    });
  };
  visit(id);
  return seen;
}

export function downstreamOf(id: string, nodes: RoadmapNode[]): Set<string> {
  const seen = new Set<string>();
  const visit = (nid: string) => {
    nodes.forEach((n) => {
      if (n.prerequisites.includes(nid) && !seen.has(n.id)) {
        seen.add(n.id);
        visit(n.id);
      }
    });
  };
  visit(id);
  return seen;
}
