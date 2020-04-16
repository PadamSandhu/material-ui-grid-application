import React from 'react';
import PropTypes from 'prop-types';
import Grid from '@material-ui/core/Grid';
import Paper from '@material-ui/core/Paper';
import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';

const useStyles = makeStyles((theme) => ({
  metricCard: {
    padding: theme.spacing(2),
    height: '100%',
    borderLeft: `4px solid ${theme.palette.primary.main}`
  },
  warningBorder: {
    borderLeftColor: '#ed6c02'
  },
  criticalBorder: {
    borderLeftColor: '#c62828'
  },
  label: {
    fontSize: '0.78rem',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: theme.palette.text.secondary
  },
  value: {
    fontWeight: 700,
    marginTop: theme.spacing(0.5),
    marginBottom: theme.spacing(0.25)
  }
}));

export function SummaryMetricsBar({ metrics }) {
  const classes = useStyles();

  const alertClass =
    metrics.criticalCount > 0
      ? classes.criticalBorder
      : metrics.degradedCount > 0
      ? classes.warningBorder
      : '';

  const items = [
    {
      id: 'services',
      label: 'Registered Services',
      value: String(metrics.totalNodes),
      caption: `${metrics.healthyCount} healthy nodes`,
      extraClass: ''
    },
    {
      id: 'links',
      label: 'Dependency Edges',
      value: String(metrics.totalLinks),
      caption: 'Active directed couplings',
      extraClass: ''
    },
    {
      id: 'alerts',
      label: 'Attention Required',
      value: String(metrics.attentionCount),
      caption: `${metrics.criticalCount} critical, ${metrics.degradedCount} degraded`,
      extraClass: alertClass
    },
    {
      id: 'latency',
      label: 'Average Latency',
      value: `${metrics.avgLatencyMs} ms`,
      caption: `${metrics.totalRpm.toLocaleString()} aggregate RPM`,
      extraClass: ''
    }
  ];

  return (
    <Grid container spacing={2}>
      {items.map((item) => (
        <Grid item xs={12} sm={6} md={3} key={item.id}>
          <Paper
            elevation={1}
            className={`${classes.metricCard} ${item.extraClass}`.trim()}
            data-testid={`metric-card-${item.id}`}
          >
            <Typography className={classes.label}>{item.label}</Typography>
            <Typography variant="h5" component="p" className={classes.value}>
              {item.value}
            </Typography>
            <Typography variant="caption" color="textSecondary">
              {item.caption}
            </Typography>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
}

SummaryMetricsBar.propTypes = {
  metrics: PropTypes.shape({
    totalNodes: PropTypes.number.isRequired,
    totalLinks: PropTypes.number.isRequired,
    healthyCount: PropTypes.number.isRequired,
    degradedCount: PropTypes.number.isRequired,
    criticalCount: PropTypes.number.isRequired,
    attentionCount: PropTypes.number.isRequired,
    avgLatencyMs: PropTypes.number.isRequired,
    totalRpm: PropTypes.number.isRequired
  }).isRequired
};
