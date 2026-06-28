import express from 'express';
import Comment from '../models/Comment.js';
import Blog from '../models/Blog.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Post a comment (public)
router.post('/', async (req, res) => {
  try {
    const { blogId, name, email, content } = req.body;

    const blog = await Blog.findById(blogId);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });

    const comment = new Comment({ blog: blogId, name, email, content });
    await comment.save();
    res.status(201).json({ success: true, comment, message: 'Comment submitted for review' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all comments (admin)
router.get('/admin/all', protect, async (req, res) => {
  try {
    const comments = await Comment.find({}).populate('blog', 'title slug').sort({ createdAt: -1 });
    res.json({ success: true, comments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Approve comment (admin)
router.patch('/:id/approve', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });
    comment.isApproved = !comment.isApproved;
    await comment.save();
    res.json({ success: true, comment, message: `Comment ${comment.isApproved ? 'approved' : 'unapproved'}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete comment (admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });
    await comment.deleteOne();
    res.json({ success: true, message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
