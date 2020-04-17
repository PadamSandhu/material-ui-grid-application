import React, { useMemo, useState } from 'react';
import AppBar from '@material-ui/core/AppBar';
import Button from '@material-ui/core/Button';
import Container from '@material-ui/core/Container';
import Grid from '@material-ui/core/Grid';
import Toolbar from '@material-ui/core/Toolbar';
import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';
import {
  INITIAL_TOPOLOGY,
  appendTopologyNode,
  computeTopologyMetrics,
  normalizeTopology,
  updateNodeStatus
} from './domain/topologyData';
import { ForceTopologyGraph } from './components/forceGraph';
import { ServiceDataGrid } from './components/serviceGrid';
import { NodeCreationForm } from './components/nodeForm';
import { NodeInspectorCard } from './components/inspector/NodeInspectorCard';
import { SummaryMetricsBar } from './components/layout/SummaryMetricsBar';
import { ErrorBoundary } from './components/errorBoundary';
import './App.css';

const useStyles = makeStyles((theme) => ({
  root: {
    minHeight: '100vh',
    paddingBottom: theme.spacing(5)
  },
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    flexWrap: 'wrap'
  },
  brandTitle: {
    fontWeight: 700,
    letterSpacing: '0.01em'
  },
  resetBtn: {
    color: '#ffffff',
    borderColor: 'rgba(255, 255, 255, 0.45)'
  },
  mainContainer: {
    marginTop: theme.spacing(3)
  },
  sectionRow: {
    marginTop: theme.spacing(1)
  }
}));

export function App() {
  const classes = useStyles();
  const [topology, setTopology] = useState(() =>
    normalizeTopology(INITIAL_TOPOLOGY)
  );
  const [selectedNodeId, setSelectedNodeId] = useState('api-gateway');
  const [inspectorFault, setInspectorFault] = useState(false);

  const metrics = useMemo(() => computeTopologyMetrics(topology), [topology]);

  const nodeLookup = useMemo(
    () => new Map(topology.nodes.map((node) => [node.id, node])),
    [topology.nodes]
  );

  const selectedNode =
    nodeLookup.get(selectedNodeId) || topology.nodes[0] || null;
  const activeNodeId = selectedNode ? selectedNode.id : '';

  const handleSelectNode = (nodeId) => {
    setSelectedNodeId(nodeId);
  };

  const handleAddNode = (validatedPayload) => {
    setTopology((prev) => appendTopologyNode(prev, validatedPayload));
    setSelectedNodeId(validatedPayload.id);
  };

  const handleUpdateStatus = (nodeId, nextStatus) => {
    setTopology((prev) => updateNodeStatus(prev, nodeId, nextStatus));
  };

  const handleResetWorkspace = () => {
    setTopology(normalizeTopology(INITIAL_TOPOLOGY));
    setSelectedNodeId('api-gateway');
    setInspectorFault(false);
  };

  return (
    <div className={classes.root}>
      <AppBar position="static" elevation={1}>
        <Toolbar className={classes.toolbar}>
          <Typography variant="h6" component="h1" className={classes.brandTitle}>
            Service Topology &amp; Grid Console
          </Typography>
          <Button
            size="small"
            variant="outlined"
            className={classes.resetBtn}
            onClick={handleResetWorkspace}
          >
            Reset topology
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" className={classes.mainContainer}>
        <SummaryMetricsBar metrics={metrics} />

        <Grid container spacing={3} className={classes.sectionRow}>
          <Grid item xs={12} md={7}>
            <ErrorBoundary panelTitle="Topology Graph">
              <ForceTopologyGraph
                topology={topology}
                selectedNodeId={activeNodeId}
                onSelectNode={handleSelectNode}
              />
            </ErrorBoundary>
          </Grid>

          <Grid item xs={12} md={5}>
            <ErrorBoundary
              panelTitle="Telemetry Inspector"
              onReset={() => setInspectorFault(false)}
              resetKeys={[activeNodeId]}
            >
              <NodeInspectorCard
                selectedNode={selectedNode}
                nodeLookup={nodeLookup}
                onSelectNode={handleSelectNode}
                onUpdateStatus={handleUpdateStatus}
                simulateFault={inspectorFault}
                onTriggerFault={() => setInspectorFault(true)}
              />
            </ErrorBoundary>
          </Grid>

          <Grid item xs={12} md={8}>
            <ErrorBoundary panelTitle="Service Inventory Grid">
              <ServiceDataGrid
                nodes={topology.nodes}
                selectedNodeId={activeNodeId}
                onSelectNode={handleSelectNode}
              />
            </ErrorBoundary>
          </Grid>

          <Grid item xs={12} md={4}>
            <ErrorBoundary panelTitle="Node Registration">
              <NodeCreationForm
                existingNodes={topology.nodes}
                onAddNode={handleAddNode}
              />
            </ErrorBoundary>
          </Grid>
        </Grid>
      </Container>
    </div>
  );
}

export default App;
