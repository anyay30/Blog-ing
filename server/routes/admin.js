import express from 'express';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Dashboard stats
router.get('/stats', protect, async (req, res) => {
  try {
    const totalBlogs = await Blog.countDocuments();
    const publishedBlogs = await Blog.countDocuments({ isPublished: true });
    const draftBlogs = await Blog.countDocuments({ isPublished: false });
    const totalComments = await Comment.countDocuments();
    const pendingComments = await Comment.countDocuments({ isApproved: false });

    const viewsAgg = await Blog.aggregate([{ $group: { _id: null, total: { $sum: '$views' } } }]);
    const totalViews = viewsAgg[0]?.total || 0;

    // Recent blogs
    const recentBlogs = await Blog.find().sort({ createdAt: -1 }).limit(5).select('title category isPublished views createdAt');

    // Recent comments
    const recentComments = await Comment.find()
      .populate('blog', 'title')
      .sort({ createdAt: -1 })
      .limit(5);

    // Category breakdown
    const categoryStats = await Blog.aggregate([
      { $match: { isPublished: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Monthly blog counts (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyStats = await Blog.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      success: true,
      stats: {
        totalBlogs,
        publishedBlogs,
        draftBlogs,
        totalComments,
        pendingComments,
        totalViews
      },
      recentBlogs,
      recentComments,
      categoryStats,
      monthlyStats
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
