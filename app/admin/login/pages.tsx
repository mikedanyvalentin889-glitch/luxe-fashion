'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface LoginForm {
    email: string;
    password: string;
}

type Status = 'idle' | 'loading' | 'error' | 'success';

// ─── Animated background particles ────────────────────────────────────────────

function BackgroundCanvas() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d')!;
        let animId: number;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        // Particles
        const particles = Array.from({ length: 80 }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.3,
            vy: -Math.random() * 0.5 - 0.1,
            r: Math.random() * 1.2 + 0.2,
            o: Math.random() * 0.5 + 0.1,
        }));

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Grid
            ctx.strokeStyle = 'rgba(201,168,76,0.04)';
            ctx.lineWidth = 1;
            for (let x = 0; x < canvas.width; x += 60) {
                ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
            }
            for (let y = 0; y < canvas.height; y += 60) {
                ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
            }

            // Particles
            particles.forEach(p => {
                p.x += p.vx; p.y += p.vy; p.o -= 0.0008;
                if (p.y < 0 || p.o <= 0) {
                    p.x = Math.random() * canvas.width;
                    p.y = canvas.height;
                    p.o = Math.random() * 0.5 + 0.1;
                }
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(201,168,76,${p.o})`;
                ctx.fill();
            });

            animId = requestAnimationFrame(draw);
        };
        draw();

        return () => {
            cancelAnimationFrame(animId);
            window.removeEventListener('resize', resize);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
        />
    );
}

// ─── Password visibility toggle ────────────────────────────────────────────────

function EyeIcon({ visible }: { visible: boolean }) {
    return visible ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8
        a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4
        c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07
        a3 3 0 1 1-4.24-4.24"/>
            <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
    ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    );
}

// ─── Login Page ────────────────────────────────────────────────────────────────

export default function AdminLoginPage() {
    const router = useRouter();

    const [form, setForm] = useState<LoginForm>({ email: '', password: '' });
    const [status, setStatus] = useState<Status>('idle');
    const [errorMsg, setErrorMsg] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [attempts, setAttempts] = useState(0);

    const cardRef = useRef<HTMLDivElement>(null);
    const logoRef = useRef<HTMLDivElement>(null);
    const formRef = useRef<HTMLFormElement>(null);

    // ── Entry animation ────────────────────────────────────────────────────────
    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from(logoRef.current, {
                opacity: 0, y: -30, duration: 0.8, ease: 'power3.out',
            });
            gsap.from(cardRef.current, {
                opacity: 0, y: 40, scale: 0.97,
                duration: 0.7, delay: 0.2, ease: 'power3.out',
            });
            gsap.from(formRef.current?.querySelectorAll('.form-anim') ?? [], {
                opacity: 0, y: 20, stagger: 0.08,
                duration: 0.5, delay: 0.5, ease: 'power3.out',
            });
        });
        return () => ctx.revert();
    }, []);

    // ── Shake on error ─────────────────────────────────────────────────────────
    const shakeCard = () => {
        gsap.to(cardRef.current, {
            x: [-8, 8, -6, 6, -4, 4, 0],
            duration: 0.5,
            ease: 'power2.inOut',
        });
    };

    // ── Submit ─────────────────────────────────────────────────────────────────
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!form.email.trim() || !form.password.trim()) {
            setErrorMsg('Please fill in all fields.');
            shakeCard();
            return;
        }

        if (attempts >= 5) {
            setErrorMsg('Too many attempts. Please wait a moment.');
            return;
        }

        setStatus('loading');
        setErrorMsg('');

        try {
            const res = await fetch('/api/admin/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: form.email, password: form.password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setAttempts(a => a + 1);
                setStatus('error');
                setErrorMsg(data.error ?? 'Invalid credentials. Please try again.');
                shakeCard();
                return;
            }

            // Success
            setStatus('success');
            gsap.to(cardRef.current, {
                scale: 1.02, opacity: 0,
                duration: 0.4, ease: 'power2.in',
                onComplete: () => router.push('/admin/dashboard'),
            });

        } catch {
            setStatus('error');
            setErrorMsg('Network error. Please check your connection.');
            shakeCard();
        }
    };

    const onChange = (field: keyof LoginForm) =>
        (e: React.ChangeEvent<HTMLInputElement>) => {
            setForm(f => ({ ...f, [field]: e.target.value }));
            if (errorMsg) setErrorMsg('');
            if (status === 'error') setStatus('idle');
        };

    // ─── Render ────────────────────────────────────────────────────────────────

    return (
        <div className="min-h-screen bg-[#050505] flex flex-col items-center
      justify-center px-4 relative overflow-hidden">

            {/* Animated background */}
            <BackgroundCanvas />

            {/* Radial glow */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background:
                        'radial-gradient(ellipse at 50% 50%, rgba(201,168,76,0.06) 0%, transparent 65%)',
                }}
            />

            {/* Logo */}
            <div ref={logoRef} className="relative z-10 text-center mb-8">
                <p className="text-3xl font-bold tracking-[0.5em] text-gold uppercase">
                    LUXE
                </p>
                <p className="text-[0.65rem] tracking-[0.4em] text-zinc-600 uppercase mt-1">
                    Admin Portal
                </p>
            </div>

            {/* Card */}
            <div
                ref={cardRef}
                className="relative z-10 w-full max-w-md bg-[#0D0D0D] border
          border-zinc-800 p-8 md:p-10"
            >
                {/* Corner accents */}
                <span className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2
          border-gold/60" />
                <span className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2
          border-gold/60" />
                <span className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2
          border-gold/60" />
                <span className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2
          border-gold/60" />

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-lg font-light tracking-[0.3em] uppercase text-white">
                        Admin Login
                    </h1>
                    <p className="text-xs text-zinc-500 mt-1 tracking-wide">
                        Secure access to the LUXE dashboard
                    </p>
                </div>

                {/* Form */}
                <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-5">

                    {/* Email */}
                    <div className="form-anim">
                        <label
                            htmlFor="email"
                            className="block text-[0.68rem] tracking-[0.25em] uppercase
                text-zinc-400 mb-1.5"
                        >
                            Email Address
                        </label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="username"
                            value={form.email}
                            onChange={onChange('email')}
                            disabled={status === 'loading' || status === 'success'}
                            placeholder="admin@luxefashion.ht"
                            className={`w-full bg-zinc-900 border text-white text-sm px-4 py-3.5
                outline-none transition-colors duration-200 placeholder:text-zinc-700
                disabled:opacity-50
                ${status === 'error'
                                    ? 'border-red-500/60 focus:border-red-400'
                                    : 'border-zinc-800 focus:border-gold'
                                }`}
                        />
                    </div>

                    {/* Password */}
                    <div className="form-anim">
                        <label
                            htmlFor="password"
                            className="block text-[0.68rem] tracking-[0.25em] uppercase
                text-zinc-400 mb-1.5"
                        >
                            Password
                        </label>
                        <div className="relative">
                            <input
                                id="password"
                                type={showPass ? 'text' : 'password'}
                                autoComplete="current-password"
                                value={form.password}
                                onChange={onChange('password')}
                                disabled={status === 'loading' || status === 'success'}
                                placeholder="••••••••"
                                className={`w-full bg-zinc-900 border text-white text-sm px-4 py-3.5
                  pr-12 outline-none transition-colors duration-200
                  placeholder:text-zinc-700 disabled:opacity-50
                  ${status === 'error'
                                        ? 'border-red-500/60 focus:border-red-400'
                                        : 'border-zinc-800 focus:border-gold'
                                    }`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPass(s => !s)}
                                aria-label={showPass ? 'Hide password' : 'Show password'}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2
                  text-zinc-500 hover:text-gold transition-colors duration-200"
                            >
                                <EyeIcon visible={showPass} />
                            </button>
                        </div>
                    </div>

                    {/* Error message */}
                    <AnimatePresence>
                        {errorMsg && (
                            <motion.div
                                initial={{ opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                role="alert"
                                className="flex items-center gap-2.5 bg-red-500/10 border
                  border-red-500/30 px-4 py-3"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                                    stroke="#f87171" strokeWidth="2" className="shrink-0">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="12" y1="8" x2="12" y2="12" />
                                    <line x1="12" y1="16" x2="12.01" y2="16" />
                                </svg>
                                <p className="text-xs text-red-400">{errorMsg}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Attempts warning */}
                    {attempts >= 3 && attempts < 5 && (
                        <p className="text-[0.65rem] text-orange-400/80 tracking-wide">
                            ⚠️ {5 - attempts} attempt{5 - attempts !== 1 ? 's' : ''} remaining
                        </p>
                    )}

                    {/* Submit */}
                    <div className="form-anim pt-2">
                        <button
                            type="submit"
                            disabled={status === 'loading' || status === 'success' || attempts >= 5}
                            className="w-full bg-gold hover:bg-yellow-400 disabled:opacity-50
                disabled:cursor-not-allowed text-black font-bold text-[0.78rem]
                tracking-[0.3em] uppercase py-4 transition-colors duration-200
                flex items-center justify-center gap-2"
                        >
                            {status === 'loading' ? (
                                <>
                                    <svg className="animate-spin" width="15" height="15"
                                        viewBox="0 0 24 24" fill="none"
                                        stroke="currentColor" strokeWidth="2.5">
                                        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                                    </svg>
                                    Authenticating...
                                </>
                            ) : status === 'success' ? (
                                <>
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                                        stroke="currentColor" strokeWidth="2.5">
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                    Redirecting...
                                </>
                            ) : (
                                'Sign In'
                            )}
                        </button>
                    </div>
                </form>

                {/* Footer */}
                <div className="mt-8 pt-6 border-t border-zinc-800/60 text-center">
                    <p className="text-[0.65rem] text-zinc-600 tracking-widest uppercase">
                        LUXE Fashion Admin — Restricted Access
                    </p>
                    <div className="flex items-center justify-center gap-1.5 mt-2
            text-[0.6rem] text-zinc-700">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="1.5">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        </svg>
                        Secured with JWT Authentication
                    </div>
                </div>
            </div>

            {/* Back to store */}
            <div className="relative z-10 mt-6">
                <a
                    href="/"
                    className="text-[0.65rem] text-zinc-600 hover:text-gold tracking-[0.3em]
            uppercase transition-colors duration-200 flex items-center gap-1.5"
                >
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2">
                        <polyline points="15 18 9 12 15 6" />
                    </svg>
                    Back to Store
                </a>
            </div>

            {/* Bottom year */}
            <p className="absolute bottom-4 text-[0.58rem] text-zinc-800 tracking-widest uppercase">
                © {new Date().getFullYear()} LUXE Fashion
            </p>
        </div>
    );
}