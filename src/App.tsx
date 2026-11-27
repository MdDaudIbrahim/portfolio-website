import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import CommandPalette from './components/CommandPalette';
import NeuralMeshBackground from './components/NeuralMeshBackground';

const HomePage = lazy(() => import('./components/HomePage'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const BlogsPage = lazy(() => import('./pages/BlogsPage'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'));
const Resume = lazy(() => import('./pages/Resume'));
const Login = lazy(() => import('./components/Login'));
const AdminPanel = lazy(() => import('./components/AdminPanel'));

// Preload Resume so recruiter clicks feel instantaneous
import('./pages/Resume');

function AppShell() {
  const [commandOpen, setCommandOpen] = useState(false);
  const location = useLocation();
  const showNeuralMesh =
    !location.pathname.startsWith('/admin') &&
    !location.pathname.startsWith('/resume') &&
    !location.pathname.startsWith('/cv') &&
    !location.pathname.startsWith('/login');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-bg text-fg relative">
      {showNeuralMesh && <NeuralMeshBackground />}
      <Navigation onOpenCommandPalette={() => setCommandOpen(true)} />
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />

      <div className="relative z-10">
        <Suspense
          fallback={
            <div className="min-h-screen bg-bg flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-6 h-6 rounded-full border-2 border-subtle border-t-fg animate-spin" />
                <span className="font-mono text-xs text-fg-muted">Loading...</span>
              </div>
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/projects"
              element={
                <>
                  <ProjectsPage />
                  <Footer />
                </>
              }
            />
            <Route
              path="/blogs"
              element={
                <>
                  <BlogsPage />
                  <Footer />
                </>
              }
            />
            <Route
              path="/blogs/:id"
              element={
                <>
                  <BlogPostPage />
                  <Footer />
                </>
              }
            />
            <Route
              path="/cv"
              element={
                <>
                  <Resume />
                  <Footer />
                </>
              }
            />
            <Route
              path="/resume"
              element={
                <>
                  <Resume />
                  <Footer />
                </>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<AdminPanel />} />
          </Routes>
        </Suspense>
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Router>
        <AppShell />
      </Router>
    </ThemeProvider>
  );
}

export default App;
