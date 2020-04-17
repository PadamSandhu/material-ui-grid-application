import React, { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import Button from '@material-ui/core/Button';
import Grid from '@material-ui/core/Grid';
import Paper from '@material-ui/core/Paper';
import TextField from '@material-ui/core/TextField';
import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';
import { NODE_STATUSES, NODE_TIERS } from '../../domain/topologyData';
import { DEFAULT_FORM_VALUES, validateNodeForm } from '../../domain/validation';

const useStyles = makeStyles((theme) => ({
  card: {
    padding: theme.spacing(2.5),
    height: '100%'
  },
  subtitle: {
    marginBottom: theme.spacing(2)
  },
  buttonRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginTop: theme.spacing(2)
  },
  resetButton: {
    marginRight: theme.spacing(1.5)
  }
}));

export function NodeCreationForm({ existingNodes, onAddNode }) {
  const classes = useStyles();
  const [values, setValues] = useState(DEFAULT_FORM_VALUES);
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const validation = useMemo(
    () => validateNodeForm(values, existingNodes),
    [values, existingNodes]
  );

  const getFieldError = (fieldName) => {
    if (!submitAttempted && !touched[fieldName]) {
      return '';
    }
    return validation.errors[fieldName] || '';
  };

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFieldBlur = (event) => {
    const { name } = event.target;
    setTouched((prev) => ({
      ...prev,
      [name]: true
    }));
  };

  const handleReset = () => {
    setValues(DEFAULT_FORM_VALUES);
    setTouched({});
    setSubmitAttempted(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitAttempted(true);

    const currentValidation = validateNodeForm(values, existingNodes);
    if (!currentValidation.isValid) {
      return;
    }

    onAddNode(currentValidation.normalizedValues);
    handleReset();
  };

  const idError = getFieldError('id');
  const labelError = getFieldError('label');
  const tierError = getFieldError('tier');
  const statusError = getFieldError('status');
  const ownerError = getFieldError('owner');
  const latencyError = getFieldError('latencyMs');
  const rpmError = getFieldError('rpm');
  const dependencyError = getFieldError('dependsOn');

  return (
    <Paper className={classes.card} elevation={1}>
      <Typography variant="h6" component="h2">
        Register Service Node
      </Typography>
      <Typography
        variant="body2"
        color="textSecondary"
        className={classes.subtitle}
      >
        Add a validated node and optional dependency edge to the topology
      </Typography>

      <form
        aria-label="Register service node form"
        noValidate
        onSubmit={handleSubmit}
      >
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              id="node-id-input"
              name="id"
              label="Service ID"
              placeholder="payment-webhook"
              value={values.id}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
              error={Boolean(idError)}
              helperText={idError}
              variant="outlined"
              size="small"
              required
              fullWidth
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              id="node-label-input"
              name="label"
              label="Display name"
              placeholder="Payment Webhook"
              value={values.label}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
              error={Boolean(labelError)}
              helperText={labelError}
              variant="outlined"
              size="small"
              required
              fullWidth
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              id="node-tier-select"
              name="tier"
              select
              SelectProps={{ native: true }}
              label="Tier"
              value={values.tier}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
              error={Boolean(tierError)}
              helperText={tierError}
              variant="outlined"
              size="small"
              fullWidth
              InputLabelProps={{ shrink: true }}
            >
              {NODE_TIERS.map((tierOption) => (
                <option key={tierOption} value={tierOption}>
                  {tierOption.charAt(0).toUpperCase() + tierOption.slice(1)}
                </option>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              id="node-status-select"
              name="status"
              select
              SelectProps={{ native: true }}
              label="Operational status"
              value={values.status}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
              error={Boolean(statusError)}
              helperText={statusError}
              variant="outlined"
              size="small"
              fullWidth
              InputLabelProps={{ shrink: true }}
            >
              {NODE_STATUSES.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption.charAt(0).toUpperCase() + statusOption.slice(1)}
                </option>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12}>
            <TextField
              id="node-owner-input"
              name="owner"
              label="Owner team"
              placeholder="payments"
              value={values.owner}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
              error={Boolean(ownerError)}
              helperText={ownerError}
              variant="outlined"
              size="small"
              required
              fullWidth
            />
          </Grid>

          <Grid item xs={6}>
            <TextField
              id="node-latency-input"
              name="latencyMs"
              label="Latency (ms)"
              type="number"
              value={values.latencyMs}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
              error={Boolean(latencyError)}
              helperText={latencyError}
              variant="outlined"
              size="small"
              required
              fullWidth
            />
          </Grid>

          <Grid item xs={6}>
            <TextField
              id="node-rpm-input"
              name="rpm"
              label="Throughput (RPM)"
              type="number"
              value={values.rpm}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
              error={Boolean(rpmError)}
              helperText={rpmError}
              variant="outlined"
              size="small"
              required
              fullWidth
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              id="node-dependency-select"
              name="dependsOn"
              select
              SelectProps={{ native: true }}
              label="Downstream dependency"
              value={values.dependsOn}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
              error={Boolean(dependencyError)}
              helperText={dependencyError}
              variant="outlined"
              size="small"
              fullWidth
              InputLabelProps={{ shrink: true }}
            >
              <option value="">None (standalone)</option>
              {existingNodes.map((node) => (
                <option key={node.id} value={node.id}>
                  {node.label} ({node.id})
                </option>
              ))}
            </TextField>
          </Grid>
        </Grid>

        <div className={classes.buttonRow}>
          <Button
            type="button"
            variant="outlined"
            onClick={handleReset}
            className={classes.resetButton}
          >
            Reset
          </Button>
          <Button type="submit" variant="contained" color="primary">
            Register service
          </Button>
        </div>
      </form>
    </Paper>
  );
}

NodeCreationForm.propTypes = {
  existingNodes: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired
    })
  ).isRequired,
  onAddNode: PropTypes.func.isRequired
};
