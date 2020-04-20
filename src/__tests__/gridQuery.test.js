import { INITIAL_TOPOLOGY, normalizeTopology } from '../domain/topologyData';
import { filterAndSortNodes } from '../domain/gridQuery';

describe('filterAndSortNodes', () => {
  const normalizedNodes = normalizeTopology(INITIAL_TOPOLOGY).nodes;

  test('filters by search query across ID, display name, and owner', () => {
    const byOwner = filterAndSortNodes(normalizedNodes, { query: 'PAYMENTS' });
    expect(byOwner.map((node) => node.id)).toEqual([
      'billing-engine',
      'ledger-db'
    ]);

    const byId = filterAndSortNodes(normalizedNodes, { query: 'session-cache' });
    expect(byId.map((node) => node.id)).toEqual(['session-cache']);
  });

  test('combines status and tier filters accurately', () => {
    const healthyDatastores = filterAndSortNodes(normalizedNodes, {
      statusFilter: 'healthy',
      tierFilter: 'datastore'
    });
    expect(healthyDatastores.map((node) => node.id)).toEqual([
      'ledger-db',
      'session-cache'
    ]);

    const criticalGateways = filterAndSortNodes(normalizedNodes, {
      statusFilter: 'critical',
      tierFilter: 'gateway'
    });
    expect(criticalGateways).toEqual([]);
  });

  test('sorts deterministically by numeric metrics and operational status severity', () => {
    const byLatencyDesc = filterAndSortNodes(normalizedNodes, {
      sortBy: 'latencyMs',
      sortOrder: 'desc'
    });
    expect(byLatencyDesc[0].id).toBe('fraud-scorer');
    expect(byLatencyDesc[1].id).toBe('billing-engine');
    expect(byLatencyDesc[byLatencyDesc.length - 1].id).toBe('session-cache');

    const bySeverityDesc = filterAndSortNodes(normalizedNodes, {
      sortBy: 'status',
      sortOrder: 'desc'
    });
    expect(bySeverityDesc[0].status).toBe('critical');
    expect(bySeverityDesc[1].status).toBe('degraded');
    expect(bySeverityDesc[2].status).toBe('healthy');
  });
});
