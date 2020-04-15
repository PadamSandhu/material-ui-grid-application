import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation
} from 'd3-force';
import { normalizeTopology } from '../../domain/topologyData';

function roundCoord(value) {
  return Math.round(value * 100) / 100;
}

function clamp(value, min, max) {
  if (min > max) {
    return (min + max) / 2;
  }
  return Math.min(max, Math.max(min, value));
}

export function computeForceLayout(rawTopology, options = {}) {
  const width =
    Number.isFinite(options.width) && options.width >= 160 ? options.width : 680;
  const height =
    Number.isFinite(options.height) && options.height >= 160
      ? options.height
      : 420;
  const padding =
    Number.isFinite(options.padding) && options.padding >= 16
      ? options.padding
      : 48;
  const ticks =
    Number.isFinite(options.ticks) && options.ticks >= 1
      ? Math.min(600, Math.floor(options.ticks))
      : 160;
  const chargeStrength = Number.isFinite(options.chargeStrength)
    ? options.chargeStrength
    : -280;
  const linkDistance =
    Number.isFinite(options.linkDistance) && options.linkDistance > 20
      ? options.linkDistance
      : 110;

  const normalized = normalizeTopology(rawTopology);
  const count = normalized.nodes.length;
  if (count === 0) {
    return { width, height, nodes: [], links: [] };
  }

  const centerX = width / 2;
  const centerY = height / 2;
  if (count === 1) {
    return {
      width,
      height,
      nodes: [
        {
          ...normalized.nodes[0],
          x: roundCoord(centerX),
          y: roundCoord(centerY)
        }
      ],
      links: []
    };
  }

  const orbitRadius = Math.min(width, height) * 0.28;
  // Pre-seed circular positions and step synchronously so layout coordinates are deterministic.
  const simNodes = normalized.nodes.map((node, index) => {
    const angle = (2 * Math.PI * index) / count - Math.PI / 2;
    return {
      ...node,
      x: centerX + orbitRadius * Math.cos(angle),
      y: centerY + orbitRadius * Math.sin(angle),
      vx: 0,
      vy: 0
    };
  });

  const simLinks = normalized.links.map((link) => ({
    id: link.id,
    source: link.source,
    target: link.target,
    strength: link.strength
  }));

  const simulation = forceSimulation(simNodes)
    .force(
      'link',
      forceLink(simLinks)
        .id((node) => node.id)
        .distance(linkDistance)
        .strength((link) => link.strength)
    )
    .force('charge', forceManyBody().strength(chargeStrength))
    .force('center', forceCenter(centerX, centerY))
    .force('collide', forceCollide(34))
    .stop();

  for (let step = 0; step < ticks; step += 1) {
    simulation.tick();
  }

  const positionedById = new Map();
  const positionedNodes = simNodes.map((simNode) => {
    const x = roundCoord(clamp(simNode.x, padding, width - padding));
    const y = roundCoord(clamp(simNode.y, padding, height - padding));
    const original = normalized.nodes.find((item) => item.id === simNode.id);
    const positioned = {
      ...original,
      x,
      y
    };
    positionedById.set(positioned.id, positioned);
    return positioned;
  });

  const positionedLinks = simLinks
    .map((simLink) => {
      const sourceId =
        typeof simLink.source === 'object' ? simLink.source.id : simLink.source;
      const targetId =
        typeof simLink.target === 'object' ? simLink.target.id : simLink.target;
      const sourceNode = positionedById.get(sourceId);
      const targetNode = positionedById.get(targetId);
      if (!sourceNode || !targetNode) {
        return null;
      }
      return {
        id: simLink.id,
        sourceId,
        targetId,
        strength: simLink.strength,
        x1: sourceNode.x,
        y1: sourceNode.y,
        x2: targetNode.x,
        y2: targetNode.y
      };
    })
    .filter(Boolean);

  return {
    width,
    height,
    nodes: positionedNodes,
    links: positionedLinks
  };
}
