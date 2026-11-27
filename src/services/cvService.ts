import { supabase } from '../lib/supabase';

export const DEFAULT_CV_PDF_URL = '/Md_Daud_Ibrahim_CV.pdf';
export const DEFAULT_CV_DOCX_URL = '/Md_Daud_Ibrahim_CV.docx';
export const DEFAULT_CV_PRINT_HTML_URL = '/Md_Daud_Ibrahim_CV.html';

export interface ActiveCVInfo {
  pdfUrl: string;
  pdfFileName: string;
  pdfUpdatedAt: string | null;
  isCustomPdf: boolean;
  docxUrl: string;
  docxFileName: string;
  docxUpdatedAt: string | null;
  isCustomDocx: boolean;
}

const DEFAULT_CV_INFO: ActiveCVInfo = {
  pdfUrl: DEFAULT_CV_PDF_URL,
  pdfFileName: 'Md_Daud_Ibrahim_CV.pdf',
  pdfUpdatedAt: null,
  isCustomPdf: false,
  docxUrl: DEFAULT_CV_DOCX_URL,
  docxFileName: 'Md_Daud_Ibrahim_CV.docx',
  docxUpdatedAt: null,
  isCustomDocx: false,
};

/**
 * Fetch the active CV URLs from Supabase `site_settings`,
 * gracefully falling back to the built-in static CV files in /public.
 */
export async function getActiveCV(): Promise<ActiveCVInfo> {
  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('key, value, updated_at')
      .in('key', ['cv_pdf_url', 'cv_pdf_name', 'cv_docx_url', 'cv_docx_name']);

    if (error || !data || data.length === 0) {
      return DEFAULT_CV_INFO;
    }

    const map = new Map<string, { value: string | null; updated_at: string | null }>();
    for (const row of data) {
      map.set(row.key, { value: row.value, updated_at: row.updated_at });
    }

    const pdfRow = map.get('cv_pdf_url');
    const pdfNameRow = map.get('cv_pdf_name');
    const docxRow = map.get('cv_docx_url');
    const docxNameRow = map.get('cv_docx_name');

    const hasCustomPdf = Boolean(pdfRow?.value);
    const hasCustomDocx = Boolean(docxRow?.value);

    return {
      pdfUrl: hasCustomPdf ? (pdfRow!.value as string) : DEFAULT_CV_PDF_URL,
      pdfFileName:
        (hasCustomPdf && pdfNameRow?.value) || 'Md_Daud_Ibrahim_CV.pdf',
      pdfUpdatedAt: hasCustomPdf ? pdfRow?.updated_at || null : null,
      isCustomPdf: hasCustomPdf,
      docxUrl: hasCustomDocx ? (docxRow!.value as string) : DEFAULT_CV_DOCX_URL,
      docxFileName:
        (hasCustomDocx && docxNameRow?.value) || 'Md_Daud_Ibrahim_CV.docx',
      docxUpdatedAt: hasCustomDocx ? docxRow?.updated_at || null : null,
      isCustomDocx: hasCustomDocx,
    };
  } catch {
    return DEFAULT_CV_INFO;
  }
}

/**
 * Upload a new CV PDF or DOCX file to Supabase Storage (`documents` bucket)
 * and persist its public URL in `public.site_settings`.
 */
export async function uploadCVFile(file: File, kind: 'pdf' | 'docx'): Promise<ActiveCVInfo> {
  const maxBytes = 15 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error('File must be smaller than 15 MB.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (kind === 'pdf' && ext !== 'pdf' && file.type !== 'application/pdf') {
    throw new Error('Please choose a valid PDF (.pdf) file.');
  }
  if (kind === 'docx' && ext !== 'docx' && ext !== 'doc') {
    throw new Error('Please choose a valid Word (.docx) file.');
  }

  const safeExt = kind === 'pdf' ? 'pdf' : 'docx';
  const contentType =
    kind === 'pdf'
      ? 'application/pdf'
      : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const storagePath = `cv/Md_Daud_Ibrahim_CV_${Date.now()}.${safeExt}`;

  const { error: uploadError } = await supabase.storage
    .from('documents')
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType,
    });

  if (uploadError) {
    throw new Error(
      `Storage upload failed (${uploadError.message}). Make sure you ran the latest supabase/migrations/setup.sql in Supabase SQL Editor.`
    );
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from('documents').getPublicUrl(storagePath);

  if (!publicUrl) {
    throw new Error('Could not generate public download URL for uploaded CV.');
  }

  const urlKey = kind === 'pdf' ? 'cv_pdf_url' : 'cv_docx_url';
  const nameKey = kind === 'pdf' ? 'cv_pdf_name' : 'cv_docx_name';
  const now = new Date().toISOString();

  const { error: dbError } = await supabase.from('site_settings').upsert(
    [
      { key: urlKey, value: publicUrl, updated_at: now },
      { key: nameKey, value: file.name, updated_at: now },
    ],
    { onConflict: 'key' }
  );

  if (dbError) {
    throw new Error(
      `Database save failed (${dbError.message}). Make sure you ran the latest supabase/migrations/setup.sql in Supabase SQL Editor.`
    );
  }

  return getActiveCV();
}

/**
 * Reset custom uploaded CV back to the bundled static CV file.
 */
export async function resetCVToDefault(kind: 'pdf' | 'docx'): Promise<ActiveCVInfo> {
  const keys = kind === 'pdf' ? ['cv_pdf_url', 'cv_pdf_name'] : ['cv_docx_url', 'cv_docx_name'];
  const { error } = await supabase.from('site_settings').delete().in('key', keys);
  if (error) {
    throw new Error(`Could not reset CV setting: ${error.message}`);
  }
  return getActiveCV();
}

/**
 * Reliably download either a same-origin or cross-origin (Supabase Storage) CV file
 * with a clean filename instead of navigating away.
 */
export async function triggerFileDownload(url: string, filename: string): Promise<void> {
  try {
    const isExternal = /^https?:\/\//i.test(url) && !url.startsWith(window.location.origin);
    if (!isExternal) {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
  } catch {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}
