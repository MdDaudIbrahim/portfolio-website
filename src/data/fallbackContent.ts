import type { ProjectItem } from '../components/Projects';
import type { BlogPostItem } from '../components/Blog';

export const FALLBACK_FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: 29,
    title: 'DNet Meter for Windows',
    description:
      'A modern, high-precision, real-time Internet speed monitor & bandwidth tracker docked seamlessly on your Windows taskbar.\nPermanent, lightweight freeware designed as the premier alternative to DU Meter & NetSpeedMonitor.',
    image_url:
      'https://fkmdrushljuqewbmbjsq.supabase.co/storage/v1/object/public/images/project-images/1795358495364-3rx5.jpeg',
    tags: [],
    demo_link: '',
    code_link: 'https://github.com/MdDaudIbrahim/DNet-Meter',
    created_at: '2026-11-22T14:41:37.267571+00:00',
  },
  {
    id: 28,
    title: 'Pocket Perfumer',
    description:
      'PREMIUM PERFUME DECANTS\n\nLuxury\nFragrances,\nYour Size.\n5ml · 10ml · 15ml authentic designer & niche decants.',
    image_url:
      'https://fkmdrushljuqewbmbjsq.supabase.co/storage/v1/object/public/images/project-images/1795350781488-vjsnmo.png',
    tags: [],
    demo_link: 'https://pocketperfumer.com/',
    code_link: 'https://mddaudibrahim.github.io/POCKET-PERFUMER-BD/',
    created_at: '2026-11-22T12:33:03.490566+00:00',
  },
  {
    id: 27,
    title: 'PDFs to Markdown Converter',
    description:
      'Convert PDFs to Clean Markdown\nDirectly in Your Browser\nExtract text, detect headings, format bullet lists, and reconstruct tables completely offline. Fast, secure, and ready for your LLM, Obsidian, or note-taking workflow.',
    image_url:
      'https://fkmdrushljuqewbmbjsq.supabase.co/storage/v1/object/public/images/project-images/1787855559213-hb2r7n.png',
    tags: ['HTML', 'CSS', 'JS', 'Python'],
    demo_link: 'https://pdf-to-markdown.netlify.app/',
    code_link: '',
    created_at: '2026-08-27T18:32:41.251045+00:00',
  },
  {
    id: 26,
    title: 'ResuMakers',
    description:
      'The resume that gets you hired.\nCreate a professional, ATS-friendly resume in minutes. Tested templates, AI-powered suggestions, and instant PDF download.',
    image_url:
      'https://fkmdrushljuqewbmbjsq.supabase.co/storage/v1/object/public/images/project-images/1771594210914-1dpsn.png',
    tags: ['React'],
    demo_link: 'https://resucvmakers.netlify.app/',
    code_link: '',
    created_at: '2026-02-20T13:30:12.284734+00:00',
  },
];

export const FALLBACK_RECENT_BLOGS: BlogPostItem[] = [
  {
    id: 7,
    title:
      "Get GitHub's FREE Student Pack: Unlock Pro Dev Tools, Cloud Credits & More! Your Ultimate Guide.",
    excerpt:
      'FREE GitHub Student Pack! Get thousands in pro tools: GitHub Pro, Azure, JetBrains & more. Our step-by-step guide shows students how to apply & unlock these amazing resources.',
    content: '',
    image_url: '',
    read_time: 3,
    created_at: '2025-06-01T05:51:55.747323+00:00',
  },
  {
    id: 6,
    title: 'The Rise of Edge AI: Smarter Devices, Faster Decisions, Right Where You Need Them',
    excerpt:
      'Edge AI: Smarter devices, faster decisions. AI on device for instant processing, privacy & offline capability. The future is at the edge.',
    content: '',
    image_url: '',
    read_time: 4,
    created_at: '2025-06-01T05:31:05.257115+00:00',
  },
  {
    id: 5,
    title: "Unlock Your Academic Potential: Google's Gemini 2.5 Pro is FREE for Students! 🚀",
    excerpt:
      'Good news, students! Google is offering free access to its powerful Gemini 2.5 Pro model through the Google AI Pro plan. This is a fantastic opportunity to leverage cutting-edge AI for your studies',
    content: '',
    image_url: '',
    read_time: 2,
    created_at: '2025-05-31T18:08:35.505848+00:00',
  },
];

export async function runWithRetry<T>(
  operation: () => Promise<T>,
  retries = 1,
  delayMs = 450
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await operation();
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  throw lastError;
}
