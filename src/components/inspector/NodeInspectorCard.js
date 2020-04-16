import React from 'react';
import PropTypes from 'prop-types';
import Button from '@material-ui/core/Button';
import Chip from '@material-ui/core/Chip';
import Divider from '@material-ui/core/Divider';
import Grid from '@material-ui/core/Grid';
import Paper from '@material-ui/core/Paper';
import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';
import { NODE_STATUSES } from '../../domain/topologyData';
import { StatusChip } from '../serviceGrid/StatusChip';

const useStyles = makeStyles((theme) => ({
  card: {
    padding: theme.spacing(2.5),
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing(1.5)
  },
  monoId: {
    fontFamily: 'monospace',
    fontSize: '0.8rem',
    color: theme.palette.text.secondary
  },
  section: {
    marginTop: theme.spacing(1.5),
    marginBottom: theme.spacing(1.5)
  },
  statLabel: {
    fontSize: '0.75rem',
    color: theme.palette.text.secondary,
    textTransform: 'uppercase'
  },
  statValue: {
    fontWeight: 600,
    textTransform: 'capitalize'
  },
  chipRow: {
    display: 'flex',
    flexWrap: 'wrap',
    marginTop: theme.spacing(0.75)
  },
  neighborChip: {
    marginRight: theme.spacing(0.75),
    marginBottom: theme.spacing(0.75)
  },
  actionsRow: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: theme.spacing(1.5)
  },
  statusButtons: {
    display: 'flex',
    flexWrap: 'wrap'
  },
  statusBtn: {
    marginRight: theme.spacing(0.75),
    marginBottom: theme.spacing(0.5),
    textTransform: 'capitalize'
  }
}));

export function NodeInspectorCard({
  selectedNode,
  nodeLookup,
  onSelectNode,
  onUpdateStatus,
  simulateFault,
  onTriggerFault
}) {
  const classes = useStyles();

  if (simulateFault) {
    const targetId = selectedNode ? selectedNode.id : 'unknown-node';
    throw new Error(`Telemetry stream deserialization failed for ${targetId}.`);
  }

  if (!selectedNode) {
    return (
      <Paper className={classes.card} elevation={1} data-testid="node-inspector">
        <div>
          <Typography variant="h6" component="h2" gutterBottom>
            Node Telemetry Inspector
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Select a service from the topology graph or inventory grid to
            inspect dependencies and live status.
          </Typography>
        </div>
      </Paper>
    );
  }

  const resolveLabel = (id) => {
    const match = nodeLookup.get(id);
    return match ? match.label : id;
  };

  return (
    <Paper className={classes.card} elevation={1} data-testid="node-inspector">
      <div>
        <div className={classes.header}>
          <div>
            <Typography
              variant="h6"
              component="h2"
              data-testid="inspector-node-title"
            >
              {selectedNode.label}
            </Typography>
            <span className={classes.monoId}>{selectedNode.id}</span>
          </div>
          <StatusChip status={selectedNode.status} />
        </div>

        <Divider />

        <Grid container spacing={2} className={classes.section}>
          <Grid item xs={6}>
            <Typography className={classes.statLabel}>Tier</Typography>
            <Typography variant="body2" className={classes.statValue}>
              {selectedNode.tier}
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography className={classes.statLabel}>Owner Team</Typography>
            <Typography variant="body2" className={classes.statValue}>
              {selectedNode.owner}
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography className={classes.statLabel}>P95 Latency</Typography>
            <Typography variant="body2" className={classes.statValue}>
              {selectedNode.latencyMs} ms
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography className={classes.statLabel}>Throughput</Typography>
            <Typography variant="body2" className={classes.statValue}>
              {selectedNode.rpm.toLocaleString()} RPM
            </Typography>
          </Grid>
        </Grid>

        <Divider />

        <div className={classes.section}>
          <Typography className={classes.statLabel}>
            Inbound Callers ({selectedNode.inboundIds.length})
          </Typography>
          <div className={classes.chipRow}>
            {selectedNode.inboundIds.length === 0 ? (
              <Typography variant="caption" color="textSecondary">
                No upstream callers
              </Typography>
            ) : (
              selectedNode.inboundIds.map((callerId) => (
                <Chip
                  key={callerId}
                  size="small"
                  variant="outlined"
                  clickable
                  label={resolveLabel(callerId)}
                  onClick={() => onSelectNode(callerId)}
                  className={classes.neighborChip}
                />
              ))
            )}
          </div>
        </div>

        <div className={classes.section}>
          <Typography className={classes.statLabel}>
            Outbound Dependencies ({selectedNode.outboundIds.length})
          </Typography>
          <div className={classes.chipRow}>
            {selectedNode.outboundIds.length === 0 ? (
              <Typography variant="caption" color="textSecondary">
                No downstream dependencies
              </Typography>
            ) : (
              selectedNode.outboundIds.map((depId) => (
                <Chip
                  key={depId}
                  size="small"
                  variant="outlined"
                  clickable
                  label={resolveLabel(depId)}
                  onClick={() => onSelectNode(depId)}
                  className={classes.neighborChip}
                />
              ))
            )}
          </div>
        </div>
      </div>

      <div>
        <Divider />
        <div className={classes.actionsRow}>
          <div className={classes.statusButtons}>
            {NODE_STATUSES.map((statusOption) => (
              <Button
                key={statusOption}
                size="small"
                variant={
                  selectedNode.status === statusOption
                    ? 'contained'
                    : 'outlined'
                }
                color={
                  selectedNode.status === statusOption ? 'primary' : 'default'
                }
                className={classes.statusBtn}
                onClick={() => onUpdateStatus(selectedNode.id, statusOption)}
              >
                {statusOption}
              </Button>
            ))}
          </div>

          <Button
            size="small"
            color="secondary"
            variant="outlined"
            onClick={onTriggerFault}
          >
            Simulate fault
          </Button>
        </div>
      </div>
    </Paper>
  );
}

NodeInspectorCard.propTypes = {
  selectedNode: PropTypes.shape({
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    tier: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    owner: PropTypes.string.isRequired,
    latencyMs: PropTypes.number.isRequired,
    rpm: PropTypes.number.isRequired,
    inboundIds: PropTypes.arrayOf(PropTypes.string).isRequired,
    outboundIds: PropTypes.arrayOf(PropTypes.string).isRequired
  }),
  nodeLookup: PropTypes.instanceOf(Map).isRequired,
  onSelectNode: PropTypes.func.isRequired,
  onUpdateStatus: PropTypes.func.isRequired,
  simulateFault: PropTypes.bool,
  onTriggerFault: PropTypes.func.isRequired
};

NodeInspectorCard.defaultProps = {
  selectedNode: null,
  simulateFault: false
};
