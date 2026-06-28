import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import api from '../../utils/api';
import './AdminDashboard.css';

const StatCard = ({ icon, label, value, color, sub }) => (
  <div className={`stat-card stat-${color}`}>
    <div className="stat-icon"><i className={`fas ${icon}`}></i></div>
    <div className="stat-info">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  </div>
);

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" />;

  const { stats, recentBlogs, recentComments, categoryStats } = data || {};

  return (
    <div className="admin-dashboard">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's what's happening on your blog.</p>
        </div>
        <Link to="/admin/blogs/new" className="btn btn-primary">
          <i className="fas fa-plus"></i> New Post
        </Link>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard icon="fa-newspaper" label="Total Blogs" value={stats?.totalBlogs || 0} color="purple" sub={`${stats?.publishedBlogs || 0} published`} />
        <StatCard icon="fa-eye" label="Total Views" value={(stats?.totalViews || 0).toLocaleString()} color="blue" />
        <StatCard icon="fa-comments" label="Comments" value={stats?.totalComments || 0} color="green" sub={`${stats?.pendingComments || 0} pending`} />
        <StatCard icon="fa-file-alt" label="Drafts" value={stats?.draftBlogs || 0} color="orange" />
      </div>

      <div className="dashboard-grid">
        {/* Recent blogs */}
        <div className="dash-card">
          <div className="dash-card-header">
            <h2>Recent Posts</h2>
            <Link to="/admin/blogs">View all</Link>
          </div>
          <div className="recent-blogs">
            {recentBlogs?.map(blog => (
              <div key={blog._id} className="recent-blog-row">
                <div className="recent-blog-info">
                  <span className="recent-blog-title">{blog.title}</span>
                  <span className="recent-blog-meta">
                    <span className={`badge ${blog.isPublished ? 'badge-success' : 'badge-muted'}`}>
                      {blog.isPublished ? 'Published' : 'Draft'}
                    </span>
                    <span className="meta-item"><i className="far fa-eye"></i> {blog.views}</span>
                    <span className="meta-item">{format(new Date(blog.createdAt), 'MMM d')}</span>
                  </span>
                </div>
                <Link to={`/admin/blogs/edit/${blog._id}`} className="btn btn-outline btn-sm">
                  Edit
                </Link>
              </div>
            ))}
            {!recentBlogs?.length && <p className="dash-empty">No posts yet. <Link to="/admin/blogs/new">Create one</Link>.</p>}
          </div>
        </div>

        {/* Category breakdown */}
        <div className="dash-card">
          <div className="dash-card-header">
            <h2>By Category</h2>
          </div>
          <div className="category-stats">
            {categoryStats?.length ? categoryStats.map((cat, i) => (
              <div key={cat._id} className="cat-stat-row">
                <span className="cat-stat-name">{cat._id}</span>
                <div className="cat-stat-bar-wrap">
                  <div
                    className="cat-stat-bar"
                    style={{ width: `${(cat.count / (categoryStats[0]?.count || 1)) * 100}%` }}
                  />
                </div>
                <span className="cat-stat-count">{cat.count}</span>
              </div>
            )) : <p className="dash-empty">No published posts yet.</p>}
          </div>
        </div>

        {/* Recent comments */}
        <div className="dash-card">
          <div className="dash-card-header">
            <h2>Recent Comments</h2>
            <Link to="/admin/comments">View all</Link>
          </div>
          <div className="recent-comments">
            {recentComments?.map(c => (
              <div key={c._id} className="recent-comment-row">
                <div className="comment-avatar-sm">{c.name[0].toUpperCase()}</div>
                <div className="comment-info">
                  <div className="comment-row-header">
                    <strong>{c.name}</strong>
                    <span className={`badge ${c.isApproved ? 'badge-success' : 'badge-gold'}`}>
                      {c.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </div>
                  <p className="comment-preview">{c.content.substring(0, 80)}{c.content.length > 80 ? '…' : ''}</p>
                  <span className="comment-blog">on: {c.blog?.title}</span>
                </div>
              </div>
            ))}
            {!recentComments?.length && <p className="dash-empty">No comments yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
