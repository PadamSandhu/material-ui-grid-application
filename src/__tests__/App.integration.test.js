import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { ThemeProvider } from '@material-ui/core/styles';
import { appTheme } from '../theme';
import { App } from '../App';

function renderWorkspace() {
  return render(
    <ThemeProvider theme={appTheme}>
      <App />
    </ThemeProvider>
  );
}

describe('App workspace integration', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  test('synchronizes node selection bidirectionally between data grid, force graph, and inspector', () => {
    renderWorkspace();

    expect(screen.getByTestId('inspector-node-title')).toHaveTextContent(
      'API Gateway'
    );
    expect(screen.getByTestId('grid-row-api-gateway')).toHaveAttribute(
      'data-selected',
      'true'
    );
    expect(screen.getByTestId('graph-node-api-gateway')).toHaveAttribute(
      'data-selected',
      'true'
    );

    fireEvent.click(screen.getByTestId('grid-row-billing-engine'));

    expect(screen.getByTestId('inspector-node-title')).toHaveTextContent(
      'Billing Engine'
    );
    expect(screen.getByTestId('graph-node-billing-engine')).toHaveAttribute(
      'data-selected',
      'true'
    );
    expect(
      screen.getByTestId('graph-link-billing-engine->ledger-db')
    ).toHaveAttribute('data-active', 'true');
    expect(
      screen.getByTestId('graph-link-auth-service->session-cache')
    ).toHaveAttribute('data-active', 'false');

    fireEvent.click(screen.getByTestId('graph-node-fraud-scorer'));

    expect(screen.getByTestId('grid-row-fraud-scorer')).toHaveAttribute(
      'data-selected',
      'true'
    );
    expect(screen.getByTestId('inspector-node-title')).toHaveTextContent(
      'Fraud Scorer'
    );
  });

  test('filters and sorts rows inside the Material-UI service inventory grid', () => {
    renderWorkspace();

    const searchInput = screen.getByLabelText(/search services/i);
    fireEvent.change(searchInput, { target: { value: 'payments' } });

    expect(screen.getByTestId('grid-row-billing-engine')).toBeInTheDocument();
    expect(screen.getByTestId('grid-row-ledger-db')).toBeInTheDocument();
    expect(
      screen.queryByTestId('grid-row-api-gateway')
    ).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: '' } });

    const statusSelect = screen.getByLabelText(/status filter/i);
    fireEvent.change(statusSelect, { target: { value: 'critical' } });
    expect(screen.getByTestId('grid-row-fraud-scorer')).toBeInTheDocument();
    expect(
      screen.queryByTestId('grid-row-billing-engine')
    ).not.toBeInTheDocument();

    fireEvent.change(statusSelect, { target: { value: 'all' } });

    const latencySortButton = screen.getByRole('button', {
      name: /latency \(ms\)/i
    });
    fireEvent.click(latencySortButton);
    fireEvent.click(latencySortButton);

    const table = screen.getByRole('table', {
      name: /service topology data grid/i
    });
    const bodyRows = within(table).getAllByRole('row').slice(1);
    expect(bodyRows[0]).toHaveAttribute(
      'data-testid',
      'grid-row-fraud-scorer'
    );
  });

  test('validates form inputs and registers a new service node with graph edge', () => {
    renderWorkspace();

    const registerButton = screen.getByRole('button', {
      name: /register service/i
    });
    fireEvent.click(registerButton);

    expect(screen.getByText(/service id is required/i)).toBeInTheDocument();
    expect(screen.getByText(/display name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/owner team is required/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/service id/i), {
      target: { value: 'cache-proxy' }
    });
    fireEvent.change(screen.getByLabelText(/display name/i), {
      target: { value: 'Cache Proxy' }
    });
    fireEvent.change(screen.getByLabelText(/^tier$/i), {
      target: { value: 'gateway' }
    });
    fireEvent.change(screen.getByLabelText(/operational status/i), {
      target: { value: 'degraded' }
    });
    fireEvent.change(screen.getByLabelText(/owner team/i), {
      target: { value: 'edge-platform' }
    });
    fireEvent.change(screen.getByLabelText(/^latency \(ms\)/i), {
      target: { value: '14' }
    });
    fireEvent.change(screen.getByLabelText(/throughput \(rpm\)/i), {
      target: { value: '2600' }
    });
    fireEvent.change(screen.getByLabelText(/downstream dependency/i), {
      target: { value: 'session-cache' }
    });

    fireEvent.click(registerButton);

    expect(screen.getByTestId('metric-card-services')).toHaveTextContent('9');
    expect(screen.getByTestId('grid-row-cache-proxy')).toHaveAttribute(
      'data-selected',
      'true'
    );
    expect(screen.getByTestId('graph-node-cache-proxy')).toHaveAttribute(
      'data-selected',
      'true'
    );
    expect(
      screen.getByTestId('graph-link-cache-proxy->session-cache')
    ).toHaveAttribute('data-active', 'true');
    expect(screen.getByTestId('inspector-node-title')).toHaveTextContent(
      'Cache Proxy'
    );
  });

  test('isolates telemetry inspector fault and recovers without losing grid state', () => {
    renderWorkspace();

    fireEvent.click(screen.getByTestId('grid-row-order-router'));
    fireEvent.click(screen.getByRole('button', { name: /simulate fault/i }));

    const alertCard = screen.getByRole('alert');
    expect(alertCard).toHaveTextContent('Telemetry Inspector Fault Isolated');
    expect(alertCard).toHaveTextContent('order-router');

    expect(screen.getByTestId('grid-row-order-router')).toBeInTheDocument();
    expect(screen.getByTestId('graph-node-order-router')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /recover panel/i }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByTestId('inspector-node-title')).toHaveTextContent(
      'Order Router'
    );
  });
});
