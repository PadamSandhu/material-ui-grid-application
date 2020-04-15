import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import Paper from '@material-ui/core/Paper';
import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';
import { computeForceLayout } from './forceLayout';

const STATUS_COLORS = {
  healthy: '#2e7d32',
  degraded: '#ed6c02',
  critical: '#c62828'
};

const useStyles = makeStyles((theme) => ({
  card: {
    padding: theme.spacing(2.5),
    height: '100%',
    display: 'flex',
    flexDirection: 'column'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    marginBottom: theme.spacing(1.5),
    gap: theme.spacing(1)
  },
  legend: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap'
  },
  legendItem: {
    display: 'inline-flex',
    alignItems: 'center',
    marginLeft: theme.spacing(1.5),
    fontSize: '0.78rem',
    color: theme.palette.text.secondary
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: '50%',
    display: 'inline-block',
    marginRight: theme.spacing(0.75)
  },
  canvasFrame: {
    backgroundColor: '#f8fafc',
    border: '1px solid #d9e2ec',
    borderRadius: theme.shape.borderRadius,
    overflow: 'hidden',
    flexGrow: 1
  },
  svg: {
    display: 'block',
    width: '100%',
    height: 'auto'
  },
  nodeGroup: {
    cursor: 'pointer',
    outline: 'none'
  }
}));

export function ForceTopologyGraph({
  topology,
  selectedNodeId,
  onSelectNode,
  width = 680,
  height = 400
}) {
  const classes = useStyles();

  const layout = useMemo(
    () => computeForceLayout(topology, { width, height }),
    [topology, width, height]
  );

  const connectedNodeIds = useMemo(() => {
    const ids = new Set();
    if (!selectedNodeId) {
      return ids;
    }
    ids.add(selectedNodeId);
    layout.links.forEach((link) => {
      if (link.sourceId === selectedNodeId) {
        ids.add(link.targetId);
      } else if (link.targetId === selectedNodeId) {
        ids.add(link.sourceId);
      }
    });
    return ids;
  }, [layout.links, selectedNodeId]);

  const handleNodeKeyDown = (event, nodeId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectNode(nodeId);
    }
  };

  return (
    <Paper className={classes.card} elevation={1}>
      <div className={classes.header}>
        <div>
          <Typography variant="h6" component="h2">
            Dependency Force Topology
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Click a node or table row to inspect blast radius and coupling
          </Typography>
        </div>
        <div className={classes.legend} aria-label="Status color legend">
          {Object.keys(STATUS_COLORS).map((statusKey) => (
            <span key={statusKey} className={classes.legendItem}>
              <span
                className={classes.legendDot}
                style={{ backgroundColor: STATUS_COLORS[statusKey] }}
              />
              {statusKey.charAt(0).toUpperCase() + statusKey.slice(1)}
            </span>
          ))}
        </div>
      </div>

      <div className={classes.canvasFrame}>
        <svg
          className={classes.svg}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          role="img"
          aria-label="Service dependency topology graph"
        >
          <defs>
            <marker
              id="topology-arrow"
              viewBox="0 0 10 10"
              refX="22"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#829ab1" />
            </marker>
            <marker
              id="topology-arrow-active"
              viewBox="0 0 10 10"
              refX="22"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#102a43" />
            </marker>
          </defs>

          <g>
            {layout.links.map((link) => {
              const isHighlighted =
                Boolean(selectedNodeId) &&
                (link.sourceId === selectedNodeId ||
                  link.targetId === selectedNodeId);
              const isDimmed = Boolean(selectedNodeId) && !isHighlighted;
              return (
                <line
                  key={link.id}
                  data-testid={`graph-link-${link.id}`}
                  data-active={isHighlighted ? 'true' : 'false'}
                  x1={link.x1}
                  y1={link.y1}
                  x2={link.x2}
                  y2={link.y2}
                  stroke={isHighlighted ? '#102a43' : '#9fb3c8'}
                  strokeWidth={isHighlighted ? 2.4 : 1.4}
                  strokeOpacity={isDimmed ? 0.3 : 0.85}
                  markerEnd={
                    isHighlighted
                      ? 'url(#topology-arrow-active)'
                      : 'url(#topology-arrow)'
                  }
                />
              );
            })}
          </g>

          <g>
            {layout.nodes.map((node) => {
              const isSelected = node.id === selectedNodeId;
              const isNeighbor =
                !selectedNodeId || connectedNodeIds.has(node.id);
              const fill = STATUS_COLORS[node.status] || STATUS_COLORS.healthy;

              return (
                <g
                  key={node.id}
                  className={classes.nodeGroup}
                  role="button"
                  tabIndex={0}
                  aria-label={`${node.label} (${node.status})`}
                  aria-pressed={isSelected}
                  data-testid={`graph-node-${node.id}`}
                  data-selected={isSelected ? 'true' : 'false'}
                  opacity={isNeighbor ? 1 : 0.42}
                  onClick={() => onSelectNode(node.id)}
                  onKeyDown={(event) => handleNodeKeyDown(event, node.id)}
                >
                  {isSelected && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={21}
                      fill="none"
                      stroke="#102a43"
                      strokeWidth={2.5}
                      strokeDasharray="4 2"
                    />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={14}
                    fill={fill}
                    stroke="#ffffff"
                    strokeWidth={2.5}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="700"
                    fill="#ffffff"
                  >
                    {node.tier.slice(0, 2).toUpperCase()}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 29}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={isSelected ? '700' : '500'}
                    fill="#102a43"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </Paper>
  );
}

ForceTopologyGraph.propTypes = {
  topology: PropTypes.shape({
    nodes: PropTypes.array.isRequired,
    links: PropTypes.array.isRequired
  }).isRequired,
  selectedNodeId: PropTypes.string,
  onSelectNode: PropTypes.func.isRequired,
  width: PropTypes.number,
  height: PropTypes.number
};

ForceTopologyGraph.defaultProps = {
  selectedNodeId: '',
  width: 680,
  height: 400
};
