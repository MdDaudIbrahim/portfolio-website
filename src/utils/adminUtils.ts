import { supabase } from '../lib/supabase';

export const handleSaveProject = async (project: any) => {
  try {
    if (project.id) {
      const { error } = await supabase
        .from('projects')
        .update(project)
        .eq('id', project.id);
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from('projects')
        .insert([project]);
      if (error) throw error;
    }
    return true;
  } catch (error) {
    console.error('Error saving project:', error);
    return false;
  }
};

export const handleDeleteProject = async (id: number) => {
  try {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting project:', error);
    return false;
  }
};

export const handleSaveBlog = async (blog: any) => {
  try {
    if (blog.id) {
      const { error } = await supabase
        .from('blogs')
        .update(blog)
        .eq('id', blog.id);
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from('blogs')
        .insert([blog]);
      if (error) throw error;
    }
    return true;
  } catch (error) {
    console.error('Error saving blog:', error);
    return false;
  }
};

export const handleDeleteBlog = async (id: number) => {
  try {
    const { error } = await supabase
      .from('blogs')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting blog:', error);
    return false;
  }
};
