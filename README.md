# Material-UI Service Topology Grid

A searchable table of services, using Material-UI v4, is combined with a `d3-force` graph of their dependencies. The force layout is advanced 160 iterations at once when rendering the component, to remove any non-determinism from the nodes' positions, for example when testing with Jest.

![Material-UI topology grid, deterministic d3-force layout, and error boundaries](docs/architecture.svg)

Both the table and the graph are wrapped in React `ErrorBoundaries`, to prevent errors, for example invalid links, in one affecting the other. Dependencies can be installed and tests run with Jest, or the app started under `webpack-dev-server`:

```bash
npm install
npm test
npm start
```

Production bundles build with `npm run build`.
