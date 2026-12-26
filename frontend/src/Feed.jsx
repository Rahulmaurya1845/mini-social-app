import { useEffect, useState } from 'react';
import { Stack, Tabs, Tab, Paper, Button, Typography, CircularProgress, Alert, Fab, TextField } from '@mui/material';
import { Add } from '@mui/icons-material';
import { api } from './api';
import CreatePost from './CreatePost.jsx';
import PostCard from './PostCard.jsx';

export default function Feed({ user }) {
  const [query, setQuery] = useState({ sort: 'latest', page: 1, search: '' });
  const [posts, setPosts] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [term, setTerm] = useState('');

  // wait until typing stops before searching
  useEffect(() => {
    const timer = setTimeout(() => setQuery(q => q.search === term.trim() ? q : { ...q, search: term.trim(), page: 1 }), 400);
    return () => clearTimeout(timer);
  }, [term]);

  useEffect(() => {
    let ignore = false;
    setLoading(true); setError('');
    api(`/api/posts?sort=${query.sort}&page=${query.page}&search=${encodeURIComponent(query.search)}`)
      .then(data => {
        if (ignore) return;
        setPosts(old => query.page === 1 ? data.posts
          : [...old, ...data.posts.filter(p => !old.some(o => o._id === p._id))]);
        setHasMore(data.hasMore);
      })
      .catch(err => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => { ignore = true; };
  }, [query]);

  const update = next => setPosts(all => all.map(p => p._id === next._id ? next : p));
  const changeSort = (e, sort) => { setPosts([]); setHasMore(false); setQuery({ ...query, sort, page: 1 }); };

  return (
    <Stack spacing={2} pb={8}>
      <TextField size="small" placeholder="Search posts or usernames" value={term} onChange={e => setTerm(e.target.value)} />
      <CreatePost onCreated={p => setPosts(all => [p, ...all])} />
      <Paper>
        <Tabs value={query.sort} onChange={changeSort} variant="fullWidth">
          <Tab value="latest" label="All Posts" />
          <Tab value="liked" label="Most Liked" />
          <Tab value="commented" label="Most Commented" />
        </Tabs>
      </Paper>
      {posts.map(p => <PostCard key={p._id} post={p} user={user} onChange={update}
        onDelete={id => setPosts(all => all.filter(x => x._id !== id))} />)}
      {loading && <CircularProgress sx={{ alignSelf: 'center' }} />}
      {error && <Alert severity="error" action={<Button onClick={() => setQuery({ ...query })}>Retry</Button>}>{error}</Alert>}
      {!loading && !error && posts.length === 0 && <Typography textAlign="center">No posts found.</Typography>}
      {!loading && !error && hasMore && <Button onClick={() => setQuery({ ...query, page: query.page + 1 })}>Load more</Button>}
      <Fab color="primary" aria-label="New post" sx={{ position: 'fixed', right: 20, bottom: 20 }}
        onClick={() => document.getElementById('create').scrollIntoView({ behavior: 'smooth', block: 'center' })}><Add /></Fab>
    </Stack>
  );
}
