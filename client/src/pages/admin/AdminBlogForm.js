import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import './AdminBlogForm.css';

const CATEGORIES = ['Technology', 'Lifestyle', 'Travel', 'Food', 'Health', 'Business', 'Education', 'Entertainment', 'Science', 'Other'];

const AdminBlogForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '', excerpt: '', content: '', category: 'Technology',
    tags: '', isPublished: false
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEdit);

  // AI state
  const [aiPanel, setAiPanel] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [aiTone, setAiTone] = useState('professional');
  const [aiLength, setAiLength] = useState('medium');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [titleSuggestions, setTitleSuggestions] = useState([]);
  const [titleLoading, setTitleLoading] = useState(false);

  const fileInputRef = useRef();

  useEffect(() => {
    if (isEdit) {
      api.get(`/blogs/admin/all`)
        .then(res => {
          const blog = res.data.blogs.find(b => b._id === id);
          if (blog) {
            setForm({
              title: blog.title,
              excerpt: blog.excerpt,
              content: '',
              category: blog.category,
              tags: blog.tags?.join(', ') || '',
              isPublished: blog.isPublished
            });
            if (blog.image?.url) setImagePreview(blog.image.url);
            // Fetch full content
            api.get(`/blogs/${blog.slug}?admin=true`).then(r => {
              if (r.data.blog) setForm(prev => ({ ...prev, content: r.data.blog.content }));
            }).catch(() => {});
          }
        })
        .catch(console.error)
        .finally(() => setFetchLoading(false));
    }
  }, [id, isEdit]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.content || !form.excerpt) {
      return toast.error('Title, excerpt, and content are required');
    }
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      if (imageFile) formData.append('image', imageFile);

      // Parse tags
      const tagsArray = form.tags.split(',').map(t => t.trim()).filter(Boolean);
      formData.set('tags', JSON.stringify(tagsArray));
      formData.set('isPublished', String(form.isPublished));

      if (isEdit) {
        await api.put(`/blogs/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Blog updated!');
      } else {
        await api.post('/blogs', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Blog created!');
      }
      navigate('/admin/blogs');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save blog');
    } finally {
      setLoading(false);
    }
  };

  const handleAiGenerate = async () => {
    if (!aiTopic.trim()) return toast.error('Enter a topic first');
    setAiGenerating(true);
    try {
      const res = await api.post('/ai/generate', {
        topic: aiTopic,
        category: form.category,
        tone: aiTone,
        length: aiLength
      });
      if (res.data.success) {
        const { title, excerpt, content, tags } = res.data.generated;
        setForm(prev => ({
          ...prev,
          title: title || prev.title,
          excerpt: excerpt || prev.excerpt,
          content: content || prev.content,
          tags: tags?.join(', ') || prev.tags
        }));
        toast.success('AI content generated!');
        setAiPanel(false);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI generation failed. Check your API key.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleGetTitleSuggestions = async () => {
    if (!aiTopic.trim()) return toast.error('Enter a topic first');
    setTitleLoading(true);
    try {
      const res = await api.post('/ai/titles', { topic: aiTopic, category: form.category });
      setTitleSuggestions(res.data.titles || []);
    } catch {
      toast.error('Failed to get suggestions');
    } finally {
      setTitleLoading(false);
    }
  };

  if (fetchLoading) return <div className="spinner" />;

  return (
    <div className="blog-form-page">
      <div className="page-header">
        <div>
          <h1>{isEdit ? 'Edit Post' : 'New Post'}</h1>
          <p>{isEdit ? 'Update your blog post' : 'Create a new blog post'}</p>
        </div>
        <button
          type="button"
          className="btn btn-ai"
          onClick={() => setAiPanel(!aiPanel)}
        >
          <i className="fas fa-magic"></i> AI Writer
        </button>
      </div>

      {/* AI Panel */}
      {aiPanel && (
        <div className="ai-panel">
          <div className="ai-panel-header">
            <h3><i className="fas fa-robot"></i> AI Content Generator</h3>
            <button onClick={() => setAiPanel(false)}><i className="fas fa-times"></i></button>
          </div>
          <div className="ai-panel-body">
            <div className="form-group">
              <label>Topic / Title idea</label>
              <input
                type="text"
                placeholder="e.g. The Future of Artificial Intelligence in Healthcare"
                value={aiTopic}
                onChange={e => setAiTopic(e.target.value)}
              />
            </div>
            <div className="ai-options">
              <div className="form-group">
                <label>Tone</label>
                <select value={aiTone} onChange={e => setAiTone(e.target.value)}>
                  <option value="professional">Professional</option>
                  <option value="casual">Casual</option>
                  <option value="educational">Educational</option>
                  <option value="engaging">Engaging</option>
                </select>
              </div>
              <div className="form-group">
                <label>Length</label>
                <select value={aiLength} onChange={e => setAiLength(e.target.value)}>
                  <option value="short">Short (300–500w)</option>
                  <option value="medium">Medium (500–800w)</option>
                  <option value="long">Long (800–1200w)</option>
                </select>
              </div>
            </div>
            <div className="ai-actions">
              <button
                className="btn btn-primary"
                onClick={handleAiGenerate}
                disabled={aiGenerating}
              >
                {aiGenerating
                  ? <><i className="fas fa-circle-notch fa-spin"></i> Generating...</>
                  : <><i className="fas fa-wand-magic-sparkles"></i> Generate Full Post</>
                }
              </button>
              <button
                className="btn btn-outline"
                onClick={handleGetTitleSuggestions}
                disabled={titleLoading}
              >
                {titleLoading
                  ? <i className="fas fa-circle-notch fa-spin"></i>
                  : <><i className="fas fa-lightbulb"></i> Title Ideas</>
                }
              </button>
            </div>
            {titleSuggestions.length > 0 && (
              <div className="title-suggestions">
                <p className="suggestions-label">Click to use:</p>
                {titleSuggestions.map((t, i) => (
                  <button
                    key={i}
                    className="suggestion-btn"
                    onClick={() => { setForm(prev => ({ ...prev, title: t })); setTitleSuggestions([]); }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="blog-form">
        <div className="form-layout">
          {/* Main fields */}
          <div className="form-main">
            <div className="form-group">
              <label>Title *</label>
              <input
                type="text"
                placeholder="Enter blog post title..."
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Excerpt *</label>
              <textarea
                rows={2}
                placeholder="Brief description (used in cards and SEO)..."
                value={form.excerpt}
                onChange={e => setForm({ ...form, excerpt: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Content *</label>
              <div className="content-editor">
                <div className="editor-toolbar">
                  <span className="editor-info"><i className="fas fa-info-circle"></i> HTML content supported</span>
                  <button type="button" className="btn btn-outline btn-xs" onClick={() => {
                    const tag = window.prompt('Enter HTML tag (e.g. h2, ul, blockquote):');
                    if (tag) setForm(prev => ({ ...prev, content: prev.content + `<${tag}></${tag}>` }));
                  }}>
                    + Tag
                  </button>
                </div>
                <textarea
                  rows={18}
                  placeholder="<h2>Introduction</h2><p>Your content here...</p>"
                  value={form.content}
                  onChange={e => setForm({ ...form, content: e.target.value })}
                  className="content-textarea"
                />
              </div>
              {form.content && (
                <details className="content-preview">
                  <summary>Preview rendered content</summary>
                  <div className="blog-content preview-body" dangerouslySetInnerHTML={{ __html: form.content }} />
                </details>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="form-sidebar">
            {/* Publish */}
            <div className="sidebar-box">
              <h3>Publish</h3>
              <div className="publish-toggle">
                <label className="toggle-label">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={e => setForm({ ...form, isPublished: e.target.checked })}
                  />
                  <span className="toggle-slider"></span>
                </label>
                <span>{form.isPublished ? 'Published' : 'Draft'}</span>
              </div>
              <button type="submit" className="btn btn-primary full-width" disabled={loading}>
                {loading
                  ? <><i className="fas fa-circle-notch fa-spin"></i> Saving...</>
                  : <><i className="fas fa-save"></i> {isEdit ? 'Update Post' : 'Save Post'}</>
                }
              </button>
            </div>

            {/* Category */}
            <div className="sidebar-box">
              <h3>Category</h3>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="full-width-select"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Tags */}
            <div className="sidebar-box">
              <h3>Tags</h3>
              <input
                type="text"
                placeholder="tag1, tag2, tag3"
                value={form.tags}
                onChange={e => setForm({ ...form, tags: e.target.value })}
              />
              <p className="field-hint">Comma-separated</p>
            </div>

            {/* Image */}
            <div className="sidebar-box">
              <h3>Featured Image</h3>
              {imagePreview && (
                <div className="image-preview-wrap">
                  <img src={imagePreview} alt="Preview" className="image-preview" />
                  <button
                    type="button"
                    className="remove-image"
                    onClick={() => { setImageFile(null); setImagePreview(''); }}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
              )}
              <button
                type="button"
                className="btn btn-outline full-width upload-btn"
                onClick={() => fileInputRef.current.click()}
              >
                <i className="fas fa-upload"></i>
                {imagePreview ? 'Change Image' : 'Upload Image'}
              </button>
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept="image/*"
                onChange={handleImageChange}
              />
              <p className="field-hint">Uploaded to ImageKit CDN</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AdminBlogForm;
