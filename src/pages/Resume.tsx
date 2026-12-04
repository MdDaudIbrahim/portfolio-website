import { useEffect, useRef, useState, memo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Printer,
} from 'lucide-react';
import {
  DEFAULT_CV_DOCX_URL,
  DEFAULT_CV_PDF_URL,
  DEFAULT_CV_PRINT_HTML_URL,
  getActiveCV,
  triggerFileDownload,
  type ActiveCVInfo,
} from '../services/cvService';
import { usePageMeta } from '../hooks/usePageMeta';

const SKILL_GROUPS = [
  {
    label: 'Programming Languages',
    items: 'C++, Java, Python, R, JavaScript, TypeScript, SQL, PL/SQL',
  },
  {
    label: 'Web Development',
    items: 'React.js, Next.js, Node.js, REST APIs, HTML, CSS, Tailwind CSS',
  },
  {
    label: 'Databases',
    items: 'MongoDB, MySQL, Supabase, Firebase, Oracle',
  },
  {
    label: 'ML, Data Science & Computer Vision',
    items: 'PyTorch, Torchvision, OpenCV, Pandas, NumPy, Matplotlib, Seaborn, ggplot2, RStudio',
  },
  {
    label: 'AI & Generative AI',
    items: 'LLMs, Prompt Engineering, RAG, AI API Integration, Hugging Face, Ollama, LM Studio',
  },
  {
    label: 'Tools & Platforms',
    items: 'Git, GitHub, VS Code, Linux, Jupyter Notebook, Docker, MATLAB, Microsoft Excel, Antigravity',
  },
];

const HIGHLIGHTED_PROJECTS = [
  {
    name: 'PocketPerfumer (Client Project)',
    stack: 'React.js, TypeScript, Tailwind CSS, Supabase, Three.js, Gemini API',
    linkLabel: 'pocketperfumer.com',
    linkUrl: 'https://pocketperfumer.com/',
    description:
      'Commercial perfume decant storefront (5ml, 10ml, 15ml) featuring interactive Three.js 3D visuals, an AI Scent Finder, Supabase order/inventory management with admin analytics and live alerts, and checkout for bKash, Nagad, and nationwide COD.',
  },
  {
    name: 'VoiceMenu (Personal Project)',
    stack: 'React.js, TypeScript, Tailwind CSS, Supabase (SQL), Gemini API, QR Code APIs',
    linkLabel: 'voicemenu.app',
    linkUrl: 'https://voicemenu.app/',
    description:
      'Browser-based QR dining platform powered by Gemini Live API for conversational voice ordering without app installs, complete with multi-table QR routing, a real-time owner dashboard and menu editor, and Supabase SQL order tracking.',
  },
  {
    name: 'Daily-Life-Tracker',
    stack:
      'React.js, TypeScript, Tailwind CSS, Firebase Auth, Supabase (PostgreSQL), Recharts, OpenAI API',
    linkLabel: 'daily-life-trackers.netlify.app',
    linkUrl: 'https://daily-life-trackers.netlify.app/',
    description:
      'Full-stack task, budget, course, and routine tracker pairing Firebase Auth with a Supabase PostgreSQL backend, interactive Recharts expense analytics, CSV/report exports, and OpenAI-powered daily productivity insights.',
  },
  {
    name: 'DNet Meter for Windows',
    stack: 'Python, PyQt6, psutil, Windows Registry API, PyInstaller',
    linkLabel: 'github.com/MdDaudIbrahim/DNet-Meter',
    linkUrl: 'https://github.com/MdDaudIbrahim/DNet-Meter',
    description:
      'Lightweight Windows 10/11 taskbar bandwidth monitor with PyQt6 frameless overlays, tray controls, real-time psutil telemetry, live usage analytics, Windows Registry auto-start, and a standalone .exe setup installer.',
  },
  {
    name: 'AI README Generator',
    stack: 'React.js, TypeScript, Vite, Gemini / OpenAI / Anthropic APIs',
    linkLabel: 'ai-readme-generator-github.netlify.app',
    linkUrl: 'https://ai-readme-generator-github.netlify.app/',
    description:
      'Client-side GitHub docs generator that inspects public repositories to produce structured Markdown READMEs with multi-LLM provider support (Gemini, OpenAI, Anthropic) and user-supplied API keys kept strictly in-browser.',
  },
  {
    name: 'PDFs to Markdown Converter',
    stack: 'JavaScript, HTML5, CSS3, PDF.js (WebAssembly), Python (MarkItDown)',
    linkLabel: 'pdf-to-markdown.netlify.app',
    linkUrl: 'https://pdf-to-markdown.netlify.app/',
    description:
      '100% client-side offline PDF-to-Markdown converter that extracts text, detects headings, formats lists, and reconstructs tables inside the browser for LLM and note-taking workflows.',
  },
  {
    name: 'Generate Professional Medical Documents (BMDS)',
    stack: 'HTML5, CSS3, Tailwind CSS, JavaScript',
    linkLabel: 'bd-medical-document-generator.netlify.app',
    linkUrl: 'https://bd-medical-document-generator.netlify.app/',
    description:
      'Bilingual medical prescription documentation generator tailored for Bangladeshi healthcare professionals, offering structured templates and smart auto-fill for 20+ common medical conditions.',
  },
  {
    name: "Chef's Rooftop",
    stack: 'HTML5, CSS3, JavaScript',
    linkLabel: 'chefs-rooftop.netlify.app',
    linkUrl: 'https://chefs-rooftop.netlify.app/',
    description:
      'Responsive restaurant web application designed to present rooftop dining menus, visual ambiance, and brand experience across desktop and mobile devices.',
  },
  {
    name: 'Movie-Anime-Picker',
    stack: 'React.js, TypeScript, Tailwind CSS, Framer Motion',
    linkLabel: 'mddaudibrahim.github.io/Movie-Anime-Picker',
    linkUrl: 'https://mddaudibrahim.github.io/Movie-Anime-Picker/',
    description:
      'Interactive mood-based movie and anime selector web application that recommends titles based on user preferences.',
  },
  {
    name: 'Excel Data Filter Report Tool',
    stack: 'HTML5, Tailwind CSS, JavaScript',
    linkLabel: 'excle-data-management.netlify.app',
    linkUrl: 'https://excle-data-management.netlify.app/',
    description:
      'Mobile-friendly browser utility for filtering and copying Excel report data directly on smartphones without needing to open the native Excel application.',
  },
];

