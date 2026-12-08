'use client';

import { FormEvent, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { Calendar, Instagram, Linkedin, Mail, Send, User } from 'lucide-react';
import { BODY, SECTION_TITLE, TITLE_ACCENT } from "@/lib/typography";
import { splitAccentHeading } from "@/lib/accent-heading";
import { cn } from "@/lib/utils";

interface HomeContactSectionProps {
  isEnabled: boolean;
  heading: string;
  intro: string;
  email: string;
  instagramUrl: string;
  linkedinUrl: string;
}

export default function HomeContactSection({
  isEnabled,
  heading,
  intro,
  email,
  instagramUrl,
  linkedinUrl,
}: HomeContactSectionProps) {
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const reduced = useReducedMotion() ?? false;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isEnabled || submitting) return;

    setSubmitting(true);
    setStatus(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email: senderEmail,
          message,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        setStatus({ ok: false, text: result.error || 'Failed to send message.' });
        return;
      }

      setStatus({ ok: true, text: result.message || 'Message sent successfully.' });
      setName('');
      setSenderEmail('');
      setMessage('');
    } catch {
      setStatus({ ok: false, text: 'Something went wrong while sending your message.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="home-contact-heading"
      className="relative w-full overflow-hidden bg-white px-5 py-12 sm:px-6 md:py-36"
    >
      {/* Sky background with top white fade transition */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
        <Image
          src="/Home/hero-bg-sky.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-bottom opacity-85"
        />
        <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-white via-white/80 to-transparent md:h-64" />
        {/* Subtle concentric rings behind the card */}
        <motion.div
          animate={reduced ? undefined : { scale: [1, 1.035, 1], opacity: [0.45, 0.72, 0.45] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/45 md:h-[700px] md:w-[700px]"
        />
        <motion.div
          animate={reduced ? undefined : { scale: [1, 1.045, 1], opacity: [0.3, 0.55, 0.3] }}
          transition={{ duration: 9, delay: 0.8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-1/2 top-1/2 h-[760px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30 md:h-[980px] md:w-[980px]"
        />
      </div>

      {/* Smooth eased fade to white before the footer so there is no hard seam */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-48 md:h-72"
        style={{
          background:
            'linear-gradient(to top, #ffffff 0%, #ffffff 16%, rgba(255,255,255,0.88) 38%, rgba(255,255,255,0.45) 68%, rgba(255,255,255,0) 100%)',
        }}
      />

      {/* Centered frosted card */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 28, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto w-full max-w-[460px] rounded-[28px] border border-white/90 bg-gradient-to-b from-[#e0f2fe]/85 via-white/95 to-white p-6 shadow-[0_24px_70px_-12px_rgba(14,14,44,0.12)] backdrop-blur-xl sm:p-8"
      >
        <motion.div
          whileHover={reduced ? undefined : { rotate: -8, scale: 1.08 }}
          transition={{ type: 'spring', stiffness: 360, damping: 18 }}
          className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-black/5 bg-white shadow-[0_6px_18px_rgba(0,0,0,0.06)]"
        >
          <Mail className="h-5 w-5 text-[#0b0b0c]" />
        </motion.div>

        <h2 id="home-contact-heading" className={cn(SECTION_TITLE, "text-center")}>
          {splitAccentHeading(heading).before}<span className={TITLE_ACCENT}>{splitAccentHeading(heading).accent}</span>{splitAccentHeading(heading).after}
        </h2>
        <p className={cn(BODY, "mx-auto mt-3 max-w-[28rem] text-center")}>
          {intro}
        </p>

        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3">
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="h-11 w-full rounded-xl border border-black/[0.06] bg-black/[0.04] pl-10 pr-4 text-sm text-[#0b0b0c] placeholder:text-black/40 transition focus:border-[#0020d7]/40 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
            <input
              type="email"
              required
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              placeholder="Email"
              className="h-11 w-full rounded-xl border border-black/[0.06] bg-black/[0.04] pl-10 pr-4 text-sm text-[#0b0b0c] placeholder:text-black/40 transition focus:border-[#0020d7]/40 focus:bg-white focus:outline-none"
            />
          </div>

          <textarea
            required
            minLength={10}
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell me about your project..."
            className="w-full resize-none rounded-xl border border-black/[0.06] bg-black/[0.04] px-3.5 py-3 text-sm text-[#0b0b0c] placeholder:text-black/40 transition focus:border-[#0020d7]/40 focus:bg-white focus:outline-none"
          />

          <motion.button
            type="submit"
            disabled={!isEnabled || submitting}
            whileHover={reduced || !isEnabled || submitting ? undefined : { scale: 1.015 }}
            whileTap={reduced || !isEnabled || submitting ? undefined : { scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className="group mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#1f2430] to-[#0b0b0c] text-sm font-medium text-white shadow-[0_10px_24px_rgba(11,11,12,0.18)] transition hover:from-[#0020d7] hover:to-[#0018a8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{submitting ? 'Sending...' : 'Send Message'}</span>
            <Send className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </motion.button>

          {status ? (
            <p
              className={`text-center text-xs font-medium ${
                status.ok ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              {status.text}
            </p>
          ) : null}
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-black/40">
          <span className="h-px flex-1 bg-black/10" />
          <span>Or reach out via</span>
          <span className="h-px flex-1 bg-black/10" />
        </div>

        <div className="grid grid-cols-4 gap-2.5" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
          <button
            type="button"
            data-cal-link="abinvarghese"
            data-cal-config='{"layout":"month_view"}'
            onClick={async () => {
              try {
                const { getCalApi } = await import('@calcom/embed-react');
                const cal = await getCalApi();
                cal('modal', { calLink: 'abinvarghese' });
              } catch {
                window.open('https://cal.com/abinvarghese', '_blank', 'noopener,noreferrer');
              }
            }}
            aria-label="Book a call"
            title="Book a call"
            className="flex h-10 items-center justify-center rounded-xl border border-black/[0.07] bg-white text-[#0b0b0c] shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-black/20 hover:bg-black/[0.02] hover:shadow-sm active:scale-95"
          >
            <Calendar className="h-4 w-4" />
          </button>
          <Link
            href={`mailto:${email}`}
            aria-label="Email Abin"
            className="flex h-10 items-center justify-center rounded-xl border border-black/[0.07] bg-white text-[#0b0b0c] shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-black/20 hover:bg-black/[0.02] hover:shadow-sm active:scale-95"
          >
            <Mail className="h-4 w-4" />
          </Link>
          <Link
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="flex h-10 items-center justify-center rounded-xl border border-black/[0.07] bg-white text-[#0b0b0c] shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-black/20 hover:bg-black/[0.02] hover:shadow-sm active:scale-95"
          >
            <Linkedin className="h-4 w-4" />
          </Link>
          <Link
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="flex h-10 items-center justify-center rounded-xl border border-black/[0.07] bg-white text-[#0b0b0c] shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-black/20 hover:bg-black/[0.02] hover:shadow-sm active:scale-95"
          >
            <Instagram className="h-4 w-4" />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
