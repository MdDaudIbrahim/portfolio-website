import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Settings,
  LogOut,
  Edit3,
  Trash2,
  Plus,
  X,
  Layout,
  FileText,
  Home,
  Mail,
  Copy,
  ExternalLink,
  Image as ImageIcon,
  Upload,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Loader2,
  Database,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useNavigate, Link } from 'react-router-dom';
import ProjectModal from './admin/ProjectModal';
import {
  getActiveCV,
  resetCVToDefault,
  triggerFileDownload,
  uploadCVFile,
  type ActiveCVInfo,
} from '../services/cvService';
import { usePageMeta } from '../hooks/usePageMeta';
import {
  hasDisplayOrderColumn,
  PROJECT_ORDER_SQL,
  sortProjectsByDisplayOrder,
} from '../utils/projectOrder';

interface Project {
  id: number;
  title: string;
  description: string;
  image_url: string;
  tags: string[];
  demo_link: string;
  code_link: string;
  created_at: string;
  display_order?: number | null;
}

interface Blog {
  id?: number;
  title: string;
  content: string;
  excerpt?: string;
  image_url?: string;
  read_time?: number;
  created_at?: string;
  updated_at?: string;
}

interface ContactMessage {
  id: number;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

const AdminPanel = () => {
  const navigate = useNavigate();

  usePageMeta({
    title: 'Admin Dashboard — Md. Daud Ibrahim',
    description: 'Private administration panel.',
    path: '/admin',
    noIndex: true,
  });
  const [activeTab, setActiveTab] = useState<'projects' | 'blogs' | 'messages' | 'cv'>('projects');
  const [projects, setProjects] = useState<Project[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [cvInfo, setCvInfo] = useState<ActiveCVInfo | null>(null);
  const [cvUploading, setCvUploading] = useState<'pdf' | 'docx' | null>(null);
  const [cvFeedback, setCvFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [editingProject, setEditingProject] = useState<Partial<Project> | null>(null);
  const [editingBlog, setEditingBlog] = useState<Partial<Blog> | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [projectOrderSupported, setProjectOrderSupported] = useState(true);
  const [orderSaving, setOrderSaving] = useState(false);
  const [orderStatus, setOrderStatus] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [sqlCopied, setSqlCopied] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<{
    index: number;
    position: 'above' | 'below';
  } | null>(null);
  const orderSaveQueueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    const checkAuthentication = () => {
      try {
        const isAdmin = localStorage.getItem('isAdmin');
        const adminSession = localStorage.getItem('adminSession');
        const sessionTime = localStorage.getItem('sessionTime');

        if (isAdmin === 'true' && adminSession && sessionTime) {
          const currentTime = new Date().getTime();
          const storedTime = parseInt(sessionTime, 10);
          const sessionDuration = 2 * 60 * 60 * 1000;

          if (currentTime - storedTime < sessionDuration) {
            const expectedToken = `admin_${storedTime}_${import.meta.env.VITE_ADMIN_EMAIL || 'admin@admin.com'}`;
            if (adminSession === expectedToken) {
              setIsAuthenticated(true);
              setAuthChecking(false);
              return;
            }
          }
        }

        localStorage.removeItem('isAdmin');
        localStorage.removeItem('adminSession');
        localStorage.removeItem('sessionTime');
        setIsAuthenticated(false);
        setAuthChecking(false);
        navigate('/login', { replace: true });
      } catch {
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('adminSession');
        localStorage.removeItem('sessionTime');
        setIsAuthenticated(false);
        setAuthChecking(false);
        navigate('/login', { replace: true });
      }
    };

    checkAuthentication();
    const authInterval = setInterval(checkAuthentication, 5 * 60 * 1000);
    return () => clearInterval(authInterval);
  }, [navigate]);

  const fetchData = useCallback(async () => {
    try {
      const [projectsData, blogsData, messagesData, activeCv] = await Promise.all([
        supabase.from('projects').select('*').order('created_at', { ascending: false }),
        supabase.from('blogs').select('*').order('created_at', { ascending: false }),
        supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
        getActiveCV(),
      ]);

      if (projectsData.data) {
        setProjectOrderSupported(
          projectsData.data.length === 0 || hasDisplayOrderColumn(projectsData.data)
        );
        setProjects(sortProjectsByDisplayOrder(projectsData.data));
      }
      if (blogsData.data) setBlogs(blogsData.data);
      if (messagesData.data) setMessages(messagesData.data);
      setCvInfo(activeCv);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) fetchData();
  }, [isAuthenticated, fetchData]);

  const persistProjectOrder = useCallback(
    (nextProjects: Project[], previousProjects: Project[]) => {
      const normalized = nextProjects.map((proj, idx) => ({
        ...proj,
        display_order: idx + 1,
      }));
      setProjects(normalized);

      if (!projectOrderSupported) {
        setOrderStatus({
          type: 'info',
          text: 'Preview reordered locally — run the one-time SQL setup above in Supabase to save this order live.',
        });
        return;
      }

      const prevOrderById = new Map(previousProjects.map((p) => [p.id, p.display_order]));
      const updates = normalized.filter((p) => prevOrderById.get(p.id) !== p.display_order);
      if (updates.length === 0) return;

      orderSaveQueueRef.current = orderSaveQueueRef.current.then(async () => {
        setOrderSaving(true);
        try {
          const results = await Promise.all(
            updates.map((proj) =>
              supabase
                .from('projects')
                .update({ display_order: proj.display_order })
                .eq('id', proj.id)
            )
          );
          const failed = results.find((r) => r.error);
          if (failed?.error) throw failed.error;

          setOrderStatus({
            type: 'success',
            text: 'Order saved — Homepage (Top 4) and /projects now match this sequence.',
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          if (msg.toLowerCase().includes('display_order')) {
            setProjectOrderSupported(false);
            setOrderStatus({
              type: 'info',
              text: 'Database column missing — run the one-time SQL above in Supabase to persist project order.',
            });
          } else {
            setOrderStatus({
              type: 'error',
              text: `Could not save project order (${msg}).`,
            });
          }
        } finally {
          setOrderSaving(false);
        }
      });
    },
    [projectOrderSupported]
  );

  const reorderProjects = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
      if (fromIndex >= projects.length || toIndex >= projects.length) return;
      const previous = projects;
      const reordered = [...projects];
      const [moved] = reordered.splice(fromIndex, 1);
      reordered.splice(toIndex, 0, moved);
      persistProjectOrder(reordered, previous);
    },
    [projects, persistProjectOrder]
  );

  const handleRowDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button')) {
      e.preventDefault();
      return;
    }
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(projects[index].id));
  };

  const handleRowDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    if (draggedIndex === null) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const rect = e.currentTarget.getBoundingClientRect();
    const position: 'above' | 'below' = e.clientY < rect.top + rect.height / 2 ? 'above' : 'below';
    setDropTarget((prev) =>
      prev && prev.index === index && prev.position === position ? prev : { index, position }
    );
  };

  const handleRowDrop = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    if (draggedIndex === null) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const position: 'above' | 'below' = e.clientY < rect.top + rect.height / 2 ? 'above' : 'below';
    let targetIndex = position === 'above' ? index : index + 1;
    if (draggedIndex < targetIndex) targetIndex -= 1;
    const sourceIndex = draggedIndex;
    setDraggedIndex(null);
    setDropTarget(null);
    reorderProjects(sourceIndex, targetIndex);
  };

  const handleRowDragEnd = () => {
    setDraggedIndex(null);
    setDropTarget(null);
  };

  const handleCopyOrderSql = async () => {
    try {
      await navigator.clipboard.writeText(PROJECT_ORDER_SQL);
      setSqlCopied(true);
      setTimeout(() => setSqlCopied(false), 2500);
    } catch {
      setOrderStatus({
        type: 'info',
        text: `Copy this SQL manually: ${PROJECT_ORDER_SQL}`,
      });
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('adminSession');
    localStorage.removeItem('sessionTime');
    setIsAuthenticated(false);
    navigate('/', { replace: true });
  };

  const handleDeleteProject = useCallback(
    async (id: number) => {
      if (!window.confirm('Delete this project?')) return;
      try {
        const { error } = await supabase.from('projects').delete().eq('id', id);
        if (error) throw error;
        fetchData();
      } catch (err) {
        console.error('Delete project error:', err);
        alert('Error deleting project.');
      }
    },
    [fetchData]
  );

  const handleDeleteBlog = useCallback(
    async (id: number) => {
      if (!window.confirm('Delete this article?')) return;
      try {
        const { error } = await supabase.from('blogs').delete().eq('id', id);
        if (error) throw error;
        fetchData();
      } catch (err) {
        console.error('Delete blog error:', err);
        alert('Error deleting article.');
      }
    },
    [fetchData]
  );

  const handleDeleteMessage = useCallback(
    async (id: number) => {
      if (!window.confirm('Delete this message?')) return;
      try {
        const { error } = await supabase.from('contact_messages').delete().eq('id', id);
        if (error) throw error;
        fetchData();
      } catch (err) {
        console.error('Delete message error:', err);
      }
    },
    [fetchData]
  );

  const handleSaveBlog = useCallback(async (blogData: Blog) => {
    if (blogData.id) {
      const { error } = await supabase
        .from('blogs')
        .update({
          title: blogData.title,
          content: blogData.content,
          excerpt: blogData.excerpt,
          image_url: blogData.image_url,
          read_time: blogData.read_time,
          updated_at: new Date().toISOString(),
        })
        .eq('id', blogData.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('blogs').insert([
        {
          title: blogData.title,
          content: blogData.content,
          excerpt: blogData.excerpt,
          image_url: blogData.image_url,
          read_time: blogData.read_time,
        },
      ]);
      if (error) throw error;
    }
  }, []);

  const handleUploadCV = async (e: React.ChangeEvent<HTMLInputElement>, kind: 'pdf' | 'docx') => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setCvUploading(kind);
    setCvFeedback(null);
    try {
      const updated = await uploadCVFile(file, kind);
      setCvInfo(updated);
      setCvFeedback({
        type: 'success',
        text: `Uploaded "${file.name}"! Visitors clicking Download ATS CV on the main website will now automatically receive this file.`,
      });
    } catch (err) {
      setCvFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to upload CV.',
      });
    } finally {
      setCvUploading(null);
    }
  };

  const handleResetCV = async (kind: 'pdf' | 'docx') => {
    if (!window.confirm(`Revert ${kind.toUpperCase()} download back to the built-in default CV?`)) {
      return;
    }
    setCvFeedback(null);
    try {
      const updated = await resetCVToDefault(kind);
      setCvInfo(updated);
      setCvFeedback({
        type: 'success',
        text: `Reverted ${kind.toUpperCase()} back to the built-in default CV.`,
      });
    } catch (err) {
      setCvFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to reset CV.',
      });
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-bg text-fg flex items-center justify-center">
        <div className="font-mono text-xs text-fg-muted">Verifying session...</div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-bg text-fg px-5 py-10">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-subtle">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl border border-subtle bg-surface flex items-center justify-center">
              <Settings className="w-4 h-4 text-fg" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight">Admin Dashboard</h1>
              <p className="text-xs text-fg-muted font-mono">
                {projects.length} projects · {blogs.length} articles · {messages.length} messages
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-subtle bg-surface hover:bg-surface-hover text-xs font-mono text-fg transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span>View Site</span>
            </Link>
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-subtle bg-surface hover:bg-surface-hover text-xs font-mono text-fg-secondary hover:text-fg transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* Tabs */}
        <div className="inline-flex flex-wrap rounded-lg border border-subtle bg-surface p-1">
          {[
            { id: 'projects' as const, label: 'Projects', icon: Layout, count: projects.length },
            { id: 'blogs' as const, label: 'Writing', icon: FileText, count: blogs.length },
            { id: 'messages' as const, label: 'Messages', icon: Mail, count: messages.length },
            { id: 'cv' as const, label: 'Upload CV', icon: Upload, count: null },
          ].map(({ id, label, icon: Icon, count }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`px-4 py-2 rounded-md text-xs font-mono flex items-center gap-2 transition-colors ${
                activeTab === id ? 'bg-fg text-bg font-medium' : 'text-fg-muted hover:text-fg'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
              {count !== null && <span className="opacity-70">({count})</span>}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="card-surface rounded-2xl p-6">
          {loading ? (
            <div className="py-12 text-center font-mono text-xs text-fg-muted">Loading...</div>
          ) : activeTab === 'projects' ? (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-semibold">Projects</h2>
                  <p className="text-xs text-fg-muted mt-0.5">
                    Drag any row up or down (or use ↑ / ↓) to set the live order shown on Home
                    (top 4) and <span className="font-mono text-fg">/projects</span>.
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {orderSaving && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-fg-muted">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving order...</span>
                    </span>
                  )}
                  <button
                    onClick={() => setEditingProject({})}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-fg text-bg text-xs font-medium hover:opacity-85 transition-opacity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Project</span>
                  </button>
                </div>
              </div>

              {!projectOrderSupported && (
                <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 space-y-2.5 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-medium text-fg">
                      <Database className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>One-time database column needed to save project order permanently</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyOrderSql}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-subtle bg-bg hover:bg-surface-hover font-mono text-[11px] text-fg"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{sqlCopied ? 'Copied SQL!' : 'Copy SQL'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => fetchData()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-subtle bg-bg hover:bg-surface-hover font-mono text-[11px] text-fg"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Recheck</span>
                      </button>
                    </div>
                  </div>
                  <pre className="p-2.5 rounded-lg bg-bg border border-subtle font-mono text-[11px] text-fg-secondary overflow-x-auto">
                    {PROJECT_ORDER_SQL}
                  </pre>
                </div>
              )}

              {orderStatus && (
                <div
                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs ${
                    orderStatus.type === 'success'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-fg'
                      : orderStatus.type === 'error'
                        ? 'border-red-500/30 bg-red-500/10 text-fg'
                        : 'border-subtle bg-surface-muted text-fg-secondary'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {orderStatus.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <AlertCircle
                        className={`w-4 h-4 shrink-0 ${
                          orderStatus.type === 'error' ? 'text-red-400' : 'text-fg-muted'
                        }`}
                      />
                    )}
                    <span>{orderStatus.text}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOrderStatus(null)}
                    className="font-mono text-[11px] text-fg-muted hover:text-fg shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <div className="divide-y divide-[var(--border)]">
                {projects.map((project, index) => {
                  const isDragging = draggedIndex === index;
                  const showDropAbove =
                    dropTarget?.index === index &&
                    dropTarget.position === 'above' &&
                    draggedIndex !== index;
                  const showDropBelow =
                    dropTarget?.index === index &&
                    dropTarget.position === 'below' &&
                    draggedIndex !== index;

                  return (
                    <div
                      key={project.id}
                      draggable
                      onDragStart={(e) => handleRowDragStart(e, index)}
                      onDragOver={(e) => handleRowDragOver(e, index)}
                      onDrop={(e) => handleRowDrop(e, index)}
                      onDragEnd={handleRowDragEnd}
                      className={`relative py-3.5 px-2 -mx-2 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 cursor-grab active:cursor-grabbing transition-all select-none ${
                        isDragging
                          ? 'opacity-40 bg-surface-hover scale-[0.99]'
                          : 'hover:bg-surface-hover/50'
                      } ${showDropAbove ? 'border-t-2 border-t-fg' : ''} ${
                        showDropBelow ? 'border-b-2 border-b-fg' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex items-center gap-1.5 shrink-0 text-fg-muted">
                          <GripVertical className="w-4 h-4" />
                          <span className="font-mono text-[11px] w-5 text-right tabular-nums">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                        </div>

                        {project.image_url ? (
                          <img
                            src={project.image_url}
                            alt={project.title}
                            draggable={false}
                            className="w-16 h-12 rounded-lg object-cover border border-subtle shrink-0"
                          />
                        ) : (
                          <div className="w-16 h-12 rounded-lg border border-subtle bg-surface-muted flex items-center justify-center text-fg-muted shrink-0">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                        )}

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 min-w-0">
                            <h3 className="font-medium text-sm text-fg truncate">{project.title}</h3>
                            {index < 4 && (
                              <span className="px-1.5 py-0.5 rounded border border-subtle bg-bg font-mono text-[10px] text-fg-secondary shrink-0">
                                Home
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-fg-muted line-clamp-1 mt-0.5">
                            {project.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => reorderProjects(index, index - 1)}
                          disabled={index === 0}
                          className="p-2 rounded-lg border border-subtle bg-bg hover:bg-surface-hover text-fg-secondary hover:text-fg disabled:opacity-30 disabled:pointer-events-none"
                          title="Move up"
                          aria-label={`Move ${project.title} up`}
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => reorderProjects(index, index + 1)}
                          disabled={index === projects.length - 1}
                          className="p-2 rounded-lg border border-subtle bg-bg hover:bg-surface-hover text-fg-secondary hover:text-fg disabled:opacity-30 disabled:pointer-events-none"
                          title="Move down"
                          aria-label={`Move ${project.title} down`}
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingProject(project)}
                          className="p-2 rounded-lg border border-subtle bg-bg hover:bg-surface-hover text-fg-secondary hover:text-fg"
                          title="Edit project"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(project.id)}
                          className="p-2 rounded-lg border border-subtle bg-bg hover:bg-surface-hover text-fg-secondary hover:text-red-400"
                          title="Delete project"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : activeTab === 'blogs' ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-lg font-semibold">Articles</h2>
                <button
                  onClick={() => setEditingBlog({})}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-fg text-bg text-xs font-medium hover:opacity-85 transition-opacity"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Article</span>
                </button>
              </div>

              <div className="divide-y divide-[var(--border)]">
                {blogs.map((blog) => (
                  <div
                    key={blog.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <h3 className="font-medium text-sm text-fg truncate">{blog.title}</h3>
                      <p className="font-mono text-[11px] text-fg-muted mt-0.5">
                        {blog.created_at ? new Date(blog.created_at).toLocaleDateString() : ''} ·{' '}
                        {blog.read_time || 5} min read
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={async () => {
                          await navigator.clipboard.writeText(
                            `${window.location.origin}/blogs/${blog.id}`
                          );
                          alert('Article link copied!');
                        }}
                        className="p-2 rounded-lg border border-subtle bg-bg hover:bg-surface-hover text-fg-secondary hover:text-fg"
                        title="Copy link"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <a
                        href={`/blogs/${blog.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg border border-subtle bg-bg hover:bg-surface-hover text-fg-secondary hover:text-fg"
                        title="Open article"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => setEditingBlog(blog)}
                        className="p-2 rounded-lg border border-subtle bg-bg hover:bg-surface-hover text-fg-secondary hover:text-fg"
                        title="Edit article"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => blog.id && handleDeleteBlog(blog.id)}
                        className="p-2 rounded-lg border border-subtle bg-bg hover:bg-surface-hover text-fg-secondary hover:text-red-400"
                        title="Delete article"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === 'messages' ? (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-semibold">Inbox Messages</h2>
              {messages.length === 0 ? (
                <p className="text-sm text-fg-muted py-6">
                  No messages yet. Run <code>supabase/migrations/setup.sql</code> in Supabase SQL
                  Editor to store contact form submissions here.
                </p>
              ) : (
                <div className="divide-y divide-[var(--border)]">
                  {messages.map((msg) => (
                    <div key={msg.id} className="py-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-sm font-medium text-fg">{msg.name}</span>
                          <a
                            href={`mailto:${msg.email}`}
                            className="ml-2 font-mono text-xs text-fg-muted hover:text-fg"
                          >
                            {msg.email}
                          </a>
                        </div>
                        <button
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="p-1.5 rounded-md border border-subtle text-fg-muted hover:text-red-400"
                          title="Delete message"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-sm text-fg-secondary whitespace-pre-wrap">{msg.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-subtle">
                <div>
                  <h2 className="font-display text-lg font-semibold">CV File Manager</h2>
                  <p className="text-xs text-fg-muted mt-0.5">
                    Upload a new PDF (or DOCX) here—the main website&apos;s{' '}
                    <span className="font-mono text-fg">/cv</span> Download &amp; Print buttons will
                    automatically serve your latest uploaded file from Supabase.
                  </p>
                </div>
                <Link
                  to="/cv"
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-subtle bg-bg hover:bg-surface-hover text-xs font-mono text-fg w-fit"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open /cv</span>
                </Link>
              </div>

              {cvFeedback && (
                <div
                  className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-xs ${
                    cvFeedback.type === 'success'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-fg'
                      : 'border-red-500/30 bg-red-500/10 text-fg'
                  }`}
                >
                  {cvFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  )}
                  <span className="leading-relaxed">{cvFeedback.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* PDF Upload Card */}
                <div className="rounded-xl border border-subtle bg-bg p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                        Primary Download · PDF
                      </div>
                      <h3 className="font-display text-base font-semibold text-fg mt-1">
                        {cvInfo?.pdfFileName || 'Md_Daud_Ibrahim_CV.pdf'}
                      </h3>
                      <p className="font-mono text-[11px] text-fg-muted mt-1">
                        {cvInfo?.isCustomPdf
                          ? `Custom Supabase PDF · Updated ${
                              cvInfo.pdfUpdatedAt
                                ? new Date(cvInfo.pdfUpdatedAt).toLocaleString()
                                : 'recently'
                            }`
                          : 'Using built-in default ATS PDF'}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[10px] border ${
                        cvInfo?.isCustomPdf
                          ? 'border-emerald-500/40 text-emerald-500'
                          : 'border-subtle text-fg-muted'
                      }`}
                    >
                      {cvInfo?.isCustomPdf ? 'Database' : 'Default'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <label className="cursor-pointer min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-fg text-bg text-xs font-medium hover:opacity-85 transition-opacity">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{cvUploading === 'pdf' ? 'Uploading PDF...' : 'Upload the CV (PDF)'}</span>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        disabled={cvUploading !== null}
                        onChange={(e) => handleUploadCV(e, 'pdf')}
                        className="sr-only"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        cvInfo && triggerFileDownload(cvInfo.pdfUrl, cvInfo.pdfFileName)
                      }
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-subtle bg-surface hover:bg-surface-hover text-xs font-mono text-fg"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Test Download</span>
                    </button>

                    {cvInfo?.isCustomPdf && (
                      <button
                        type="button"
                        onClick={() => handleResetCV('pdf')}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-subtle bg-surface hover:bg-surface-hover text-xs font-mono text-fg-muted hover:text-fg"
                        title="Revert to built-in default PDF"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Optional DOCX Upload Card */}
                <div className="rounded-xl border border-subtle bg-bg p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                        Editable Copy · Word DOCX
                      </div>
                      <h3 className="font-display text-base font-semibold text-fg mt-1">
                        {cvInfo?.docxFileName || 'Md_Daud_Ibrahim_CV.docx'}
                      </h3>
                      <p className="font-mono text-[11px] text-fg-muted mt-1">
                        {cvInfo?.isCustomDocx
                          ? `Custom Supabase DOCX · Updated ${
                              cvInfo.docxUpdatedAt
                                ? new Date(cvInfo.docxUpdatedAt).toLocaleString()
                                : 'recently'
                            }`
                          : 'Using built-in default ATS DOCX'}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[10px] border ${
                        cvInfo?.isCustomDocx
                          ? 'border-emerald-500/40 text-emerald-500'
                          : 'border-subtle text-fg-muted'
                      }`}
                    >
                      {cvInfo?.isCustomDocx ? 'Database' : 'Default'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <label className="cursor-pointer min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-subtle bg-surface hover:bg-surface-hover text-xs font-medium text-fg transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{cvUploading === 'docx' ? 'Uploading DOCX...' : 'Upload DOCX'}</span>
                      <input
                        type="file"
                        accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        disabled={cvUploading !== null}
                        onChange={(e) => handleUploadCV(e, 'docx')}
                        className="sr-only"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        cvInfo && triggerFileDownload(cvInfo.docxUrl, cvInfo.docxFileName)
                      }
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-subtle bg-surface hover:bg-surface-hover text-xs font-mono text-fg"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Test Download</span>
                    </button>

                    {cvInfo?.isCustomDocx && (
                      <button
                        type="button"
                        onClick={() => handleResetCV('docx')}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-subtle bg-surface hover:bg-surface-hover text-xs font-mono text-fg-muted hover:text-fg"
                        title="Revert to built-in default DOCX"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <p className="text-xs font-mono text-fg-muted leading-relaxed">
                Note: Before your first upload, run the updated{' '}
                <code className="text-fg">supabase/migrations/setup.sql</code> once in your Supabase
                SQL Editor to create the <code className="text-fg">site_settings</code> table and{' '}
                <code className="text-fg">documents</code> storage bucket.
              </p>
            </div>
          )}
        </div>
      </div>

      {editingProject && (
        <ProjectModal
          project={editingProject}
          nextDisplayOrder={
            projectOrderSupported
              ? Math.min(1, ...projects.map((p) => p.display_order ?? 1)) - 1
              : undefined
          }
          onClose={() => setEditingProject(null)}
          onSave={async () => {
            await fetchData();
            setEditingProject(null);
          }}
        />
      )}

      {editingBlog && (
        <BlogModal
          blog={editingBlog}
          onClose={() => setEditingBlog(null)}
          onSave={async (data) => {
            await handleSaveBlog(data);
            setEditingBlog(null);
            fetchData();
          }}
        />
      )}
    </div>
  );
};

interface BlogModalProps {
  blog: Partial<Blog>;
  onClose: () => void;
  onSave: (data: Blog) => Promise<void>;
}

const BlogModal: React.FC<BlogModalProps> = ({ blog, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    title: blog?.title || '',
    content: blog?.content || '',
    excerpt: blog?.excerpt || '',
    image_url: blog?.image_url || '',
    read_time: blog?.read_time || 5,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const uploadBlogImage = async (file: File) => {
    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `blog-images/${fileName}`;

      const { error } = await supabase.storage.from('images').upload(filePath, file);
      if (error) throw error;

      const {
        data: { publicUrl },
      } = supabase.storage.from('images').getPublicUrl(filePath);
      return publicUrl;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let imageUrl = formData.image_url;
      if (imageFile) {
        imageUrl = await uploadBlogImage(imageFile);
      }
      await onSave({ ...blog, ...formData, image_url: imageUrl });
    } catch (err) {
      console.error('Error saving blog:', err);
      alert('Error saving article.');
    } finally {
      setSaving(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB');
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setFormData((prev) => ({ ...prev, image_url: (ev.target?.result as string) || '' }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-subtle bg-surface p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-fg">
            {blog?.id ? 'Edit Article' : 'New Article'}
          </h3>
          <button onClick={onClose} className="p-1.5 text-fg-muted hover:text-fg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-fg-muted">
              Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-subtle bg-bg text-sm text-fg focus:border-strong focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-fg-muted">
              Excerpt
            </label>
            <input
              type="text"
              value={formData.excerpt}
              onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-subtle bg-bg text-sm text-fg focus:border-strong focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-fg-muted">
              Cover Image (optional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-xs text-fg-muted"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-fg-muted">
              Content *
            </label>
            <textarea
              required
              rows={9}
              value={formData.content}
              onChange={(e) => {
                const value = e.target.value;
                const words = value.trim().split(/\s+/).filter(Boolean).length;
                setFormData({
                  ...formData,
                  content: value,
                  read_time: Math.max(1, Math.round(words / 200)),
                });
              }}
              className="w-full px-3.5 py-2.5 rounded-lg border border-subtle bg-bg text-sm text-fg focus:border-strong focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-subtle bg-bg text-xs font-mono text-fg-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-5 py-2 rounded-lg bg-fg text-bg text-xs font-medium disabled:opacity-50"
            >
              {uploading ? 'Uploading...' : saving ? 'Saving...' : 'Save Article'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminPanel;
