import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import BlogCard from '../components/BlogCard';
import api from '../utils/api';
import './BlogList.css';

const CATEGORIES = ['All', 'Technology', 'Lifestyle', 'Travel', 'Food', 'Health', 'Business', 'Education', 'Entertainment', 'Science', 'Other'];

const BlogList = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');

  const category = searchParams.get('category') || 'All';
  const search = searchParams.get('search') || '';
  const page = Number(searchParams.get('page') || 1);

  const fetchBlogs = useCallback(() => {
    setLoading(true);
    const params = { page, limit: 9 };
    if (category !== 'All') params.category = category;
    if (search) params.search = search;
    api.get('/blogs', { params })
      .then(res => {
        setBlogs(res.data.blogs || []);
        setTotal(res.data.total || 0);
        setPages(res.data.pages || 1);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [category, search, page]);

  useEffect(() => { fetchBlogs(); }, [fetchBlogs]);

  const setParam = (key, val) => {
    const p = new URLSearchParams(searchParams);
    if (val) p.set(key, val); else p.delete(key);
    p.delete('page');
    setSearchParams(p);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setParam('search', searchInput);
  };

  return (
    <div className="blog-list-page">
      <div className="bloglist-hero">
        <div className="container">
          <h1>All Articles</h1>
          <p>Explore our collection of AI-assisted articles across every topic</p>
          <form className="search-form" onSubmit={handleSearch}>
            <div className="search-box">
              <i className="fas fa-search"></i>
              <input
                type="text"
                placeholder="Search articles..."
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">Search</button>
            </div>
          </form>
        </div>
      </div>

      <div className="container bloglist-body">
        {/* Category filter */}
        <div className="cat-filter">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`cat-chip ${category === cat ? 'active' : ''}`}
              onClick={() => setParam('category', cat === 'All' ? '' : cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results info */}
        <div className="results-info">
          {!loading && (
            <span>
              {total} article{total !== 1 ? 's' : ''}
              {category !== 'All' ? ` in "${category}"` : ''}
              {search ? ` matching "${search}"` : ''}
            </span>
          )}
          {search && (
            <button className="clear-search" onClick={() => { setSearchInput(''); setParam('search', ''); }}>
              <i className="fas fa-times"></i> Clear search
            </button>
          )}
        </div>

        {loading ? (
          <div className="spinner" />
        ) : blogs.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-search"></i>
            <h3>No articles found</h3>
            <p>Try a different category or search term.</p>
          </div>
        ) : (
          <>
            <div className="blogs-grid-list">
              {blogs.map(b => <BlogCard key={b._id} blog={b} />)}
            </div>

            {/* Pagination */}
            {pages > 1 && (
              <div className="pagination">
                <button
                  className="btn btn-outline"
                  disabled={page === 1}
                  onClick={() => { const p = new URLSearchParams(searchParams); p.set('page', page - 1); setSearchParams(p); }}
                >
                  <i className="fas fa-chevron-left"></i> Prev
                </button>
                <div className="page-numbers">
                  {Array.from({ length: pages }, (_, i) => i + 1).map(n => (
                    <button
                      key={n}
                      className={`page-btn ${n === page ? 'active' : ''}`}
                      onClick={() => { const p = new URLSearchParams(searchParams); p.set('page', n); setSearchParams(p); }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <button
                  className="btn btn-outline"
                  disabled={page === pages}
                  onClick={() => { const p = new URLSearchParams(searchParams); p.set('page', page + 1); setSearchParams(p); }}
                >
                  Next <i className="fas fa-chevron-right"></i>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default BlogList;
