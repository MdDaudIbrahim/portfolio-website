import React, { memo, useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Github,
  Linkedin,
  Twitter,
  Facebook,
  Copy,
  Check,
  Send,
  ArrowUpRight,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ScrollReveal, SectionHeading } from './ScrollReveal';

const SOCIAL_LINKS = [
  { icon: Github, label: 'GitHub', handle: '@MdDaudIbrahim', href: 'https://github.com/MdDaudIbrahim' },
  {
    icon: Linkedin,
    label: 'LinkedIn',
    handle: '/in/mddaudibrahim',
    href: 'https://www.linkedin.com/in/mddaudibrahim/',
  },
  { icon: Twitter, label: 'X (Twitter)', handle: '@Daud_1brahim', href: 'https://x.com/Daud_1brahim' },
  { icon: Facebook, label: 'Facebook', handle: 'md.daud05', href: 'https://www.facebook.com/md.daud05' },
];

const Contact = memo(() => {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'saved' | 'mailto'>('idle');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('ur.daudibrahim@gmail.com');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = 'mailto:ur.daudibrahim@gmail.com';
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    setSubmitting(true);
    setStatus('idle');

    try {
      const { error } = await supabase.from('contact_messages').insert([
        {
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
        },
      ]);

      if (error) throw error;

      setStatus('saved');
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      // Graceful fallback to pre-filled mailto if contact_messages table is not created yet
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name.trim()}`);
      const body = encodeURIComponent(
        `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`
      );
      window.location.href = `mailto:ur.daudibrahim@gmail.com?subject=${subject}&body=${body}`;
      setStatus('mailto');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-16 sm:py-24 lg:py-28 border-t border-subtle">
      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        <SectionHeading
          index="07"
          label="Contact"
          title={
            <>
              Let&apos;s build something{' '}
              <span className="editorial-italic font-normal text-[1.12em]">worthwhile</span>.
            </>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Direct Contact Info */}
          <ScrollReveal className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <p className="text-[15px] text-fg-secondary leading-relaxed">
                Looking for a Full-Stack Developer or Applied AI/ML intern/junior engineer? Reach
                out directly—I respond quickly to hiring teams, founders, and collaborators.
              </p>

              {/* Copy Email Card */}
              <div className="card-surface rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                      Direct Email
                    </div>
                    <a
                      href="mailto:ur.daudibrahim@gmail.com"
                      className="min-h-[36px] inline-flex items-center text-sm font-medium text-fg hover:opacity-75 transition-opacity break-all"
                    >
                      ur.daudibrahim@gmail.com
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="w-11 h-11 inline-flex items-center justify-center rounded-lg border border-subtle bg-bg hover:bg-surface-hover text-fg transition-colors shrink-0"
                    title="Copy email address"
                    aria-label="Copy email address"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <div className="pt-3 border-t border-subtle space-y-1.5 text-xs text-fg-secondary">
                  <a
                    href="tel:+8801600004544"
                    className="min-h-[36px] flex items-center gap-2.5 hover:text-fg transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-fg-muted shrink-0" />
                    <span className="font-mono">+880 1600-004544</span>
                  </a>
                  <div className="min-h-[32px] flex items-center gap-2.5">
                    <MapPin className="w-3.5 h-3.5 text-fg-muted shrink-0" />
                    <span>Dhaka, Bangladesh · Open to Remote &amp; Relocation</span>
                  </div>
                </div>
              </div>

              {/* Social Links Grid (1-col on narrow mobile so handles never truncate) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SOCIAL_LINKS.map(({ icon: Icon, label, handle, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-surface rounded-xl px-4 py-3 min-h-[54px] flex items-center justify-between gap-2.5 group hover:bg-surface-hover/60"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 text-fg shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-fg">{label}</div>
                        <div className="font-mono text-[11px] text-fg-muted truncate">{handle}</div>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-fg-muted group-hover:text-fg shrink-0 transition-colors" />
                  </a>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* Right Message Form */}
          <ScrollReveal className="lg:col-span-7" delay={0.08}>
            <form
              onSubmit={handleSubmit}
              className="card-surface rounded-2xl p-6 sm:p-8 space-y-5 h-full flex flex-col justify-between"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-subtle">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-fg">Send a message</h3>
                    <p className="text-xs text-fg-muted mt-0.5">
                      Roles, collaborations, or technical questions.
                    </p>
                  </div>
                  <Mail className="w-4 h-4 text-fg-muted" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[11px] uppercase tracking-[0.12em] text-fg-muted"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-subtle bg-bg text-sm text-fg placeholder:text-fg-muted focus:border-strong focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[11px] uppercase tracking-[0.12em] text-fg-muted"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-subtle bg-bg text-sm text-fg placeholder:text-fg-muted focus:border-strong focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[11px] uppercase tracking-[0.12em] text-fg-muted"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me about the role, team, or project..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-subtle bg-bg text-sm text-fg placeholder:text-fg-muted focus:border-strong focus:outline-none transition-colors resize-none"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-2">
                {status === 'saved' && (
                  <p className="text-xs font-mono text-emerald-500">
                    Message received — thank you! I&apos;ll get back to you shortly.
                  </p>
                )}
                {status === 'mailto' && (
                  <p className="text-xs font-mono text-fg-secondary">
                    Opened your mail app to send directly to ur.daudibrahim@gmail.com.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-fg text-bg text-sm font-medium hover:opacity-85 transition-opacity disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>
              </div>
            </form>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
});

Contact.displayName = 'Contact';

export default Contact;
