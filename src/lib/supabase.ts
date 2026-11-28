import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Prevent stalled GET reads from hanging indefinitely (e.g. crawler render timeouts),
// while leaving POST/PUT/PATCH uploads in /admin unrestricted.
const resilientFetch: typeof fetch = async (input, init) => {
  const method = (init?.method || 'GET').toUpperCase();
  if ((method === 'GET' || method === 'HEAD') && !init?.signal) {
    const controller = new AbortController();
    const timer = globalThis.setTimeout(() => controller.abort(), 6500);
    try {
      return await fetch(input, { ...init, signal: controller.signal });
    } finally {
      globalThis.clearTimeout(timer);
    }
  }
  return fetch(input, init);
};

export const supabase = createClient(supabaseUrl, supabaseKey, {
  global: { fetch: resilientFetch },
});

export const adminCredentials = {
  email: import.meta.env.VITE_ADMIN_EMAIL,
  password: import.meta.env.VITE_ADMIN_PASSWORD,
};