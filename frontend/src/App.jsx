import { useState } from 'react';
import { AppBar, Toolbar, Typography, Button, Container } from '@mui/material';
import Auth from './Auth.jsx';
import Feed from './Feed.jsx';

export default function App({ mode, toggleMode }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const login = u => { localStorage.setItem('user', JSON.stringify(u)); setUser(u); };
  const logout = () => { localStorage.removeItem('user'); setUser(null); };

  if (!user) return <Auth onLogin={login} />;
  return (
    <>
      <AppBar position="sticky">
        <Toolbar>
          <Typography variant="h6" fontWeight={700} flexGrow={1}>Social</Typography>
          <Typography variant="body2" mr={1}>@{user.username}</Typography>
          <Button color="inherit" onClick={toggleMode}>{mode === 'light' ? 'Dark' : 'Light'}</Button>
          <Button color="inherit" onClick={logout}>Logout</Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="sm" sx={{ py: 2 }}><Feed user={user} /></Container>
    </>
  );
}
