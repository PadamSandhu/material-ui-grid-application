import { NODE_STATUSES, NODE_TIERS } from './topologyData';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const OWNER_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9-_ ]{1,31}$/;
const UNSAFE_MARKUP_PATTERN = /[<>]/;

export const DEFAULT_FORM_VALUES = {
  id: '',
  label: '',
  tier: 'service',
  status: 'healthy',
  owner: '',
  latencyMs: '25',
  rpm: '500',
  dependsOn: '',
  strength: '0.7'
};

export function validateNodeForm(rawValues = {}, existingNodes = []) {
  const errors = {};
  const nodes = Array.isArray(existingNodes) ? existingNodes : [];
  const existingIds = new Set(
    nodes
      .filter((node) => node && typeof node.id === 'string')
      .map((node) => node.id.trim().toLowerCase())
  );
  const existingLabels = new Set(
    nodes
      .filter((node) => node && typeof node.label === 'string')
      .map((node) => node.label.trim().toLowerCase())
  );

  const id = typeof rawValues.id === 'string' ? rawValues.id.trim().toLowerCase() : '';
  if (!id) {
    errors.id = 'Service ID is required.';
  } else if (id.length < 2 || id.length > 32 || !SLUG_PATTERN.test(id)) {
    errors.id =
      'Use 2-32 lowercase letters, digits, and single hyphens (e.g., billing-api).';
  } else if (existingIds.has(id)) {
    errors.id = 'A service with this ID already exists.';
  }

  const label =
    typeof rawValues.label === 'string' ? rawValues.label.trim() : '';
  if (!label) {
    errors.label = 'Display name is required.';
  } else if (label.length < 2 || label.length > 48) {
    errors.label = 'Display name must be between 2 and 48 characters.';
  } else if (UNSAFE_MARKUP_PATTERN.test(label)) {
    errors.label = 'Display name cannot contain angle brackets.';
  } else if (existingLabels.has(label.toLowerCase())) {
    errors.label = 'A service with this display name already exists.';
  }

  const tier = typeof rawValues.tier === 'string' ? rawValues.tier.trim() : '';
  if (!NODE_TIERS.includes(tier)) {
    errors.tier = 'Select a valid service tier.';
  }

  const status =
    typeof rawValues.status === 'string' ? rawValues.status.trim() : '';
  if (!NODE_STATUSES.includes(status)) {
    errors.status = 'Select a valid operational status.';
  }

  const owner =
    typeof rawValues.owner === 'string' ? rawValues.owner.trim() : '';
  if (!owner) {
    errors.owner = 'Owner team is required.';
  } else if (UNSAFE_MARKUP_PATTERN.test(owner) || !OWNER_PATTERN.test(owner)) {
    errors.owner =
      'Owner team must be 2-32 letters, numbers, spaces, hyphens, or underscores.';
  }

  const rawLatency =
    rawValues.latencyMs === '' || rawValues.latencyMs === null || rawValues.latencyMs === undefined
      ? NaN
      : Number(rawValues.latencyMs);
  if (!Number.isFinite(rawLatency) || rawLatency < 0 || rawLatency > 60000) {
    errors.latencyMs = 'Latency must be a number between 0 and 60000 ms.';
  }

  const rawRpm =
    rawValues.rpm === '' || rawValues.rpm === null || rawValues.rpm === undefined
      ? NaN
      : Number(rawValues.rpm);
  if (
    !Number.isFinite(rawRpm) ||
    !Number.isInteger(rawRpm) ||
    rawRpm < 0 ||
    rawRpm > 1000000
  ) {
    errors.rpm = 'Throughput must be a whole number between 0 and 1000000 RPM.';
  }

  const dependsOn =
    typeof rawValues.dependsOn === 'string' ? rawValues.dependsOn.trim() : '';
  if (dependsOn) {
    if (id && dependsOn.toLowerCase() === id) {
      errors.dependsOn = 'A service cannot depend on itself.';
    } else if (!existingIds.has(dependsOn.toLowerCase())) {
      errors.dependsOn = 'Selected dependency does not exist in topology.';
    }
  }

  const rawStrength =
    rawValues.strength === '' ||
    rawValues.strength === null ||
    rawValues.strength === undefined
      ? 0.7
      : Number(rawValues.strength);
  if (!Number.isFinite(rawStrength) || rawStrength < 0.1 || rawStrength > 1) {
    errors.strength = 'Coupling strength must be between 0.1 and 1.0.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalizedValues: {
      id,
      label,
      tier,
      status,
      owner,
      latencyMs: Number.isFinite(rawLatency) ? Math.round(rawLatency) : 0,
      rpm: Number.isFinite(rawRpm) ? rawRpm : 0,
      dependsOn,
      strength: Number.isFinite(rawStrength)
        ? Math.round(rawStrength * 100) / 100
        : 0.7
    }
  };
}
