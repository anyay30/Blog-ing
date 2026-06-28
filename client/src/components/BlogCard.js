import React from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import './BlogCard.css';

const BlogCard = ({ blog, featured = false }) => {
  const placeholderImg = `https://picsum.photos/seed/${blog._id}/800/450`;

  return (
    <article className={`blog-card ${featured ? 'featured' : ''}`}>
      <Link to={`/blog/${blog.slug}`} className="card-image-wrap">
        <img
          src={blog.image?.url || placeholderImg}
          alt={blog.title}
          className="card-image"
          loading="lazy"
        />
        <span className="card-category badge badge-accent">{blog.category}</span>
      </Link>
      <div className="card-body">
        <div className="card-meta">
          <span><i className="far fa-calendar"></i> {format(new Date(blog.createdAt), 'MMM d, yyyy')}</span>
          <span><i className="far fa-eye"></i> {blog.views || 0}</span>
        </div>
        <h2 className="card-title">
          <Link to={`/blog/${blog.slug}`}>{blog.title}</Link>
        </h2>
        <p className="card-excerpt">{blog.excerpt}</p>
        <div className="card-footer">
          <span className="card-author">
            <i className="fas fa-pen-fancy"></i> {blog.author || 'Admin'}
          </span>
          <Link to={`/blog/${blog.slug}`} className="card-read-more">
            Read more <i className="fas fa-arrow-right"></i>
          </Link>
        </div>
      </div>
    </article>
  );
};

export default BlogCard;
