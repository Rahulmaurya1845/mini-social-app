import { useState } from 'react';
import { Card, CardContent, Typography, TextField, Button, IconButton, Box, Alert, Stack } from '@mui/material';
import { PhotoCamera, Send, Close } from '@mui/icons-material';
import { api } from './api';

// Resize in the browser so images stay small in MongoDB
async function compress(file) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = bmp.width * scale;
  canvas.height = bmp.height * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.75);
}

export default function CreatePost({ onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const pick = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try { setImage(await compress(file)); setError(''); }
    catch { setError('Could not read that image. Try a JPG or PNG.'); }
  };
  const post = async () => {
    setBusy(true); setError('');
    try { onCreated(await api('/api/posts', { text, image })); setText(''); setImage(''); }
    catch (err) { setError(err.message); }
    setBusy(false);
  };

  return (
    <Card id="create">
      <CardContent>
        <Typography fontWeight={700} mb={1}>Create Post</Typography>
        <TextField fullWidth multiline minRows={2} placeholder="What's on your mind?" value={text}
          onChange={e => setText(e.target.value)} inputProps={{ maxLength: 1000 }} />
        {image && (
          <Box position="relative" mt={1}>
            <Box component="img" src={image} alt="Preview" width="100%" borderRadius={2} />
            <IconButton aria-label="Remove image" onClick={() => setImage('')}
              sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'white' }}><Close /></IconButton>
          </Box>
        )}
        {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
        <Stack direction="row" justifyContent="space-between" mt={1}>
          <IconButton component="label" color="primary" aria-label="Add image">
            <PhotoCamera /><input hidden type="file" accept="image/*" onChange={pick} />
          </IconButton>
          <Button variant="contained" endIcon={<Send />} onClick={post} disabled={busy || (!text.trim() && !image)}>
            {busy ? 'Posting…' : 'Post'}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
