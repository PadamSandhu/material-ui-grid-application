export const NODE_TIERS = ['gateway', 'service', 'datastore', 'worker'];
export const NODE_STATUSES = ['healthy', 'degraded', 'critical'];

export const INITIAL_TOPOLOGY = {
  nodes: [
    {
      id: 'api-gateway',
      label: 'API Gateway',
      tier: 'gateway',
      status: 'healthy',
      owner: 'edge-platform',
      latencyMs: 18,
      rpm: 4200
    },
    {
      id: 'auth-service',
      label: 'Auth Service',
      tier: 'service',
      status: 'healthy',
      owner: 'identity',
      latencyMs: 34,
      rpm: 1850
    },
    {
      id: 'order-router',
      label: 'Order Router',
      tier: 'service',
      status: 'healthy',
      owner: 'commerce',
      latencyMs: 46,
      rpm: 1420
    },
    {
      id: 'billing-engine',
      label: 'Billing Engine',
      tier: 'service',
      status: 'degraded',
      owner: 'payments',
      latencyMs: 185,
      rpm: 640
    },
    {
      id: 'fraud-scorer',
      label: 'Fraud Scorer',
      tier: 'worker',
      status: 'critical',
      owner: 'risk-ops',
      latencyMs: 410,
      rpm: 520
    },
    {
      id: 'ledger-db',
      label: 'Ledger Postgres',
      tier: 'datastore',
      status: 'healthy',
      owner: 'payments',
      latencyMs: 12,
      rpm: 2100
    },
    {
      id: 'session-cache',
      label: 'Session Redis',
      tier: 'datastore',
      status: 'healthy',
      owner: 'identity',
      latencyMs: 4,
      rpm: 3900
    },
    {
      id: 'audit-worker',
      label: 'Audit Stream',
      tier: 'worker',
      status: 'healthy',
      owner: 'compliance',
      latencyMs: 62,
      rpm: 890
    }
  ],
  links: [
    { source: 'api-gateway', target: 'auth-service', strength: 0.85 },
    { source: 'api-gateway', target: 'order-router', strength: 0.8 },
    { source: 'api-gateway', target: 'billing-engine', strength: 0.65 },
    { source: 'auth-service', target: 'session-cache', strength: 0.9 },
    { source: 'order-router', target: 'billing-engine', strength: 0.75 },
    { source: 'order-router', target: 'fraud-scorer', strength: 0.6 },
    { source: 'billing-engine', target: 'ledger-db', strength: 0.9 },
    { source: 'billing-engine', target: 'fraud-scorer', strength: 0.55 },
    { source: 'fraud-scorer', target: 'audit-worker', strength: 0.7 },
    { source: 'ledger-db', target: 'audit-worker', strength: 0.45 }
  ]
};

function clampNonNegativeInt(value, fallback = 0) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric < 0) {
    return fallback;
  }
  return Math.round(numeric);
}

function clampStrength(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return 0.6;
  }
  return Math.min(1, Math.max(0.1, Math.round(numeric * 100) / 100));
}

function extractEndpointId(endpoint) {
  if (typeof endpoint === 'string') {
    return endpoint.trim();
  }
  if (endpoint && typeof endpoint === 'object' && typeof endpoint.id === 'string') {
    return endpoint.id.trim();
  }
  return '';
}

