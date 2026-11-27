import { supabase } from '../lib/supabase';

interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

// Enhanced image upload function for blogs and projects
export const uploadImage = async (file: File, type: 'blog' | 'project' = 'project'): Promise<string> => {
  try {
    console.log(`Starting image upload for ${type}:`, file.name, file.size, file.type);

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      throw new Error('File size must be less than 10MB');
    }

    // Validate file type
    const allowedTypes = [
      'image/jpeg',
      'image/jpg', 
      'image/png', 
      'image/gif', 
      'image/webp',
      'image/svg+xml'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      throw new Error('File must be an image (JPEG, PNG, GIF, WebP, or SVG)');
    }

    const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const folderName = type === 'blog' ? 'blog-images' : 'project-images';
    const filePath = `${folderName}/${fileName}`;

    console.log('Uploading to path:', filePath);

    // First, check if the bucket exists and is accessible
    const { data: buckets, error: bucketError } = await supabase.storage.listBuckets();
    console.log('Available buckets:', buckets, bucketError);

    // Upload file with retry logic
    let uploadAttempts = 0;
    const maxAttempts = 3;
    let uploadError: Error | null = null;

    while (uploadAttempts < maxAttempts) {
      try {
        const { data, error } = await supabase.storage
          .from('images')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false,
            contentType: file.type,
          });

        if (error) {
          console.error(`Upload attempt ${uploadAttempts + 1} failed:`, error);
          uploadError = new Error(error.message);
          uploadAttempts++;
          
          if (uploadAttempts < maxAttempts) {
            // Wait before retrying
            await new Promise(resolve => setTimeout(resolve, 1000 * uploadAttempts));
            continue;
          }
        } else {
          console.log('Upload successful:', data);
          uploadError = null;
          break;
        }
      } catch (err) {
        console.error(`Upload attempt ${uploadAttempts + 1} exception:`, err);
        uploadError = err instanceof Error ? err : new Error(String(err));
        uploadAttempts++;
        
        if (uploadAttempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 1000 * uploadAttempts));
        }
      }
    }

    if (uploadError) {
      throw new Error(`Upload failed after ${maxAttempts} attempts: ${uploadError.message}`);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('images')
      .getPublicUrl(filePath);

    console.log('Generated public URL:', publicUrl);

    if (!publicUrl) {
      throw new Error('Failed to get public URL');
    }

    // Test if the URL is accessible
    try {
      const response = await fetch(publicUrl, { method: 'HEAD' });
      if (!response.ok) {
        console.warn('Image URL may not be immediately accessible:', response.status);
      }
    } catch (fetchError) {
      console.warn('Could not verify image accessibility:', fetchError);
    }

    return publicUrl;
  } catch (error) {
    console.error('Upload error:', error);
    throw new Error(`Failed to upload image: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

// Function to delete an image
export const deleteImage = async (imageUrl: string): Promise<boolean> => {
  try {
    if (!imageUrl) return true;

    // Extract file path from URL
    const urlParts = imageUrl.split('/');
    const fileName = urlParts[urlParts.length - 1];
    const folderName = urlParts[urlParts.length - 2];
    const filePath = `${folderName}/${fileName}`;

    console.log('Deleting image at path:', filePath);

    const { error } = await supabase.storage
      .from('images')
      .remove([filePath]);

    if (error) {
      console.error('Delete error:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Delete image error:', error);
    return false;
  }
};

// Function to validate and check image URL
export const validateImageUrl = async (url: string): Promise<UploadResult> => {
  try {
    if (!url) {
      return { success: false, error: 'No URL provided' };
    }

    const response = await fetch(url, { method: 'HEAD' });
    
    if (response.ok) {
      return { success: true, url };
    } else {
      return { success: false, error: `Image not accessible (${response.status})` };
    }
  } catch (error) {
    return { 
      success: false, 
      error: `Failed to validate image: ${error instanceof Error ? error.message : 'Unknown error'}` 
    };
  }
};

// Function to generate a monochrome editorial fallback image URL
export const getFallbackImageUrl = (type: 'blog' | 'project' = 'project'): string => {
  const label = type === 'blog' ? 'Engineering Note' : 'Project';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800" role="img" aria-label="${label}">
      <rect width="1200" height="800" fill="#111111"/>
      <rect x="80" y="80" width="1040" height="640" rx="24" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="2"/>
      <text x="120" y="380" fill="#f5f5f5" font-family="Georgia, serif" font-style="italic" font-size="64">${label}</text>
      <text x="120" y="450" fill="#737373" font-family="monospace" font-size="22" letter-spacing="4">DAUD IBRAHIM // ARCHIVE</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};
