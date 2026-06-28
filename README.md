# InkAI — Full-Stack AI-Powered Blog Platform

A complete blog platform built with **React**, **Node.js/Express**, and **MongoDB**, featuring:
- 🤖 AI content generation (Anthropic Claude)
- 🖼️ Image uploads via ImageKit CDN
- 🔐 Admin dashboard with JWT authentication
- 💬 Comment moderation system
- 📊 Analytics dashboard

---

## Project Structure

```
blog-app/
├── client/          # React frontend
│   ├── public/
│   └── src/
│       ├── components/    # Navbar, Footer, BlogCard, AdminLayout
│       ├── context/       # AuthContext
│       ├── pages/
│       │   ├── Home.js
│       │   ├── BlogList.js
│       │   ├── BlogDetail.js
│       │   └── admin/
│       │       ├── AdminLogin.js
│       │       ├── AdminDashboard.js
│       │       ├── AdminBlogs.js
│       │       ├── AdminBlogForm.js  ← AI writing here
│       │       └── AdminComments.js
│       └── utils/api.js
└── server/          # Express backend
    ├── config/       # DB, ImageKit
    ├── middleware/   # JWT auth
    ├── models/       # Blog, Comment
    └── routes/       # auth, blog, comment, admin, ai
```

---

## Quick Start

### 1. Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- [ImageKit account](https://imagekit.io) (free tier works)
- [Anthropic API key](https://console.anthropic.com)

### 2. Clone & Install

```bash
# Install all dependencies
cd blog-app
npm install
cd server && npm install
cd ../client && npm install
```

### 3. Configure Environment Variables

**Server** — copy `server/.env.example` to `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/blogapp
JWT_SECRET=your_super_secret_key_here

ADMIN_EMAIL=admin@blog.com
ADMIN_PASSWORD=Admin@123

# ImageKit (get from imagekit.io dashboard)
IMAGEKIT_PUBLIC_KEY=your_public_key
IMAGEKIT_PRIVATE_KEY=your_private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_id

# Anthropic (get from console.anthropic.com)
ANTHROPIC_API_KEY=sk-ant-...
```

**Client** — copy `client/.env.example` to `client/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Run the App

```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm start
```

Visit:
- **Blog**: http://localhost:3000
- **Admin**: http://localhost:3000/admin (email: admin@blog.com / password: Admin@123)
- **API**: http://localhost:5000

---

## API Reference

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/login | ❌ | Admin login |
| GET | /api/blogs | ❌ | List published blogs |
| GET | /api/blogs/:slug | ❌ | Blog detail + comments |
| POST | /api/blogs | ✅ | Create blog |
| PUT | /api/blogs/:id | ✅ | Update blog |
| DELETE | /api/blogs/:id | ✅ | Delete blog |
| GET | /api/blogs/admin/all | ✅ | All blogs (admin) |
| PATCH | /api/blogs/:id/toggle-publish | ✅ | Toggle publish |
| POST | /api/comments | ❌ | Submit comment |
| GET | /api/comments/admin/all | ✅ | All comments |
| PATCH | /api/comments/:id/approve | ✅ | Approve/unapprove |
| DELETE | /api/comments/:id | ✅ | Delete comment |
| GET | /api/admin/stats | ✅ | Dashboard stats |
| POST | /api/ai/generate | ✅ | AI generate post |
| POST | /api/ai/titles | ✅ | AI title suggestions |
| POST | /api/ai/improve | ✅ | AI improve content |

---

## Features

### Public Blog
- Responsive home page with hero, featured post, categories
- Blog listing with search, category filter, pagination
- Full blog detail with HTML content rendering
- Comment submission (goes to moderation queue)
- Social sharing buttons

### Admin Dashboard
- Secure JWT login
- Stats overview (blogs, views, comments, drafts)
- Category breakdown with bar chart
- Recent activity feed

### Blog Management
- Create/edit/delete posts
- Rich HTML content editor with preview
- Featured image upload (ImageKit CDN)
- Draft/publish toggle
- Tags system

### 🤖 AI Writing Assistant
- Generate complete blog posts (title + excerpt + HTML content + tags)
- Choose topic, tone (professional/casual/educational/engaging), length
- Get 5 title suggestions for your topic
- Content improvement mode
- One-click apply to form

### Comment Moderation
- Review pending comments
- Approve/unapprove with one click
- Delete spam
- Filter by status

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router 6, Axios |
| Backend | Node.js, Express 4 |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken) |
| AI | Anthropic Claude (claude-sonnet-4-6) |
| Images | ImageKit SDK |
| Styling | Custom CSS (no UI library) |
| Notifications | React Toastify |

---

## Deployment

### MongoDB Atlas
Replace `MONGODB_URI` with your Atlas connection string.

### Render / Railway (Backend)
- Set all environment variables in dashboard
- Build: `npm install`, Start: `node index.js`

### Vercel / Netlify (Frontend)
- Set `REACT_APP_API_URL` to your deployed backend URL
- Build: `npm run build`
