import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import App from './App.jsx';

function Root() {
  const [mode, setMode] = useState(() => localStorage.getItem('mode') || 'light');
  const toggle = () => {
    const next = mode === 'light' ? 'dark' : 'light';
    localStorage.setItem('mode', next);
    setMode(next);
  };
  const theme = createTheme({
  palette: { mode, primary: { main: '#1877f2' }, ...(mode === 'light' && { background: { default: '#f0f4fa' } }) },
  shape: { borderRadius: 12 },
  typography: { button: { textTransform: 'none', fontWeight: 600 } }
});

  return <ThemeProvider theme={theme}><CssBaseline /><App mode={mode} toggleMode={toggle} /></ThemeProvider>;
}

createRoot(document.getElementById('root')).render(<Root />);
