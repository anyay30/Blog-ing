import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import api from '../utils/api';
import './BlogDetail.css';

const BlogDetail = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentForm, setCommentForm] = useState({ name: '', email: '', content: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get(`/blogs/${slug}`)
      .then(res => {
        setBlog(res.data.blog);
        setComments(res.data.comments || []);
      })
      .catch(() => toast.error('Blog not found'))
      .finally(() => setLoading(false));
    window.scrollTo(0, 0);
  }, [slug]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentForm.name || !commentForm.email || !commentForm.content) {
      return toast.error('Please fill all fields');
    }
    setSubmitting(true);
    try {
      await api.post('/comments', { blogId: blog._id, ...commentForm });
      toast.success('Comment submitted! It will appear after approval.');
      setCommentForm({ name: '', email: '', content: '' });
    } catch {
      toast.error('Failed to submit comment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ paddingTop: 120 }}><div className="spinner" /></div>;
  if (!blog) return (
    <div className="not-found">
      <h2>Article not found</h2>
      <Link to="/blogs" className="btn btn-primary">Browse Articles</Link>
    </div>
  );

  const placeholderImg = `https://picsum.photos/seed/${blog._id}/1200/600`;

  return (
    <div className="blog-detail-page">
      {/* Hero image */}
      <div className="detail-hero">
        <img src={blog.image?.url || placeholderImg} alt={blog.title} className="detail-hero-img" />
        <div className="detail-hero-overlay" />
        <div className="detail-hero-content container">
          <div className="detail-meta">
            <Link to={`/blogs?category=${blog.category}`} className="badge badge-accent">{blog.category}</Link>
            <span><i className="far fa-calendar"></i> {format(new Date(blog.createdAt), 'MMMM d, yyyy')}</span>
            <span><i className="far fa-eye"></i> {blog.views} views</span>
          </div>
          <h1 className="detail-title">{blog.title}</h1>
          <p className="detail-excerpt">{blog.excerpt}</p>
          <div className="detail-author">
            <div className="author-avatar"><i className="fas fa-user"></i></div>
            <div>
              <div className="author-name">{blog.author}</div>
              <div className="author-label">Author</div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="detail-body container">
        <div className="detail-layout">
          {/* Main content */}
          <article>
            <div
              className="blog-content"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />

            {/* Tags */}
            {blog.tags?.length > 0 && (
              <div className="detail-tags">
                <span className="tags-label">Tags:</span>
                {blog.tags.map(tag => (
                  <Link key={tag} to={`/blogs?search=${tag}`} className="badge badge-muted">
                    # {tag}
                  </Link>
                ))}
              </div>
            )}
          </article>

          {/* Sidebar */}
          <aside className="detail-sidebar">
            <div className="sidebar-card">
              <h3>About the Author</h3>
              <div className="author-card">
                <div className="author-avatar-lg"><i className="fas fa-user"></i></div>
                <div className="author-name">{blog.author}</div>
                <p>Content creator at InkAI, writing about topics that matter.</p>
              </div>
            </div>
            <div className="sidebar-card">
              <h3>Share this article</h3>
              <div className="share-btns">
                <button className="share-btn twitter" onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(blog.title)}&url=${encodeURIComponent(window.location.href)}`)}>
                  <i className="fab fa-x-twitter"></i> Share on X
                </button>
                <button className="share-btn linkedin" onClick={() => window.open(`https://linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`)}>
                  <i className="fab fa-linkedin-in"></i> Share on LinkedIn
                </button>
              </div>
            </div>
          </aside>
        </div>

        {/* Comments */}
        <div className="comments-section">
          <h2 className="comments-title">
            <i className="far fa-comments"></i> Comments ({comments.length})
          </h2>

          {comments.length === 0 ? (
            <p className="no-comments">No comments yet. Be the first to share your thoughts!</p>
          ) : (
            <div className="comments-list">
              {comments.map(c => (
                <div key={c._id} className="comment-card">
                  <div className="comment-avatar">{c.name[0].toUpperCase()}</div>
                  <div className="comment-body">
                    <div className="comment-header">
                      <strong>{c.name}</strong>
                      <span>{format(new Date(c.createdAt), 'MMM d, yyyy')}</span>
                    </div>
                    <p>{c.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Comment form */}
          <div className="comment-form-wrap">
            <h3>Leave a Comment</h3>
            <form onSubmit={handleCommentSubmit} className="comment-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    placeholder="Your name"
                    value={commentForm.name}
                    onChange={e => setCommentForm({ ...commentForm, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    placeholder="your@email.com"
                    value={commentForm.email}
                    onChange={e => setCommentForm({ ...commentForm, email: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Comment *</label>
                <textarea
                  rows={4}
                  placeholder="Share your thoughts..."
                  value={commentForm.content}
                  onChange={e => setCommentForm({ ...commentForm, content: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? <><i className="fas fa-circle-notch fa-spin"></i> Submitting...</> : <><i className="fas fa-paper-plane"></i> Submit Comment</>}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogDetail;
