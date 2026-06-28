import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BlogCard from '../components/BlogCard';
import api from '../utils/api';
import './Home.css';

const CATEGORIES = ['Technology', 'Lifestyle', 'Travel', 'Food', 'Health', 'Business', 'Education', 'Entertainment'];

const Home = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/blogs?limit=7').then(res => {
      setBlogs(res.data.blogs || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const featured = blogs[0];
  const recent = blogs.slice(1, 7);

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-orb orb1" />
          <div className="hero-orb orb2" />
        </div>
        <div className="container hero-content">
          <div className="hero-label">
            <i className="fas fa-robot"></i> AI-Powered Blog Platform
          </div>
          <h1 className="hero-title">
            Stories Written<br />
            <span className="hero-highlight">at the Speed of Thought</span>
          </h1>
          <p className="hero-sub">
            Discover insightful articles across technology, lifestyle, and beyond — crafted with the help of artificial intelligence.
          </p>
          <div className="hero-actions">
            <Link to="/blogs" className="btn btn-primary">
              Explore Articles <i className="fas fa-arrow-right"></i>
            </Link>
            <Link to="/admin" className="btn btn-outline">
              Start Writing <i className="fas fa-pen-fancy"></i>
            </Link>
          </div>
          <div className="hero-stats">
            <div className="stat"><span className="stat-n">AI</span><span className="stat-l">Powered</span></div>
            <div className="stat-divider" />
            <div className="stat"><span className="stat-n">∞</span><span className="stat-l">Topics</span></div>
            <div className="stat-divider" />
            <div className="stat"><span className="stat-n">Free</span><span className="stat-l">Platform</span></div>
          </div>
        </div>
      </section>

      {/* Featured + Recent */}
      <section className="section-blogs container">
        <div className="section-header">
          <h2 className="section-title">Latest Articles</h2>
          <Link to="/blogs" className="section-link">All posts <i className="fas fa-arrow-right"></i></Link>
        </div>

        {loading ? (
          <div className="spinner" />
        ) : blogs.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-feather-alt"></i>
            <h3>No articles yet</h3>
            <p>Head to the admin dashboard to publish your first post.</p>
            <Link to="/admin" className="btn btn-primary">Go to Admin</Link>
          </div>
        ) : (
          <div className="blogs-grid">
            {featured && <BlogCard blog={featured} featured />}
            {recent.map(b => <BlogCard key={b._id} blog={b} />)}
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="section-categories">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Browse by Category</h2>
          </div>
          <div className="categories-grid">
            {CATEGORIES.map((cat, i) => (
              <Link to={`/blogs?category=${cat}`} key={cat} className="cat-card">
                <div className="cat-icon">
                  {['💻','🌿','✈️','🍜','❤️','📈','🎓','🎬'][i]}
                </div>
                <span>{cat}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* AI Feature CTA */}
      <section className="section-ai container">
        <div className="ai-cta">
          <div className="ai-cta-text">
            <span className="ai-label"><i className="fas fa-magic"></i> AI Feature</span>
            <h2>Generate Blog Content with AI</h2>
            <p>Just provide a topic, choose your tone and length — our AI writes a full, publication-ready blog post in seconds.</p>
            <Link to="/admin/blogs/new" className="btn btn-primary">
              Try AI Writing <i className="fas fa-wand-magic-sparkles"></i>
            </Link>
          </div>
          <div className="ai-cta-visual">
            <div className="ai-terminal">
              <div className="terminal-bar">
                <span /><span /><span />
              </div>
              <div className="terminal-body">
                <p className="t-prompt">Topic: <span>"The Future of AI"</span></p>
                <p className="t-prompt">Category: <span>Technology</span></p>
                <p className="t-prompt">Tone: <span>Professional</span></p>
                <div className="t-generating">
                  <i className="fas fa-circle-notch fa-spin"></i> Generating...
                </div>
                <p className="t-output">✓ Title generated</p>
                <p className="t-output">✓ Excerpt created</p>
                <p className="t-output">✓ 750-word article ready</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
