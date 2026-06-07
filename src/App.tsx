import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Footer from './components/Footer';

// Lazy load components with preloading
const HomePage = lazy(() => import('./components/HomePage'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const BlogsPage = lazy(() => import('./pages/BlogsPage'));
const Resume = lazy(() => import('./pages/Resume'));
const Login = lazy(() => import('./components/Login'));
const AdminPanel = lazy(() => import('./components/AdminPanel'));

// Preload Resume component when app loads
const preloadResume = () => {
  const componentImport = import('./pages/Resume');
  return componentImport;
};

// Start preloading immediately
preloadResume();

function App() {
  return (
    <Router>
      <div className="App">
        <Navigation />
        <Suspense fallback={
          <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-400">Loading...</p>
            </div>
          </div>
        }>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects" element={
              <>
                <ProjectsPage />
                <Footer />
              </>
            } />
            <Route path="/blogs" element={
              <>
                <BlogsPage />
                <Footer />
              </>
            } />
            <Route path="/resume" element={
              <>
                <Resume />
                <Footer />
              </>
            } />
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<AdminPanel />} />
          </Routes>
        </Suspense>
      </div>
    </Router>
  );
}

export default App;