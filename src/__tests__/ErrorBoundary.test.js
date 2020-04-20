import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@material-ui/core/styles';
import { appTheme } from '../theme';
import { ErrorBoundary } from '../components/errorBoundary';

function FaultyPanel({ shouldCrash }) {
  if (shouldCrash) {
    throw new Error('Synthetic widget failure');
  }
  return <div data-testid="healthy-panel">Panel operational</div>;
}

function BoundaryHarness() {
  const [crashed, setCrashed] = useState(true);
  const [selectedKey, setSelectedKey] = useState('node-1');

  return (
    <ThemeProvider theme={appTheme}>
      <div>
        <div data-testid="sibling-panel">Sibling remains active</div>
        <button
          type="button"
          onClick={() => {
            setCrashed(false);
            setSelectedKey('node-2');
          }}
        >
          Switch key
        </button>
        <ErrorBoundary
          panelTitle="Metrics Stream"
          onReset={() => setCrashed(false)}
          resetKeys={[selectedKey]}
        >
          <FaultyPanel shouldCrash={crashed} />
        </ErrorBoundary>
      </div>
    </ThemeProvider>
  );
}

describe('ErrorBoundary fault isolation and recovery', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  test('isolates child crashes, keeps siblings mounted, and recovers via button click', () => {
    render(<BoundaryHarness />);

    expect(screen.getByTestId('sibling-panel')).toHaveTextContent(
      'Sibling remains active'
    );
    const alertCard = screen.getByRole('alert');
    expect(alertCard).toHaveTextContent('Metrics Stream Fault Isolated');
    expect(alertCard).toHaveTextContent('Synthetic widget failure');

    fireEvent.click(screen.getByRole('button', { name: /recover panel/i }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByTestId('healthy-panel')).toHaveTextContent(
      'Panel operational'
    );
  });

  test('recovers automatically when resetKeys update', () => {
    render(<BoundaryHarness />);
    expect(screen.getByRole('alert')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /switch key/i }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByTestId('healthy-panel')).toBeInTheDocument();
  });
});
