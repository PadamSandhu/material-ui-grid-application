import {
  INITIAL_TOPOLOGY,
  appendTopologyNode,
  computeTopologyMetrics,
  normalizeTopology,
  updateNodeStatus
} from '../domain/topologyData';
import { computeForceLayout } from '../components/forceGraph';

describe('topologyData normalization and mutations', () => {
  test('deduplicates nodes, sanitizes invalid attributes, and drops invalid links', () => {
    const raw = {
      nodes: [
        {
          id: ' svc-a ',
          label: 'Service A',
          tier: 'unknown-tier',
          status: 'unknown-status',
          owner: '  core-team ',
          latencyMs: -15,
          rpm: 340.6
        },
        {
          id: 'svc-a',
          label: 'Duplicate A',
          tier: 'worker',
          status: 'critical',
          owner: 'dup',
          latencyMs: 99,
          rpm: 99
        },
        {
          id: 'svc-b',
          label: '',
          tier: 'datastore',
          status: 'degraded',
          owner: '',
          latencyMs: 28,
          rpm: 'invalid'
        },
        null,
        { id: '   ' }
      ],
      links: [
        { source: 'svc-a', target: 'svc-b', strength: 2.5 },
        { source: { id: 'svc-a' }, target: { id: 'svc-b' }, strength: 0.4 },
        { source: 'svc-a', target: 'svc-a', strength: 0.8 },
        { source: 'svc-a', target: 'missing-node', strength: 0.5 }
      ]
    };

    const result = normalizeTopology(raw);

    expect(result.nodes).toHaveLength(2);
    expect(result.nodes[0]).toEqual({
      id: 'svc-a',
      label: 'Service A',
      tier: 'service',
      status: 'healthy',
      owner: 'core-team',
      latencyMs: 0,
      rpm: 341,
      inboundIds: [],
      outboundIds: ['svc-b'],
      degree: 1
    });
    expect(result.nodes[1]).toEqual({
      id: 'svc-b',
      label: 'svc-b',
      tier: 'datastore',
      status: 'degraded',
      owner: 'platform',
      latencyMs: 28,
      rpm: 0,
      inboundIds: ['svc-a'],
      outboundIds: [],
      degree: 1
    });
    expect(result.links).toEqual([
      {
        id: 'svc-a->svc-b',
        source: 'svc-a',
        target: 'svc-b',
        strength: 1
      }
    ]);
  });

  test('appends a new node with dependency link and updates summary metrics', () => {
    const updated = appendTopologyNode(INITIAL_TOPOLOGY, {
      id: 'webhook-dispatcher',
      label: 'Webhook Dispatcher',
      tier: 'worker',
      status: 'degraded',
      owner: 'integrations',
      latencyMs: 95,
      rpm: 710,
      dependsOn: 'audit-worker',
      strength: 0.75
    });

    expect(updated.nodes).toHaveLength(INITIAL_TOPOLOGY.nodes.length + 1);
    expect(updated.links).toHaveLength(INITIAL_TOPOLOGY.links.length + 1);

    const addedNode = updated.nodes.find(
      (node) => node.id === 'webhook-dispatcher'
    );
    const auditNode = updated.nodes.find((node) => node.id === 'audit-worker');

    expect(addedNode.outboundIds).toEqual(['audit-worker']);
    expect(auditNode.inboundIds).toContain('webhook-dispatcher');

    const toggled = updateNodeStatus(updated, 'fraud-scorer', 'healthy');
    const metrics = computeTopologyMetrics(toggled);
    expect(metrics.totalNodes).toBe(9);
    expect(metrics.criticalCount).toBe(0);
    expect(metrics.degradedCount).toBe(2);
    expect(metrics.attentionCount).toBe(2);
  });
});

describe('computeForceLayout coordinate calculation', () => {
  test('handles empty and single-node topologies safely', () => {
    expect(computeForceLayout(null, { width: 600, height: 400 })).toEqual({
      width: 600,
      height: 400,
      nodes: [],
      links: []
    });

    const single = computeForceLayout(
      {
        nodes: [{ id: 'solo', label: 'Solo Node' }],
        links: []
      },
      { width: 600, height: 400 }
    );

    expect(single.nodes).toHaveLength(1);
    expect(single.nodes[0].x).toBe(300);
    expect(single.nodes[0].y).toBe(200);
  });

  test('produces deterministic, bounded, non-overlapping coordinates across runs', () => {
    const options = { width: 680, height: 420, padding: 48, ticks: 160 };
    const firstRun = computeForceLayout(INITIAL_TOPOLOGY, options);
    const secondRun = computeForceLayout(INITIAL_TOPOLOGY, options);

    expect(firstRun).toEqual(secondRun);
    expect(firstRun.nodes).toHaveLength(INITIAL_TOPOLOGY.nodes.length);
    expect(firstRun.links).toHaveLength(INITIAL_TOPOLOGY.links.length);

    firstRun.nodes.forEach((node) => {
      expect(Number.isFinite(node.x)).toBe(true);
      expect(Number.isFinite(node.y)).toBe(true);
      expect(node.x).toBeGreaterThanOrEqual(options.padding);
      expect(node.x).toBeLessThanOrEqual(options.width - options.padding);
      expect(node.y).toBeGreaterThanOrEqual(options.padding);
      expect(node.y).toBeLessThanOrEqual(options.height - options.padding);
    });

    for (let i = 0; i < firstRun.nodes.length; i += 1) {
      for (let j = i + 1; j < firstRun.nodes.length; j += 1) {
        const dx = firstRun.nodes[i].x - firstRun.nodes[j].x;
        const dy = firstRun.nodes[i].y - firstRun.nodes[j].y;
        const distance = Math.hypot(dx, dy);
        expect(distance).toBeGreaterThan(20);
      }
    }
  });
});
