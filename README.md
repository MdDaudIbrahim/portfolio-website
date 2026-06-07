# Portfolio Website

A personal portfolio website for Daud Ibrahim, built with React, TypeScript, Vite, and Tailwind CSS. The app includes a landing page, projects, blogs, resume, login, and admin routes, with Supabase used for backend services.

## Features

- Responsive portfolio homepage with animated sections
- Projects, blogs, and resume pages
- Admin and login routes for managing protected content
- Supabase integration for auth and data storage
- SEO-focused meta tags, Open Graph data, and sitemap assets

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- React Router
- Supabase

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm

### Install

```bash
npm install
```

### Environment Variables

Create a `.env` file from `.env.example` and set the required values:

```bash
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_ADMIN_EMAIL=admin@yourdomain.com
VITE_ADMIN_PASSWORD=your_admin_password
```

### Run Locally

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

### Preview the Production Build

```bash
npm run preview
```

## Available Scripts

- `npm run dev` - start the Vite development server
- `npm run build` - build the app for production
- `npm run lint` - run ESLint
- `npm run preview` - preview the production build

## Routes

- `/` - home page
- `/projects` - projects page
- `/blogs` - blogs page
- `/resume` - resume page
- `/login` - login page
- `/admin` - admin panel

## Deployment

This project is ready for static hosting platforms such as Netlify or Vercel. The repository includes deployment-oriented files like `netlify.toml`, `_redirects`, and `site.webmanifest`.

## License

No license has been specified for this repository.