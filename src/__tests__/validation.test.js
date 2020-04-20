import { INITIAL_TOPOLOGY } from '../domain/topologyData';
import { validateNodeForm } from '../domain/validation';

describe('validateNodeForm', () => {
  test('accepts and normalizes a valid service node payload', () => {
    const result = validateNodeForm(
      {
        id: '  payout-engine ',
        label: ' Payout Engine ',
        tier: 'service',
        status: 'healthy',
        owner: ' payments-core ',
        latencyMs: '42',
        rpm: '1250',
        dependsOn: 'ledger-db',
        strength: '0.8'
      },
      INITIAL_TOPOLOGY.nodes
    );

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
    expect(result.normalizedValues).toEqual({
      id: 'payout-engine',
      label: 'Payout Engine',
      tier: 'service',
      status: 'healthy',
      owner: 'payments-core',
      latencyMs: 42,
      rpm: 1250,
      dependsOn: 'ledger-db',
      strength: 0.8
    });
  });

  test('rejects malformed, duplicate, and unsafe fields', () => {
    const duplicate = validateNodeForm(
      {
        id: 'API-GATEWAY',
        label: 'api gateway',
        tier: 'invalid',
        status: 'unknown',
        owner: '<script>alert(1)</script>',
        latencyMs: '-5',
        rpm: '12.5',
        dependsOn: 'nonexistent-service',
        strength: '1.8'
      },
      INITIAL_TOPOLOGY.nodes
    );

    expect(duplicate.isValid).toBe(false);
    expect(duplicate.errors.id).toMatch(/already exists/i);
    expect(duplicate.errors.label).toMatch(/already exists/i);
    expect(duplicate.errors.tier).toMatch(/valid service tier/i);
    expect(duplicate.errors.status).toMatch(/valid operational status/i);
    expect(duplicate.errors.owner).toMatch(/owner team must be/i);
    expect(duplicate.errors.latencyMs).toMatch(/between 0 and 60000/i);
    expect(duplicate.errors.rpm).toMatch(/whole number/i);
    expect(duplicate.errors.dependsOn).toMatch(/does not exist/i);
    expect(duplicate.errors.strength).toMatch(/between 0.1 and 1.0/i);
  });

  test('rejects invalid slug syntax, markup in display name, and self-dependency', () => {
    const invalidSlug = validateNodeForm(
      {
        id: 'bad--slug-',
        label: '<b>Unsafe</b>',
        tier: 'worker',
        status: 'degraded',
        owner: 'ops',
        latencyMs: '10',
        rpm: '100',
        dependsOn: ''
      },
      INITIAL_TOPOLOGY.nodes
    );

    expect(invalidSlug.isValid).toBe(false);
    expect(invalidSlug.errors.id).toMatch(/lowercase letters, digits/i);
    expect(invalidSlug.errors.label).toMatch(/angle brackets/i);

    const selfDep = validateNodeForm(
      {
        id: 'new-worker',
        label: 'New Worker',
        tier: 'worker',
        status: 'healthy',
        owner: 'ops',
        latencyMs: '15',
        rpm: '200',
        dependsOn: 'new-worker'
      },
      INITIAL_TOPOLOGY.nodes
    );

    expect(selfDep.isValid).toBe(false);
    expect(selfDep.errors.dependsOn).toMatch(/cannot depend on itself/i);
  });
});
