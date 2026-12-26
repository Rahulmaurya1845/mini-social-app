import { useState } from 'react';
import { Container, Paper, Typography, TextField, Button, Alert, Stack } from '@mui/material';
import { api } from './api';

export default function Auth({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setBusy(true); setError('');
    try { onLogin(await api(`/api/auth/${signup ? 'signup' : 'login'}`, form)); }
    catch (err) { setError(err.message); setBusy(false); }
  };
  const field = (name, label, type = 'text') => (
    <TextField label={label} type={type} required value={form[name]}
      onChange={e => setForm({ ...form, [name]: e.target.value })} />
  );

  return (
    <Container maxWidth="xs" sx={{ pt: 8 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" fontWeight={700} mb={2}>{signup ? 'Create your account' : 'Welcome back'}</Typography>
        <Stack component="form" spacing={2} onSubmit={submit}>
          {error && <Alert severity="error">{error}</Alert>}
          {signup && field('username', 'Username')}
          {field('email', 'Email', 'email')}
          {field('password', 'Password', 'password')}
          <Button type="submit" variant="contained" size="large" disabled={busy}>
            {busy ? 'Please wait…' : signup ? 'Sign up' : 'Log in'}
          </Button>
          <Button onClick={() => { setSignup(!signup); setError(''); }}>
            {signup ? 'I already have an account' : 'Create a new account'}
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}