export function normalizeTopology(rawTopology) {
  const rawNodes =
    rawTopology && Array.isArray(rawTopology.nodes) ? rawTopology.nodes : [];
  const rawLinks =
    rawTopology && Array.isArray(rawTopology.links) ? rawTopology.links : [];

  const nodeMap = new Map();
  const baseNodes = [];

  rawNodes.forEach((entry) => {
    if (!entry || typeof entry !== 'object' || typeof entry.id !== 'string') {
      return;
    }
    const id = entry.id.trim();
    if (!id || nodeMap.has(id)) {
      return;
    }
    const label =
      typeof entry.label === 'string' && entry.label.trim()
        ? entry.label.trim()
        : id;
    const owner =
      typeof entry.owner === 'string' && entry.owner.trim()
        ? entry.owner.trim()
        : 'platform';
    const tier = NODE_TIERS.includes(entry.tier) ? entry.tier : 'service';
    const status = NODE_STATUSES.includes(entry.status)
      ? entry.status
      : 'healthy';

    const normalizedNode = {
      id,
      label,
      tier,
      status,
      owner,
      latencyMs: clampNonNegativeInt(entry.latencyMs, 0),
      rpm: clampNonNegativeInt(entry.rpm, 0),
      inboundIds: [],
      outboundIds: [],
      degree: 0
    };

    nodeMap.set(id, normalizedNode);
    baseNodes.push(normalizedNode);
  });

  const seenEdges = new Set();
  const normalizedLinks = [];

  rawLinks.forEach((entry) => {
    if (!entry || typeof entry !== 'object') {
      return;
    }
    const source = extractEndpointId(entry.source);
    const target = extractEndpointId(entry.target);
    if (!source || !target || source === target) {
      return;
    }
    if (!nodeMap.has(source) || !nodeMap.has(target)) {
      return;
    }
    const edgeKey = `${source}->${target}`;
    if (seenEdges.has(edgeKey)) {
      return;
    }
    seenEdges.add(edgeKey);

    const strength = clampStrength(entry.strength);
    normalizedLinks.push({
      id: edgeKey,
      source,
      target,
      strength
    });

    nodeMap.get(source).outboundIds.push(target);
    nodeMap.get(target).inboundIds.push(source);
  });

  const nodes = baseNodes.map((node) => {
    const inboundIds = node.inboundIds.slice().sort();
    const outboundIds = node.outboundIds.slice().sort();
    return {
      ...node,
      inboundIds,
      outboundIds,
      degree: inboundIds.length + outboundIds.length
    };
  });

  return {
    nodes,
    links: normalizedLinks
  };
}

export function appendTopologyNode(topology, payload) {
  const current = normalizeTopology(topology);
  if (!payload || typeof payload !== 'object' || typeof payload.id !== 'string') {
    return current;
  }

  const nextNodes = current.nodes.concat([
    {
      id: payload.id,
      label: payload.label,
      tier: payload.tier,
      status: payload.status,
      owner: payload.owner,
      latencyMs: payload.latencyMs,
      rpm: payload.rpm
    }
  ]);

  const dependencies = Array.isArray(payload.dependsOn)
    ? payload.dependsOn
    : payload.dependsOn
    ? [payload.dependsOn]
    : [];

  const addedLinks = dependencies
    .filter((targetId) => typeof targetId === 'string' && targetId.trim())
    .map((targetId) => ({
      source: payload.id,
      target: targetId.trim(),
      strength: payload.strength || 0.7
    }));

  return normalizeTopology({
    nodes: nextNodes,
    links: current.links.concat(addedLinks)
  });
}

export function updateNodeStatus(topology, nodeId, nextStatus) {
  const current = normalizeTopology(topology);
  if (!NODE_STATUSES.includes(nextStatus)) {
    return current;
  }
  return normalizeTopology({
    nodes: current.nodes.map((node) =>
      node.id === nodeId ? { ...node, status: nextStatus } : node
    ),
    links: current.links
  });
}

export function computeTopologyMetrics(topology) {
  const current = normalizeTopology(topology);
  const totalNodes = current.nodes.length;
  const totalLinks = current.links.length;

  let healthyCount = 0;
  let degradedCount = 0;
  let criticalCount = 0;
  let latencySum = 0;
  let totalRpm = 0;

  current.nodes.forEach((node) => {
    if (node.status === 'healthy') {
      healthyCount += 1;
    } else if (node.status === 'degraded') {
      degradedCount += 1;
    } else if (node.status === 'critical') {
      criticalCount += 1;
    }
    latencySum += node.latencyMs;
    totalRpm += node.rpm;
  });

  return {
    totalNodes,
    totalLinks,
    healthyCount,
    degradedCount,
    criticalCount,
    attentionCount: degradedCount + criticalCount,
    avgLatencyMs: totalNodes > 0 ? Math.round(latencySum / totalNodes) : 0,
    totalRpm
  };
}
