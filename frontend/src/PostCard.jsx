import { useState } from 'react';
import { Card, CardHeader, CardContent, CardActions, Avatar, Typography, Button, TextField, Stack, Box, IconButton } from '@mui/material';
import { Favorite, FavoriteBorder, ChatBubbleOutline, Send, Edit, Delete } from '@mui/icons-material';
import { api } from './api';

export default function PostCard({ post, user, onChange, onDelete }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const liked = post.likes.includes(user.username);

  const [draft, setDraft] = useState(null); // null = not editing
  const mine = post.username === user.username;
  const run = async fn => {
    setBusy(true); setError('');
    try { await fn(); } catch (err) { setError(err.message); }
    setBusy(false);
  };
  const save = () => run(async () => {
    onChange(await api(`/api/posts/${post._id}`, { text: draft }, 'PATCH'));
    setDraft(null);
  });
  const remove = () => window.confirm('Delete this post?') && run(async () => {
    await api(`/api/posts/${post._id}`, null, 'DELETE');
    onDelete(post._id);
  });

  const like = async () => {
    setBusy(true); setError('');
    const likes = liked ? post.likes.filter(n => n !== user.username) : [...post.likes, user.username];
    onChange({ ...post, likes }); // update UI instantly
    try { onChange(await api(`/api/posts/${post._id}/like`, {})); }
    catch (err) { onChange(post); setError(err.message); }
    setBusy(false);
  };
  const comment = async e => {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true); setError('');
    try { onChange(await api(`/api/posts/${post._id}/comments`, { text })); setText(''); }
    catch (err) { setError(err.message); }
    setBusy(false);
  };

  return (
    <Card>
      <CardHeader
        action={mine && <>
          <IconButton aria-label="Edit post" onClick={() => setDraft(post.text)} disabled={busy}><Edit fontSize="small" /></IconButton>
          <IconButton aria-label="Delete post" onClick={remove} disabled={busy}><Delete fontSize="small" /></IconButton>
        </>}
        avatar={<Avatar sx={{ bgcolor: 'primary.main' }}>{post.username[0].toUpperCase()}</Avatar>}
        title={<Typography fontWeight={700}>@{post.username}</Typography>}
        subheader={new Date(post.createdAt).toLocaleString()} />
      {draft !== null && (
        <CardContent sx={{ pt: 0 }}>
          <TextField fullWidth multiline value={draft} onChange={e => setDraft(e.target.value)} inputProps={{ maxLength: 1000 }} />
          <Button onClick={save} disabled={busy}>Save</Button>
          <Button color="inherit" onClick={() => setDraft(null)}>Cancel</Button>
        </CardContent>
      )}
      {draft === null && post.text && <CardContent sx={{ pt: 0 }}><Typography whiteSpace="pre-wrap" sx={{ wordBreak: 'break-word' }}>{post.text}</Typography></CardContent>}
      {post.image && <Box component="img" src={post.image} alt={`Post by ${post.username}`} width="100%" display="block" />}
      {post.likes.length > 0 && (
        <Typography variant="caption" color="text.secondary" display="block" px={2} pt={1}>
          Liked by {post.likes.slice(0, 3).join(', ')}{post.likes.length > 3 && ` and ${post.likes.length - 3} more`}
        </Typography>
      )}
      <CardActions sx={{ justifyContent: 'space-around' }}>
        <Button color={liked ? 'error' : 'inherit'} startIcon={liked ? <Favorite /> : <FavoriteBorder />} onClick={like} disabled={busy}>
          {post.likes.length} Likes
        </Button>
        <Button color="inherit" startIcon={<ChatBubbleOutline />} onClick={() => setOpen(!open)}>
          {post.comments.length} Comments
        </Button>
      </CardActions>
      {error && <Typography color="error" variant="body2" px={2} pb={1}>{error}</Typography>}
      {open && (
        <CardContent sx={{ borderTop: 1, borderColor: 'divider' }}>
          <Stack spacing={1} mb={1}>
            {post.comments.map(c => (
              <Typography key={c._id} variant="body2" sx={{ wordBreak: 'break-word' }}><b>@{c.username}</b> {c.text}</Typography>
            ))}
          </Stack>
          <Stack component="form" direction="row" onSubmit={comment}>
            <TextField fullWidth size="small" placeholder="Write a comment" value={text}
              onChange={e => setText(e.target.value)} inputProps={{ maxLength: 300 }} />
            <IconButton type="submit" color="primary" aria-label="Send comment" disabled={busy || !text.trim()}><Send /></IconButton>
          </Stack>
        </CardContent>
      )}
    </Card>
  );
}
