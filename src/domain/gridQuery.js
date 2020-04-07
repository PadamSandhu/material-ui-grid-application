export const SORTABLE_FIELDS = [
  'label',
  'tier',
  'status',
  'latencyMs',
  'rpm',
  'degree',
  'owner'
];

const STATUS_SEVERITY = {
  healthy: 1,
  degraded: 2,
  critical: 3
};

const NUMERIC_FIELDS = new Set(['latencyMs', 'rpm', 'degree']);

function compareNodeField(left, right, sortBy) {
  if (sortBy === 'status') {
    const leftRank = STATUS_SEVERITY[left.status] || 0;
    const rightRank = STATUS_SEVERITY[right.status] || 0;
    return leftRank - rightRank;
  }

  if (NUMERIC_FIELDS.has(sortBy)) {
    return (Number(left[sortBy]) || 0) - (Number(right[sortBy]) || 0);
  }

  const leftText = String(left[sortBy] || '').toLowerCase();
  const rightText = String(right[sortBy] || '').toLowerCase();
  return leftText.localeCompare(rightText);
}

export function filterAndSortNodes(nodes, options = {}) {
  if (!Array.isArray(nodes)) {
    return [];
  }

  const normalizedQuery =
    typeof options.query === 'string' ? options.query.trim().toLowerCase() : '';
  const statusFilter = options.statusFilter || 'all';
  const tierFilter = options.tierFilter || 'all';
  const sortBy = SORTABLE_FIELDS.includes(options.sortBy)
    ? options.sortBy
    : 'label';
  const sortOrder = options.sortOrder === 'desc' ? 'desc' : 'asc';
  const direction = sortOrder === 'desc' ? -1 : 1;

  const filtered = nodes.filter((node) => {
    if (!node || typeof node !== 'object') {
      return false;
    }
    if (statusFilter !== 'all' && node.status !== statusFilter) {
      return false;
    }
    if (tierFilter !== 'all' && node.tier !== tierFilter) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = `${node.id} ${node.label} ${node.owner}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  return filtered.slice().sort((left, right) => {
    const primary = compareNodeField(left, right, sortBy) * direction;
    if (primary !== 0) {
      return primary;
    }
    return String(left.id).localeCompare(String(right.id));
  });
}
