import * as MuiStyles from '@material-ui/core/styles';

const buildTheme = MuiStyles.createTheme || MuiStyles.createMuiTheme;

export const appTheme = buildTheme({
  palette: {
    primary: {
      main: '#102a43',
      light: '#243b53',
      dark: '#0a1c2e'
    },
    secondary: {
      main: '#b71c1c'
    },
    background: {
      default: '#f0f4f8',
      paper: '#ffffff'
    },
    text: {
      primary: '#102a43',
      secondary: '#486581'
    }
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif'
    ].join(','),
    h6: {
      fontWeight: 700,
      fontSize: '1.05rem'
    }
  },
  shape: {
    borderRadius: 6
  }
});
