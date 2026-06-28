import express from 'express';
import multer from 'multer';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';
import { protect } from '../middleware/auth.js';
import imagekit from '../config/imagekit.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Get all published blogs (public)
router.get('/', async (req, res) => {
  try {
    const { category, search, page = 1, limit = 9 } = req.query;
    const query = { isPublished: true };

    if (category && category !== 'All') query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { excerpt: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const total = await Blog.countDocuments(query);
    const blogs = await Blog.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .select('-content');

    res.json({
      success: true,
      blogs,
      total,
      pages: Math.ceil(total / limit),
      currentPage: Number(page)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get single blog by slug (public)
router.get('/:slug', async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug, isPublished: true });
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });

    // Increment views
    blog.views += 1;
    await blog.save();

    const comments = await Comment.find({ blog: blog._id, isApproved: true }).sort({ createdAt: -1 });
    res.json({ success: true, blog, comments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create blog (admin)
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    const { title, excerpt, content, category, tags, isPublished } = req.body;

    let imageData = {};
    if (req.file) {
      const uploaded = await imagekit.upload({
        file: req.file.buffer,
        fileName: req.file.originalname,
        folder: '/blog-images'
      });
      imageData = { url: uploaded.url, fileId: uploaded.fileId };
    }

    const blog = new Blog({
      title,
      excerpt,
      content,
      category,
      tags: tags ? JSON.parse(tags) : [],
      image: imageData,
      isPublished: isPublished === 'true'
    });

    await blog.save();
    res.status(201).json({ success: true, blog, message: 'Blog created successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update blog (admin)
router.put('/:id', protect, upload.single('image'), async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });

    const { title, excerpt, content, category, tags, isPublished } = req.body;

    if (req.file) {
      // Delete old image
      if (blog.image?.fileId) {
        try { await imagekit.deleteFile(blog.image.fileId); } catch {}
      }
      const uploaded = await imagekit.upload({
        file: req.file.buffer,
        fileName: req.file.originalname,
        folder: '/blog-images'
      });
      blog.image = { url: uploaded.url, fileId: uploaded.fileId };
    }

    if (title) {
      blog.title = title;
      blog.slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();
    }
    if (excerpt) blog.excerpt = excerpt;
    if (content) blog.content = content;
    if (category) blog.category = category;
    if (tags) blog.tags = JSON.parse(tags);
    if (isPublished !== undefined) blog.isPublished = isPublished === 'true';

    await blog.save();
    res.json({ success: true, blog, message: 'Blog updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete blog (admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });

    if (blog.image?.fileId) {
      try { await imagekit.deleteFile(blog.image.fileId); } catch {}
    }

    await Comment.deleteMany({ blog: blog._id });
    await blog.deleteOne();
    res.json({ success: true, message: 'Blog deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all blogs (admin - including unpublished)
router.get('/admin/all', protect, async (req, res) => {
  try {
    const blogs = await Blog.find({}).sort({ createdAt: -1 }).select('-content');
    res.json({ success: true, blogs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Toggle publish status
router.patch('/:id/toggle-publish', protect, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    blog.isPublished = !blog.isPublished;
    await blog.save();
    res.json({ success: true, blog, message: `Blog ${blog.isPublished ? 'published' : 'unpublished'}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
