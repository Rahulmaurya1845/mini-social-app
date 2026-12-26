import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { User, Post } from './models.js';

const { MONGO_URI, JWT_SECRET, CLIENT_URL, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET');

const app = express();
app.use(cors({ origin: CLIENT_URL ? CLIENT_URL.split(',').map(u => u.trim().replace(/\/$/, '')) : '*' }));
app.use(express.json({ limit: '3mb' }));

const fail = (res, message, code = 400) => res.status(code).json({ message });
const session = u => ({ username: u.username, token: jwt.sign({ username: u.username }, JWT_SECRET, { expiresIn: '7d' }) });

function auth(req, res, next) {
  try {
    req.user = jwt.verify((req.headers.authorization || '').split(' ')[1], JWT_SECRET);
    next();
  } catch { fail(res, 'Please log in again', 401); }
}

app.get('/', (req, res) => res.json({ status: 'ok' }));

app.post('/api/auth/signup', async (req, res) => {
  const username = String(req.body?.username || '').trim().toLowerCase();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return fail(res, 'Username: 3-20 letters, numbers or _');
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail(res, 'Enter a valid email');
  if (password.length < 6) return fail(res, 'Password needs at least 6 characters');
  const user = await User.create({ username, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
});

app.post('/api/auth/login', async (req, res) => {
  const user = await User.findOne({ email: String(req.body?.email || '').trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(String(req.body?.password || ''), user.password)))
    return fail(res, 'Wrong email or password', 401);
  res.json(session(user));
});

// Public feed with pagination and sorting
app.get('/api/posts', async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = 5;
  const sort = { liked: { likeCount: -1 }, commented: { commentCount: -1 } }[req.query.sort] || {};
  const q = String(req.query.search || '').trim().slice(0, 50).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = q ? { $or: [{ username: new RegExp(q, 'i') }, { text: new RegExp(q, 'i') }] } : {};
  const posts = await Post.aggregate([
    { $match: match },
    { $addFields: { likeCount: { $size: '$likes' }, commentCount: { $size: '$comments' } } },
    { $sort: { ...sort, createdAt: -1 } },
    { $skip: (page - 1) * limit },
    { $limit: limit + 1 }
  ]);
  res.json({ posts: posts.slice(0, limit), hasMore: posts.length > limit });
});

app.post('/api/posts', auth, async (req, res) => {
  const text = String(req.body?.text || '').trim();
  const image = String(req.body?.image || '');
  if (!text && !image) return fail(res, 'Add some text or an image');
  if (image && !/^data:image\/(jpeg|png|webp|gif);base64,/.test(image)) return fail(res, 'Invalid image');
  res.status(201).json(await Post.create({ username: req.user.username, text, image }));
});

// Only the owner can edit or delete
app.patch('/api/posts/:id', auth, async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, username: req.user.username });
  if (!post) return fail(res, 'Post not found', 404);
  post.text = String(req.body?.text || '').trim();
  if (!post.text && !post.image) return fail(res, 'Post cannot be empty');
  res.json(await post.save());
});

app.delete('/api/posts/:id', auth, async (req, res) => {
  const post = await Post.findOneAndDelete({ _id: req.params.id, username: req.user.username });
  post ? res.json({ ok: true }) : fail(res, 'Post not found', 404);
});

// Atomic like / unlike
app.post('/api/posts/:id/like', auth, async (req, res) => {
  const u = req.user.username;
  const post = await Post.findByIdAndUpdate(req.params.id, [{ $set: { likes: {
    $cond: [{ $in: [u, '$likes'] }, { $setDifference: ['$likes', [u]] }, { $concatArrays: ['$likes', [u]] }]
  } } }], { new: true });
  post ? res.json(post) : fail(res, 'Post not found', 404);
});

app.post('/api/posts/:id/comments', auth, async (req, res) => {
  const text = String(req.body?.text || '').trim();
  if (!text || text.length > 300) return fail(res, 'Comment must be 1-300 characters');
  const post = await Post.findByIdAndUpdate(req.params.id,
    { $push: { comments: { username: req.user.username, text } } }, { new: true });
  post ? res.status(201).json(post) : fail(res, 'Post not found', 404);
});

app.use((err, req, res, next) => {
  if (err.code === 11000) return fail(res, 'Username or email already taken', 409);
  if (err.name === 'CastError' || err.name === 'ValidationError') return fail(res, 'Invalid data');
  if (err.status === 413) return fail(res, 'Image is too large', 413);
  console.error(err);
  fail(res, 'Something went wrong', 500);
});

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API running on ${PORT}`));
