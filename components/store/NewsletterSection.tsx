'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';

// ─── Types ─────────────────────────────────────────────────────────────────────

type Status = 'idle' | 'loading' | 'success' | 'error';

interface NewsletterSectionProps {
    /** Compact single-line layout (used in Footer). Default: false = full centered layout */
    compact?: boolean;
}

// ─── Perks List ────────────────────────────────────────────────────────────────

const PERKS = [
    { icon: '✦', label: 'Early access to new drops' },
    { icon: '✦', label: 'Exclusive member discounts' },
    { icon: '✦', label: 'Style tips & lookbooks' },
    { icon: '✦', label: 'No spam — ever' },
];

// ─── Full Layout ───────────────────────────────────────────────────────────────

function FullNewsletter() {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState<Status>('idle');
    const [error, setError] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const formRef = useRef<HTMLDivElement>(null);

    const validate = (val: string) => {
        if (!val.trim()) return 'Please enter your email address.';
        if (!/\S+@\S+\.\S+/.test(val)) return 'Please enter a valid email address.';
        return '';
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const err = validate(email);
        if (err) { setError(err); inputRef.current?.focus(); return; }
        setError('');
        setStatus('loading');

        try {
            // Replace with real API call:
            // await fetch('/api/newsletter', { method: 'POST', body: JSON.stringify({ email }) });
            await new Promise(r => setTimeout(r, 1000)); // simulate
            setStatus('success');
            setEmail('');

            // Confetti burst via GSAP
            if (formRef.current) {
                gsap.fromTo(
                    formRef.current,
                    { scale: 0.98 },
                    { scale: 1, duration: 0.4, ease: 'back.out(2)' }
                );
            }
        } catch {
            setStatus('error');
            setError('Something went wrong. Please try again.');
        }
    };

    return (
        <div ref={formRef} className="text-center">

            {/* Decorative line */}
            <div className="flex items-center justify-center gap-4 mb-6">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/30 max-w-[80px]" />
                <span className="text-gold text-xs tracking-[0.4em] uppercase">Exclusive Access</span>
                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/30 max-w-[80px]" />
            </div>

            {/* Perks */}
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-8">
                {PERKS.map(p => (
                    <li key={p.label} className="flex items-center gap-1.5 text-xs text-zinc-500">
                        <span className="text-gold text-[0.6rem]">{p.icon}</span>
                        {p.label}
                    </li>
                ))}
            </ul>

            {/* Form */}
            <AnimatePresence mode="wait">
                {status === 'success' ? (
                    <motion.div
                        key="success"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                        className="py-6"
                    >
                        <div className="w-14 h-14 rounded-full border-2 border-green-500 bg-green-500/10
              flex items-center justify-center mx-auto mb-4">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                                stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                        </div>
                        <p className="text-lg font-light tracking-widest uppercase text-white mb-1">
                            Welcome to LUXE Club!
                        </p>
                        <p className="text-sm text-zinc-500">
                            Check your inbox for a welcome gift 🎁
                        </p>
                        <button
                            onClick={() => setStatus('idle')}
                            className="mt-4 text-xs text-zinc-600 hover:text-gold underline
                underline-offset-4 transition-colors duration-200"
                        >
                            Subscribe another email
                        </button>
                    </motion.div>
                ) : (
                    <motion.form
                        key="form"
                        onSubmit={handleSubmit}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        noValidate
                    >
                        <div className="flex flex-col sm:flex-row gap-0 max-w-md mx-auto">
                            <div className="flex-1 relative">
                                <input
                                    ref={inputRef}
                                    type="email"
                                    value={email}
                                    onChange={e => { setEmail(e.target.value); setError(''); }}
                                    placeholder="your@email.com"
                                    disabled={status === 'loading'}
                                    aria-label="Email address"
                                    aria-describedby={error ? 'nl-error' : undefined}
                                    className={`w-full bg-zinc-900 border text-white text-sm px-5 py-4
                    outline-none transition-colors duration-200 placeholder:text-zinc-600
                    disabled:opacity-60
                    ${error
                                            ? 'border-red-500 focus:border-red-400'
                                            : 'border-zinc-700 focus:border-gold'
                                        }`}
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={status === 'loading'}
                                className="bg-gold hover:bg-yellow-400 disabled:opacity-60 disabled:cursor-not-allowed
                  text-black font-bold text-[0.72rem] tracking-[0.3em] uppercase
                  px-8 py-4 transition-colors duration-200 shrink-0 flex items-center
                  justify-center gap-2 min-w-[140px]"
                            >
                                {status === 'loading' ? (
                                    <>
                                        <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24"
                                            fill="none" stroke="currentColor" strokeWidth="2.5">
                                            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                                        </svg>
                                        Joining...
                                    </>
                                ) : 'Join the Club'}
                            </button>
                        </div>

                        {/* Error */}
                        <AnimatePresence>
                            {error && (
                                <motion.p
                                    id="nl-error"
                                    role="alert"
                                    initial={{ opacity: 0, y: -6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    className="mt-2 text-xs text-red-400 text-left max-w-md mx-auto"
                                >
                                    {error}
                                </motion.p>
                            )}
                        </AnimatePresence>

                        <p className="mt-4 text-[0.68rem] text-zinc-600 tracking-wide">
                            By subscribing you agree to our{' '}
                            <a href="/privacy" className="underline hover:text-gold transition-colors duration-200">
                                privacy policy
                            </a>.
                            Unsubscribe anytime.
                        </p>
                    </motion.form>
                )}
            </AnimatePresence>
        </div>
    );
}

// ─── Compact Layout (used in Footer) ──────────────────────────────────────────

function CompactNewsletter() {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState<Status>('idle');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.includes('@')) return;
        setStatus('loading');
        await new Promise(r => setTimeout(r, 800));
        setStatus('success');
        setEmail('');
        setTimeout(() => setStatus('idle'), 5000);
    };

    if (status === 'success') {
        return (
            <motion.p
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-green-400 tracking-widest uppercase py-3"
            >
                ✓ Welcome to LUXE Club!
            </motion.p>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="flex" noValidate>
            <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                disabled={status === 'loading'}
                aria-label="Email for newsletter"
                className="flex-1 min-w-0 bg-zinc-900 border border-zinc-700 focus:border-gold
          text-white text-xs px-4 py-3 outline-none transition-colors duration-200
          placeholder:text-zinc-600 disabled:opacity-60"
            />
            <button
                type="submit"
                disabled={status === 'loading'}
                className="bg-gold hover:bg-yellow-400 disabled:opacity-60 text-black
          font-bold text-[0.65rem] tracking-[0.25em] uppercase px-4 py-3
          transition-colors duration-200 shrink-0"
            >
                {status === 'loading' ? '...' : 'Join'}
            </button>
        </form>
    );
}

// ─── Export ────────────────────────────────────────────────────────────────────

export default function NewsletterSection({ compact = false }: NewsletterSectionProps) {
    return compact ? <CompactNewsletter /> : <FullNewsletter />;
}

// Named export for Footer usage
export { CompactNewsletter as NewsletterCompact };