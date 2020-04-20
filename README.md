# Material-UI Service Topology Grid

Combines a table, implemented with Material-UI v4, displaying services and allowing various searches and other manipulations, with a graph of dependent services, implemented using d3-force. The latter is stepped 160 times on each render to ensure consistent positioning of nodes, both normally and under Jest. Each part of the display is separately wrapped in an ErrorBoundary.

## Quick Start

```bash
npm install
npm test
npm run build
npm start
```

## Scripts

| Script | Command |
| --- | --- |
| `npm start` | `webpack-dev-server --mode development --open` |
| `npm run build` | `webpack --mode production` |
| `npm test` | `jest --runInBand` |
| `npm run test:watch` | `jest --watch` |

## License

MIT
