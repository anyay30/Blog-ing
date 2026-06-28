import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import './AdminBlogs.css';

const AdminBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [search, setSearch] = useState('');

  const fetchBlogs = () => {
    setLoading(true);
    api.get('/blogs/admin/all')
      .then(res => setBlogs(res.data.blogs || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBlogs(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this blog?')) return;
    setDeleting(id);
    try {
      await api.delete(`/blogs/${id}`);
      toast.success('Blog deleted');
      setBlogs(prev => prev.filter(b => b._id !== id));
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeleting(null);
    }
  };

  const handleTogglePublish = async (id) => {
    try {
      const res = await api.patch(`/blogs/${id}/toggle-publish`);
      toast.success(res.data.message);
      setBlogs(prev => prev.map(b => b._id === id ? { ...b, isPublished: res.data.blog.isPublished } : b));
    } catch {
      toast.error('Failed to update');
    }
  };

  const filtered = blogs.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-blogs">
      <div className="page-header">
        <div>
          <h1>Blog Posts</h1>
          <p>{blogs.length} total posts</p>
        </div>
        <Link to="/admin/blogs/new" className="btn btn-primary">
          <i className="fas fa-plus"></i> New Post
        </Link>
      </div>

      <div className="blogs-toolbar">
        <div className="search-bar">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search posts..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? <div className="spinner" /> : (
        <div className="blogs-table-wrap">
          <table className="blogs-table">
            <thead>
              <tr>
                <th>Post</th>
                <th>Category</th>
                <th>Status</th>
                <th>Views</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(blog => (
                <tr key={blog._id}>
                  <td>
                    <div className="blog-title-cell">
                      {blog.image?.url && (
                        <img src={blog.image.url} alt="" className="blog-thumb" />
                      )}
                      <span className="blog-title-text">{blog.title}</span>
                    </div>
                  </td>
                  <td><span className="badge badge-accent">{blog.category}</span></td>
                  <td>
                    <button
                      className={`status-toggle ${blog.isPublished ? 'published' : 'draft'}`}
                      onClick={() => handleTogglePublish(blog._id)}
                      title="Click to toggle"
                    >
                      <i className={`fas fa-${blog.isPublished ? 'globe' : 'eye-slash'}`}></i>
                      {blog.isPublished ? 'Published' : 'Draft'}
                    </button>
                  </td>
                  <td className="views-cell"><i className="far fa-eye"></i> {blog.views || 0}</td>
                  <td className="date-cell">{format(new Date(blog.createdAt), 'MMM d, yyyy')}</td>
                  <td>
                    <div className="action-btns">
                      <Link
                        to={`/blog/${blog.slug}`}
                        target="_blank"
                        className="action-btn view-btn"
                        title="View post"
                      >
                        <i className="fas fa-external-link-alt"></i>
                      </Link>
                      <Link
                        to={`/admin/blogs/edit/${blog._id}`}
                        className="action-btn edit-btn"
                        title="Edit post"
                      >
                        <i className="fas fa-pencil-alt"></i>
                      </Link>
                      <button
                        className="action-btn delete-btn"
                        onClick={() => handleDelete(blog._id)}
                        disabled={deleting === blog._id}
                        title="Delete post"
                      >
                        {deleting === blog._id
                          ? <i className="fas fa-circle-notch fa-spin"></i>
                          : <i className="fas fa-trash-alt"></i>
                        }
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="table-empty">
              {search ? 'No posts match your search.' : 'No posts yet. '}
              {!search && <Link to="/admin/blogs/new">Create your first post</Link>}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminBlogs;
