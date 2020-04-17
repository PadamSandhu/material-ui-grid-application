import React from 'react';
import ReactDOM from 'react-dom';
import CssBaseline from '@material-ui/core/CssBaseline';
import { ThemeProvider } from '@material-ui/core/styles';
import { appTheme } from './theme';
import { App } from './App';

const rootElement = document.getElementById('root');

if (rootElement) {
  ReactDOM.render(
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <App />
    </ThemeProvider>,
    rootElement
  );
}
