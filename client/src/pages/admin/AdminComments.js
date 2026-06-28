import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import './AdminComments.css';

const AdminComments = () => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/comments/admin/all')
      .then(res => setComments(res.data.comments || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleApprove = async (id) => {
    try {
      const res = await api.patch(`/comments/${id}/approve`);
      toast.success(res.data.message);
      setComments(prev => prev.map(c =>
        c._id === id ? { ...c, isApproved: res.data.comment.isApproved } : c
      ));
    } catch { toast.error('Failed to update'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api.delete(`/comments/${id}`);
      toast.success('Comment deleted');
      setComments(prev => prev.filter(c => c._id !== id));
    } catch { toast.error('Failed to delete'); }
  };

  const filtered = comments.filter(c => {
    if (filter === 'pending') return !c.isApproved;
    if (filter === 'approved') return c.isApproved;
    return true;
  });

  const pendingCount = comments.filter(c => !c.isApproved).length;

  return (
    <div className="admin-comments">
      <div className="page-header">
        <div>
          <h1>Comments</h1>
          <p>{comments.length} total · <span className="pending-count">{pendingCount} pending</span></p>
        </div>
      </div>

      <div className="comments-filter">
        {[['all', 'All'], ['pending', 'Pending'], ['approved', 'Approved']].map(([val, label]) => (
          <button
            key={val}
            className={`filter-btn ${filter === val ? 'active' : ''}`}
            onClick={() => setFilter(val)}
          >
            {label}
            {val === 'pending' && pendingCount > 0 && <span className="filter-badge">{pendingCount}</span>}
          </button>
        ))}
      </div>

      {loading ? <div className="spinner" /> : (
        <div className="comments-list-admin">
          {filtered.length === 0 ? (
            <div className="table-empty">No comments {filter !== 'all' ? `in "${filter}"` : ''}.</div>
          ) : filtered.map(comment => (
            <div key={comment._id} className={`comment-row ${comment.isApproved ? '' : 'pending'}`}>
              <div className="comment-avatar-lg">{comment.name[0].toUpperCase()}</div>
              <div className="comment-content-wrap">
                <div className="comment-row-header">
                  <div className="comment-author-info">
                    <strong>{comment.name}</strong>
                    <a href={`mailto:${comment.email}`} className="comment-email">{comment.email}</a>
                    <span className="comment-date">{format(new Date(comment.createdAt), 'MMM d, yyyy · h:mm a')}</span>
                  </div>
                  <span className={`badge ${comment.isApproved ? 'badge-success' : 'badge-gold'}`}>
                    {comment.isApproved ? 'Approved' : 'Pending'}
                  </span>
                </div>

                <p className="comment-text">{comment.content}</p>

                <div className="comment-footer">
                  <span className="comment-blog-link">
                    <i className="fas fa-newspaper"></i> {comment.blog?.title || 'Unknown post'}
                  </span>
                  <div className="comment-actions">
                    <button
                      className={`btn btn-sm ${comment.isApproved ? 'btn-outline' : 'btn-primary'}`}
                      onClick={() => handleApprove(comment._id)}
                    >
                      {comment.isApproved
                        ? <><i className="fas fa-eye-slash"></i> Unapprove</>
                        : <><i className="fas fa-check"></i> Approve</>
                      }
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(comment._id)}
                    >
                      <i className="fas fa-trash-alt"></i> Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminComments;
