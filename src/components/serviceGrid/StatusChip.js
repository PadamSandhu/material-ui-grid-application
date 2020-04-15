import React from 'react';
import PropTypes from 'prop-types';
import Chip from '@material-ui/core/Chip';
import { makeStyles } from '@material-ui/core/styles';

const useStyles = makeStyles({
  healthy: {
    backgroundColor: '#e6f4ea',
    color: '#1b5e20',
    fontWeight: 600
  },
  degraded: {
    backgroundColor: '#fff4e5',
    color: '#b25000',
    fontWeight: 600
  },
  critical: {
    backgroundColor: '#fdecea',
    color: '#b71c1c',
    fontWeight: 600
  }
});

export function StatusChip({ status }) {
  const classes = useStyles();
  const normalized =
    status === 'degraded' || status === 'critical' ? status : 'healthy';
  const label = normalized.charAt(0).toUpperCase() + normalized.slice(1);

  return (
    <Chip
      size="small"
      label={label}
      className={classes[normalized]}
      data-testid={`status-chip-${normalized}`}
    />
  );
}

StatusChip.propTypes = {
  status: PropTypes.string.isRequired
};
