import React, { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import Button from '@material-ui/core/Button';
import Grid from '@material-ui/core/Grid';
import Paper from '@material-ui/core/Paper';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableContainer from '@material-ui/core/TableContainer';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import TableSortLabel from '@material-ui/core/TableSortLabel';
import TextField from '@material-ui/core/TextField';
import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';
import { NODE_STATUSES, NODE_TIERS } from '../../domain/topologyData';
import { filterAndSortNodes } from '../../domain/gridQuery';
import { StatusChip } from './StatusChip';

const COLUMNS = [
  { id: 'label', label: 'Service', numeric: false },
  { id: 'tier', label: 'Tier', numeric: false },
  { id: 'status', label: 'Status', numeric: false },
  { id: 'latencyMs', label: 'Latency (ms)', numeric: true },
  { id: 'rpm', label: 'Throughput (RPM)', numeric: true },
  { id: 'degree', label: 'Links', numeric: true },
  { id: 'owner', label: 'Owner', numeric: false }
];

const useStyles = makeStyles((theme) => ({
  card: {
    padding: theme.spacing(2.5),
    height: '100%'
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    marginBottom: theme.spacing(2)
  },
  filterBar: {
    marginBottom: theme.spacing(2)
  },
  tableWrap: {
    border: '1px solid #d9e2ec',
    borderRadius: theme.shape.borderRadius
  },
  row: {
    cursor: 'pointer'
  },
  serviceName: {
    fontWeight: 600
  },
  serviceId: {
    display: 'block',
    fontSize: '0.75rem',
    fontFamily: 'monospace',
    color: theme.palette.text.secondary
  },
  tierBadge: {
    textTransform: 'capitalize'
  },
  emptyCell: {
    padding: theme.spacing(4),
    textAlign: 'center'
  }
}));

export function ServiceDataGrid({ nodes, selectedNodeId, onSelectNode }) {
  const classes = useStyles();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [tierFilter, setTierFilter] = useState('all');
  const [sortBy, setSortBy] = useState('label');
  const [sortOrder, setSortOrder] = useState('asc');

  const visibleNodes = useMemo(
    () =>
      filterAndSortNodes(nodes, {
        query,
        statusFilter,
        tierFilter,
        sortBy,
        sortOrder
      }),
    [nodes, query, statusFilter, tierFilter, sortBy, sortOrder]
  );

  const handleSort = (columnId) => {
    if (sortBy === columnId) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(columnId);
      setSortOrder('asc');
    }
  };

  const handleResetFilters = () => {
    setQuery('');
    setStatusFilter('all');
    setTierFilter('all');
  };

  const handleRowKeyDown = (event, nodeId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectNode(nodeId);
    }
  };

  const hasActiveFilters =
    Boolean(query.trim()) || statusFilter !== 'all' || tierFilter !== 'all';

  return (
    <Paper className={classes.card} elevation={1}>
      <div className={classes.headerRow}>
        <Typography variant="h6" component="h2">
          Service Inventory Grid
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Showing {visibleNodes.length} of {nodes.length} services
        </Typography>
      </div>

      <Grid container spacing={2} className={classes.filterBar}>
        <Grid item xs={12} sm={6}>
          <TextField
            id="grid-search-input"
            label="Search services"
            placeholder="Filter by name, ID, or owner"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            variant="outlined"
            size="small"
            fullWidth
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <TextField
            id="grid-status-filter"
            select
            SelectProps={{ native: true }}
            label="Status filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            variant="outlined"
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
          >
            <option value="all">All statuses</option>
            {NODE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={6} sm={3}>
          <TextField
            id="grid-tier-filter"
            select
            SelectProps={{ native: true }}
            label="Tier filter"
            value={tierFilter}
            onChange={(event) => setTierFilter(event.target.value)}
            variant="outlined"
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
          >
            <option value="all">All tiers</option>
            {NODE_TIERS.map((tier) => (
              <option key={tier} value={tier}>
                {tier.charAt(0).toUpperCase() + tier.slice(1)}
              </option>
            ))}
          </TextField>
        </Grid>
      </Grid>

      <TableContainer className={classes.tableWrap}>
        <Table size="small" aria-label="Service topology data grid">
          <TableHead>
            <TableRow>
              {COLUMNS.map((column) => (
                <TableCell
                  key={column.id}
                  align={column.numeric ? 'right' : 'left'}
                  sortDirection={sortBy === column.id ? sortOrder : false}
                >
                  <TableSortLabel
                    active={sortBy === column.id}
                    direction={sortBy === column.id ? sortOrder : 'asc'}
                    onClick={() => handleSort(column.id)}
                  >
                    {column.label}
                  </TableSortLabel>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {visibleNodes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={COLUMNS.length} className={classes.emptyCell}>
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    No services match the active filters.
                  </Typography>
                  {hasActiveFilters && (
                    <Button
                      size="small"
                      color="primary"
                      variant="outlined"
                      onClick={handleResetFilters}
                    >
                      Clear filters
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              visibleNodes.map((node) => {
                const isSelected = node.id === selectedNodeId;
                return (
                  <TableRow
                    key={node.id}
                    hover
                    selected={isSelected}
                    className={classes.row}
                    tabIndex={0}
                    aria-selected={isSelected}
                    data-testid={`grid-row-${node.id}`}
                    data-selected={isSelected ? 'true' : 'false'}
                    onClick={() => onSelectNode(node.id)}
                    onKeyDown={(event) => handleRowKeyDown(event, node.id)}
                  >
                    <TableCell>
                      <span className={classes.serviceName}>{node.label}</span>
                      <span className={classes.serviceId}>{node.id}</span>
                    </TableCell>
                    <TableCell className={classes.tierBadge}>
                      {node.tier}
                    </TableCell>
                    <TableCell>
                      <StatusChip status={node.status} />
                    </TableCell>
                    <TableCell align="right">{node.latencyMs}</TableCell>
                    <TableCell align="right">
                      {node.rpm.toLocaleString()}
                    </TableCell>
                    <TableCell align="right">{node.degree}</TableCell>
                    <TableCell>{node.owner}</TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}

ServiceDataGrid.propTypes = {
  nodes: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      tier: PropTypes.string.isRequired,
      status: PropTypes.string.isRequired,
      latencyMs: PropTypes.number.isRequired,
      rpm: PropTypes.number.isRequired,
      degree: PropTypes.number.isRequired,
      owner: PropTypes.string.isRequired
    })
  ).isRequired,
  selectedNodeId: PropTypes.string,
  onSelectNode: PropTypes.func.isRequired
};

ServiceDataGrid.defaultProps = {
  selectedNodeId: ''
};
