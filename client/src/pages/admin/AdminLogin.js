import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import './AdminLogin.css';

const AdminLogin = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      if (res.data.success) {
        login(res.data.token);
        toast.success('Welcome back, Admin!');
        navigate('/admin');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-brand">
          <div className="login-logo">Ink<span>AI</span></div>
          <h2>Admin Dashboard</h2>
          <p>Manage your blog, publish stories powered by AI, and engage with your readers — all in one place.</p>
          <div className="login-features">
            {['AI Content Generation', 'Image Upload via ImageKit', 'Comment Moderation', 'Analytics Dashboard'].map(f => (
              <div key={f} className="login-feature">
                <i className="fas fa-check-circle"></i> {f}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="login-right">
        <div className="login-card">
          <div className="login-card-header">
            <h1>Sign In</h1>
            <p>Access your admin dashboard</p>
          </div>
          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label><i className="fas fa-envelope"></i> Email</label>
              <input
                type="email"
                placeholder="admin@blog.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label><i className="fas fa-lock"></i> Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
              {loading ? <><i className="fas fa-circle-notch fa-spin"></i> Signing in...</> : 'Sign In'}
            </button>
          </form>
          <div className="login-hint">
            <i className="fas fa-info-circle"></i>
            Default: admin@blog.com / Admin@123
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