const Resume = memo(() => {
  const [copied, setCopied] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [downloading, setDownloading] = useState<'pdf' | 'docx' | null>(null);
  const [cvInfo, setCvInfo] = useState<ActiveCVInfo>({
    pdfUrl: DEFAULT_CV_PDF_URL,
    pdfFileName: 'Md_Daud_Ibrahim_CV.pdf',
    pdfUpdatedAt: null,
    isCustomPdf: false,
    docxUrl: DEFAULT_CV_DOCX_URL,
    docxFileName: 'Md_Daud_Ibrahim_CV.docx',
    docxUpdatedAt: null,
    isCustomDocx: false,
  });
  const printFrameRef = useRef<HTMLIFrameElement | null>(null);
  const printBlobUrlRef = useRef<string | null>(null);

  usePageMeta({
    title: 'CV — Md. Daud Ibrahim | Full-Stack Developer, AI/ML Engineer & Data Analysis',
    description:
      'Downloadable ATS-friendly CV of Md. Daud Ibrahim (BSc CSE @ AIUB, Dhaka, Bangladesh)—skills, Dada Trading House IT reporting experience, and 10+ deployed software projects.',
    path: '/cv',
    image: 'https://daudibrahim.com/assets/md-daud-ibrahim-formal.jpg',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;
    getActiveCV().then((info) => {
      if (active) setCvInfo(info);
    });
    return () => {
      active = false;
      if (printFrameRef.current && printFrameRef.current.parentNode) {
        printFrameRef.current.parentNode.removeChild(printFrameRef.current);
        printFrameRef.current = null;
      }
      if (printBlobUrlRef.current) {
        URL.revokeObjectURL(printBlobUrlRef.current);
        printBlobUrlRef.current = null;
      }
    };
  }, []);

  const handleDownload = async (kind: 'pdf' | 'docx') => {
    if (downloading) return;
    setDownloading(kind);
    try {
      if (kind === 'pdf') {
        await triggerFileDownload(cvInfo.pdfUrl, cvInfo.pdfFileName);
      } else {
        await triggerFileDownload(cvInfo.docxUrl, cvInfo.docxFileName);
      }
    } finally {
      setDownloading(null);
    }
  };

  const handlePrintCV = async () => {
    if (printing) return;
    setPrinting(true);

    try {
      if (printFrameRef.current && printFrameRef.current.parentNode) {
        printFrameRef.current.parentNode.removeChild(printFrameRef.current);
      }
      if (printBlobUrlRef.current) {
        URL.revokeObjectURL(printBlobUrlRef.current);
        printBlobUrlRef.current = null;
      }

      // If Admin uploaded a custom PDF, fetch it as a same-origin Blob so printing prints the exact uploaded PDF;
      // otherwise print the pixel-identical built-in ATS CV HTML template.
      let srcUrl = DEFAULT_CV_PRINT_HTML_URL;
      if (cvInfo.isCustomPdf) {
        const res = await fetch(cvInfo.pdfUrl);
        if (!res.ok) throw new Error('Could not fetch uploaded CV PDF');
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        printBlobUrlRef.current = blobUrl;
        srcUrl = blobUrl;
      }

      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.style.visibility = 'hidden';
      iframe.title = 'Print Md. Daud Ibrahim CV';
      iframe.src = srcUrl;

      iframe.onload = () => {
        setPrinting(false);
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch {
          window.open(cvInfo.pdfUrl, '_blank', 'noopener,noreferrer');
        }
      };

      iframe.onerror = () => {
        setPrinting(false);
        window.open(cvInfo.pdfUrl, '_blank', 'noopener,noreferrer');
      };

      printFrameRef.current = iframe;
      document.body.appendChild(iframe);
    } catch {
      setPrinting(false);
      window.open(cvInfo.pdfUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('ur.daudibrahim@gmail.com');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <main className="min-h-screen bg-bg text-fg pt-24 sm:pt-28 pb-20 sm:pb-24 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        {/* Top Utility & Direct CV Download Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 sm:mb-8 no-print">
          <Link
            to="/"
            className="min-h-[40px] inline-flex items-center gap-2 font-mono text-xs text-fg-muted hover:text-fg transition-colors w-fit"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back home</span>
          </Link>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleDownload('pdf')}
              disabled={downloading !== null}
              className="col-span-2 sm:col-span-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg btn-primary text-xs font-medium disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloading === 'pdf' ? 'Downloading...' : 'Download ATS CV (PDF)'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleDownload('docx')}
              disabled={downloading !== null}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-subtle bg-surface hover:bg-surface-hover hover:border-strong text-xs font-mono text-fg transition-colors disabled:opacity-60"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{downloading === 'docx' ? 'Saving...' : 'DOCX'}</span>
            </button>

            <button
              onClick={handlePrintCV}
              disabled={printing}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-subtle bg-surface hover:bg-surface-hover hover:border-strong text-xs font-mono text-fg transition-colors disabled:opacity-60"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{printing ? 'Preparing...' : 'Print CV'}</span>
            </button>

            <button
              onClick={copyEmail}
              className="col-span-2 sm:col-span-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-subtle bg-surface hover:bg-surface-hover hover:border-strong text-xs font-mono text-fg-secondary hover:text-fg transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-fg" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Email copied' : 'Copy email'}</span>
            </button>
          </div>
        </div>

        {/* Clean ATS-Friendly Editorial Resume Sheet */}
        <article className="card-surface rounded-2xl p-5 sm:p-11 space-y-8 sm:space-y-9 print-clean">
          {/* Header with Actual Photograph */}
          <header className="pb-7 sm:pb-8 border-b border-subtle space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-fg">
                  Md. Daud Ibrahim
                </h1>
                <p className="text-sm sm:text-base text-fg-secondary font-medium">
                  Full-Stack Developer · AI/ML Engineer · Data Analysis
                </p>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] sm:text-xs text-fg-muted">
                  <Calendar className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>Available for Internship / Job Opportunities from January 2027</span>
                </p>
              </div>

              <img
                src="/assets/md-daud-ibrahim-formal.jpg"
                alt="Md. Daud Ibrahim — Formal Portrait, BSc CSE Student at AIUB, Dhaka, Bangladesh"
                className="w-16 h-20 sm:w-20 sm:h-24 rounded-lg object-cover object-top border border-subtle shrink-0 bg-white"
                loading="eager"
              />
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs font-mono text-fg-muted">
                <span className="min-h-[34px] inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  Dhaka, Bangladesh
                </span>
                <a
                  href="mailto:ur.daudibrahim@gmail.com"
                  className="min-h-[34px] inline-flex items-center gap-1.5 hover:text-fg transition-colors break-all"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  ur.daudibrahim@gmail.com
                </a>
                <a
                  href="tel:+8801600004544"
                  className="min-h-[34px] inline-flex items-center gap-1.5 hover:text-fg transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  +880 1600-004544
                </a>
              </div>

              <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs font-mono text-fg-secondary">
                <a
                  href="https://daudibrahim.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[34px] inline-flex items-center gap-1.5 hover:text-fg transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  daudibrahim.com
                </a>
                <a
                  href="https://github.com/MdDaudIbrahim"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[34px] inline-flex items-center gap-1.5 hover:text-fg transition-colors"
                >
                  <Github className="w-3.5 h-3.5 shrink-0" />
                  github.com/MdDaudIbrahim
                </a>
                <a
                  href="https://www.linkedin.com/in/mddaudibrahim/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[34px] inline-flex items-center gap-1.5 hover:text-fg transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5 shrink-0" />
                  linkedin.com/in/mddaudibrahim
                </a>
              </div>
            </div>
          </header>

          {/* Professional Summary */}
          <section className="space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-fg-muted">
              Professional Summary
            </h2>
            <p className="text-sm sm:text-[15px] text-fg-secondary leading-[1.75]">
              Computer Science &amp; Engineering undergraduate at AIUB (Expected 2027), focused on
              Full-Stack Web Development, Applied AI/LLMs, Computer Vision, and Data Analysis. Built
              and deployed 10+ web applications, AI-powered tools, and desktop utilities using
              React.js, Next.js, TypeScript, Node.js, Python, PyTorch, SQL, and Supabase, alongside
              hands-on experience in telecom IT operations.
            </p>
          </section>

          {/* Education */}
          <section className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-fg-muted pb-2 border-b border-subtle">
              Education
            </h2>

            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <div>
                  <h3 className="font-display text-base font-semibold text-fg">
                    BSc in Computer Science &amp; Engineering
                  </h3>
                  <p className="text-sm text-fg-secondary">
                    American International University-Bangladesh (AIUB) · Dhaka, Bangladesh · CGPA
                    3.30 / 4.00
                  </p>
                </div>
                <span className="font-mono text-xs text-fg-muted tabular-nums">
                  2022 (Sep) – Expected 2027
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <div>
                  <h3 className="font-display text-base font-semibold text-fg">
                    Higher Secondary Certificate (HSC), Science
                  </h3>
                  <p className="text-sm text-fg-secondary">
                    Giasuddin Islamic Model College, Narayangonj · GPA 5.00 / 5.00
                  </p>
                </div>
                <span className="font-mono text-xs text-fg-muted tabular-nums">2019 — 2021</span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <div>
                  <h3 className="font-display text-base font-semibold text-fg">
                    Secondary School Certificate (SSC), Science
                  </h3>
                  <p className="text-sm text-fg-secondary">
                    Siddhirganj Reboti Mohan Pilot School and College, Narayangonj · GPA 4.83 / 5.00
                  </p>
                </div>
                <span className="font-mono text-xs text-fg-muted tabular-nums">2017 — 2019</span>
              </div>
            </div>
          </section>

          {/* Work Experience */}
          <section className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-fg-muted pb-2 border-b border-subtle">
              Work Experience
            </h2>

            <div className="space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <h3 className="font-display text-base sm:text-lg font-semibold text-fg">
                  IT Assistant (Part-Time)
                </h3>
                <span className="font-mono text-xs text-fg-muted tabular-nums">
                  Apr 2025 – Present
                </span>
              </div>
              <p className="text-sm text-fg-secondary font-medium">
                <strong className="font-semibold text-fg">Dada Trading House</strong> (Official
                Distributor of <strong className="font-semibold text-fg">Robi Axiata Limited</strong>
                ) · Dhaka, Bangladesh
              </p>
              <ul className="space-y-1.5 pt-1 text-sm text-fg-secondary">
                <li className="flex items-start gap-2.5">
                  <span className="w-1 h-1 rounded-full bg-fg-muted mt-2.5 shrink-0" />
                  <span>
                    Manage end-to-end operational data reporting by extracting technical datasets
                    from distribution web portals, cleaning, sorting, and structuring spreadsheets
                    in Microsoft Excel, and delivering hourly performance summaries across daily
                    12-hour cycles.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1 h-1 rounded-full bg-fg-muted mt-2.5 shrink-0" />
                  <span>
                    Support telecom distribution marketing campaigns through promotional poster
                    design, structured report generation, and timely operational visibility.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1 h-1 rounded-full bg-fg-muted mt-2.5 shrink-0" />
                  <span>
                    Maintain day-to-day IT operations, routine system checks, and technical
                    troubleshooting to keep distribution workflows running reliably.
                  </span>
                </li>
              </ul>
            </div>
          </section>

          {/* Technical Skills */}
          <section className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-fg-muted pb-2 border-b border-subtle">
              Technical Skills
            </h2>

            <div className="space-y-3.5">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.label}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-5 text-sm leading-relaxed"
                >
                  <div className="sm:col-span-4 font-medium text-fg">{group.label}</div>
                  <div className="sm:col-span-8 text-fg-secondary">{group.items}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Selected Projects */}
          <section className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-fg-muted pb-2 border-b border-subtle">
              Selected Projects
            </h2>

            <div className="space-y-4">
              {HIGHLIGHTED_PROJECTS.map((project) => (
                <div key={project.name} className="space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <h3 className="font-display text-base font-semibold text-fg">
                        {project.name}
                      </h3>
                      <span className="font-mono text-[11px] text-fg-muted">
                        — {project.stack}
                      </span>
                    </div>
                    <a
                      href={project.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs text-fg-muted hover:text-fg transition-colors shrink-0"
                    >
                      <span>{project.linkLabel}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-sm text-fg-secondary leading-relaxed">
                    {project.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Activities & Interests */}
          <section className="space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-fg-muted pb-2 border-b border-subtle">
              Activities &amp; Interests
            </h2>
            <ul className="space-y-1.5 text-sm text-fg-secondary">
              <li>
                · <span className="font-medium text-fg">Activities</span> — Member at Engineering
                Students Association of Bangladesh (ESAB AIUB) · Maintains 30+ public repositories
                &amp; developer tools on GitHub.
              </li>
              <li>
                · <span className="font-medium text-fg">Interests</span> — Applied AI &amp; LLMs ·
                Full-Stack Development · Computer Vision · Stock Market Analysis &amp; Trading ·
                Quantitative Finance · Open-Source Development
              </li>
            </ul>
          </section>

          {/* Languages & Soft Skills */}
          <section className="space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-fg-muted pb-2 border-b border-subtle">
              Languages &amp; Soft Skills
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 text-sm text-fg-secondary">
              <div className="sm:col-span-5 space-y-1">
                <div>
                  <span className="font-medium text-fg">Bangla</span> — Native
                </div>
                <div>
                  <span className="font-medium text-fg">English</span> — Professional
                </div>
                <div>
                  <span className="font-medium text-fg">Hindi</span> — Conversational
                </div>
              </div>
              <div className="sm:col-span-7 sm:border-l sm:border-subtle sm:pl-5 space-y-1">
                <div>Problem-Solving · Analytical Thinking · Quick Learner</div>
                <div>Attention to Detail · Team Collaboration · Adaptability</div>
              </div>
            </div>
          </section>
        </article>
      </div>
    </main>
  );
});

Resume.displayName = 'Resume';

export default Resume;
