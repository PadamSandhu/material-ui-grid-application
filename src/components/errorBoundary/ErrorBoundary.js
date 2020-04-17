import React from 'react';
import PropTypes from 'prop-types';
import Button from '@material-ui/core/Button';
import Paper from '@material-ui/core/Paper';
import Typography from '@material-ui/core/Typography';
import { withStyles } from '@material-ui/core/styles';

const styles = (theme) => ({
  recoveryCard: {
    padding: theme.spacing(3),
    height: '100%',
    border: '1px solid #f5c6cb',
    borderLeft: '4px solid #c62828',
    backgroundColor: '#fffafa',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between'
  },
  errorMessage: {
    fontFamily: 'monospace',
    fontSize: '0.82rem',
    backgroundColor: '#fdecea',
    color: '#8b0000',
    padding: theme.spacing(1.25),
    borderRadius: theme.shape.borderRadius,
    marginTop: theme.spacing(1.5),
    marginBottom: theme.spacing(2),
    wordBreak: 'break-word'
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-start'
  }
});

function haveResetKeysChanged(prevKeys, nextKeys) {
  if (!Array.isArray(prevKeys) || !Array.isArray(nextKeys)) {
    return false;
  }
  if (prevKeys.length !== nextKeys.length) {
    return true;
  }
  for (let index = 0; index < nextKeys.length; index += 1) {
    if (!Object.is(prevKeys[index], nextKeys[index])) {
      return true;
    }
  }
  return false;
}

class ErrorBoundaryBase extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
    this.handleRecover = this.handleRecover.bind(this);
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error, errorInfo) {
    if (typeof this.props.onError === 'function') {
      this.props.onError(error, errorInfo);
    }
  }

  componentDidUpdate(prevProps) {
    if (
      this.state.hasError &&
      haveResetKeysChanged(prevProps.resetKeys, this.props.resetKeys)
    ) {
      this.setState({
        hasError: false,
        error: null
      });
    }
  }

  handleRecover() {
    if (typeof this.props.onReset === 'function') {
      this.props.onReset();
    }
    this.setState({
      hasError: false,
      error: null
    });
  }

  render() {
    const { children, classes, panelTitle } = this.props;
    const { hasError, error } = this.state;

    if (!hasError) {
      return children;
    }

    const detail =
      error && typeof error.message === 'string' && error.message.trim()
        ? error.message
        : 'Unexpected rendering failure.';

    return (
      <Paper
        elevation={1}
        role="alert"
        data-testid="error-boundary-card"
        className={classes.recoveryCard}
      >
        <div>
          <Typography variant="h6" component="h2" gutterBottom>
            {panelTitle} Fault Isolated
          </Typography>
          <Typography variant="body2" color="textSecondary">
            This module encountered a runtime failure. Sibling grid panels and
            topology state remain active.
          </Typography>
          <div className={classes.errorMessage}>{detail}</div>
        </div>
        <div className={classes.actions}>
          <Button
            variant="contained"
            color="primary"
            size="small"
            onClick={this.handleRecover}
          >
            Recover panel
          </Button>
        </div>
      </Paper>
    );
  }
}

ErrorBoundaryBase.propTypes = {
  children: PropTypes.node.isRequired,
  classes: PropTypes.object.isRequired,
  panelTitle: PropTypes.string,
  onReset: PropTypes.func,
  onError: PropTypes.func,
  resetKeys: PropTypes.array
};

ErrorBoundaryBase.defaultProps = {
  panelTitle: 'Panel',
  onReset: undefined,
  onError: undefined,
  resetKeys: undefined
};

export const ErrorBoundary = withStyles(styles)(ErrorBoundaryBase);
