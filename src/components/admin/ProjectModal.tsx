import React, { useState } from 'react';
import { X, Image as ImageIcon, Plus, Trash2, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface EditableProject {
  id?: number;
  title?: string;
  description?: string;
  image_url?: string;
  tags?: string[];
  demo_link?: string;
  code_link?: string;
  display_order?: number | null;
}

interface ProjectModalProps {
  project: EditableProject;
  nextDisplayOrder?: number;
  onClose: () => void;
  onSave: () => void | Promise<void>;
}

const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  nextDisplayOrder,
  onClose,
  onSave,
}) => {
  const originalImageUrl = project?.image_url || '';
  const [formData, setFormData] = useState({
    title: project?.title || '',
    description: project?.description || '',
    image_url: originalImageUrl,
    tags: project?.tags || ([] as string[]),
    demo_link: project?.demo_link || '',
    code_link: project?.code_link || '',
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [newTag, setNewTag] = useState('');

  const removeReplacedStorageImage = async (oldUrl: string, newUrl: string) => {
    if (!oldUrl || oldUrl === newUrl) return;
    const marker = '/storage/v1/object/public/images/';
    const idx = oldUrl.indexOf(marker);
    if (idx === -1) return;
    const storagePath = decodeURIComponent(oldUrl.slice(idx + marker.length).split('?')[0]);
    if (!storagePath) return;
    try {
      await supabase.storage.from('images').remove([storagePath]);
    } catch {
      // Ignore storage cleanup errors so saving the project always succeeds
    }
  };

  const uploadImage = async (file: File) => {
    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `project-images/${fileName}`;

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
        imageUrl = await uploadImage(imageFile);
      }

      const projectData = { ...formData, image_url: imageUrl };

      if (project?.id) {
        const { error } = await supabase
          .from('projects')
          .update(projectData)
          .eq('id', project.id);
        if (error) throw error;
        await removeReplacedStorageImage(originalImageUrl, imageUrl);
      } else {
        const payload =
          typeof nextDisplayOrder === 'number'
            ? { ...projectData, display_order: nextDisplayOrder }
            : projectData;
        const { error } = await supabase.from('projects').insert([payload]);
        if (error) throw error;
      }

      await onSave();
    } catch (error) {
      console.error('Error saving project:', error);
      alert('Error saving project. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setFormData((prev) => ({ ...prev, image_url: '' }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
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

  const addTag = () => {
    const trimmed = newTag.trim();
    if (trimmed && !formData.tags.includes(trimmed)) {
      setFormData((prev) => ({ ...prev, tags: [...prev.tags, trimmed] }));
      setNewTag('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="rounded-2xl border border-subtle bg-surface p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-5">
        <div className="flex justify-between items-center">
          <h3 className="font-display text-lg font-bold text-fg">
            {project?.id ? 'Edit Project' : 'Create Project'}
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
              Description *
            </label>
            <textarea
              required
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-subtle bg-bg text-sm text-fg focus:border-strong focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-fg-muted">
              Project Image
            </label>
            {!formData.image_url ? (
              <label className="border border-dashed border-strong rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer hover:bg-surface-hover transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <ImageIcon className="w-5 h-5 text-fg-muted" />
                <span className="text-xs text-fg-secondary">Click to upload (PNG, JPG, WebP)</span>
              </label>
            ) : (
              <div className="space-y-2.5">
                <div className="relative rounded-xl border border-subtle bg-bg overflow-hidden">
                  <img
                    src={formData.image_url}
                    alt="Preview"
                    className="w-full max-h-52 object-contain mx-auto block"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    title="Delete current image"
                    aria-label="Delete current image"
                    className="absolute top-2.5 right-2.5 w-8 h-8 inline-flex items-center justify-center rounded-lg bg-neutral-950/85 hover:bg-red-600 text-white border border-white/25 shadow-md transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="cursor-pointer min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-subtle bg-bg hover:bg-surface-hover text-xs font-mono text-fg transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Replace Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/35 bg-red-500/10 hover:bg-red-500/20 text-xs font-mono text-red-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Image</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-fg-muted">
              Tags
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="Add technology tag..."
                className="flex-1 px-3.5 py-2 rounded-lg border border-subtle bg-bg text-sm text-fg focus:border-strong focus:outline-none"
              />
              <button
                type="button"
                onClick={addTag}
                className="px-3.5 py-2 rounded-lg border border-subtle bg-bg hover:bg-surface-hover text-fg"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {formData.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-md border border-subtle bg-bg font-mono text-xs text-fg-secondary inline-flex items-center gap-1.5"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, tags: formData.tags.filter((t) => t !== tag) })
                    }
                    className="hover:text-fg"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-fg-muted">
                Demo Link
              </label>
              <input
                type="url"
                value={formData.demo_link}
                onChange={(e) => setFormData({ ...formData, demo_link: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-subtle bg-bg text-sm text-fg focus:border-strong focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-fg-muted">
                Code Link
              </label>
              <input
                type="url"
                value={formData.code_link}
                onChange={(e) => setFormData({ ...formData, code_link: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-subtle bg-bg text-sm text-fg focus:border-strong focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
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
              {uploading ? 'Uploading...' : saving ? 'Saving...' : 'Save Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectModal;
