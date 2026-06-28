import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => (
  <footer className="footer">
    <div className="container">
      <div className="footer-grid">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <span>Ink</span><span className="accent">AI</span>
          </Link>
          <p>AI-powered stories, insights, and ideas. Curated for curious minds.</p>
          <div className="social-links">
            <a href="#x" aria-label="X"><i className="fab fa-x-twitter"></i></a>
            <a href="#linkedin" aria-label="LinkedIn"><i className="fab fa-linkedin-in"></i></a>
            <a href="#github" aria-label="GitHub"><i className="fab fa-github"></i></a>
          </div>
        </div>
        <div className="footer-col">
          <h4>Explore</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/blogs">All Posts</Link></li>
            <li><Link to="/blogs?category=Technology">Technology</Link></li>
            <li><Link to="/blogs?category=Lifestyle">Lifestyle</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Platform</h4>
          <ul>
            <li><Link to="/admin">Admin Panel</Link></li>
            <li><a href="#about">About</a></li>
            <li><a href="#privacy">Privacy Policy</a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} InkAI. Built with React, Node.js & AI.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
