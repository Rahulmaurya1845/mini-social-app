import mongoose from 'mongoose';

// Only two collections: users and posts
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
}, { timestamps: true });

const postSchema = new mongoose.Schema({
  username: { type: String, required: true },
  text: { type: String, default: '', maxlength: 1000 },
  image: { type: String, default: '' },
  likes: [String], // usernames
  comments: [{ username: String, text: { type: String, maxlength: 300 }, createdAt: { type: Date, default: Date.now } }]
}, { timestamps: true });
postSchema.index({ createdAt: -1 });

export const User = mongoose.model('User', userSchema);
export const Post = mongoose.model('Post', postSchema);
