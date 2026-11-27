"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  User,
  Users,
  Zap,
} from "lucide-react";

const FEATURES = [
  { icon: Users,        text: "Collaborate with unlimited teammates" },
  { icon: CheckCircle2, text: "Assign and track tasks in real time" },
  { icon: ShieldCheck,  text: "Secure, private team workspaces" },
];

const STATS = [
  { value: "10k+", label: "Teams" },
  { value: "98%",  label: "Uptime" },
  { value: "4.9★", label: "Rating" },
];

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName]                 = useState("");
  const [email, setEmail]               = useState("");
  const [password, setPassword]         = useState("");
  const [loading, setLoading]           = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res  = await fetch("/api/auth/register", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ name, email, password }),
      });
      const data = await res.json();

      if (!res.ok) { toast.error(data.message || "Registration failed"); return; }

      toast.success("Account created! Please sign in.");
      router.push("/login");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="relative flex min-h-screen items-center justify-center overflow-hidden p-4 sm:p-6 lg:p-8"
      style={{ background: "linear-gradient(135deg,#eef4ff 0%,#f0f4ff 40%,#e8f0fe 100%)" }}
    >
      {/* Soft ambient blobs */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-300/25 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-300/25 blur-[100px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full bg-sky-200/20 blur-[80px]" />

      <section
        className="relative grid w-full max-w-[1100px] overflow-hidden rounded-[32px] shadow-[0_32px_80px_-20px_rgba(18,99,216,0.22)] lg:grid-cols-[1.1fr_0.9fr]"
        style={{ border: "1px solid rgba(255,255,255,0.85)" }}
      >
        {/* ── LEFT PANEL ── */}
        <div
          className="relative hidden overflow-hidden lg:flex lg:flex-col"
          style={{ background: "linear-gradient(155deg,#1263d8 0%,#1a4fc4 55%,#1e3fae 100%)" }}
        >
          {/* Dot grid */}
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px,white 1px,transparent 0)",
              backgroundSize: "24px 24px",
            }}
          />

          {/* Decorative rings */}
          <div className="absolute -bottom-28 -left-24 h-96 w-96 rounded-full"
            style={{ border: "60px solid rgba(255,255,255,0.05)" }} />
          <div className="absolute -right-10 top-10 h-48 w-48 rounded-full"
            style={{ border: "1px solid rgba(255,255,255,0.12)" }} />
          <div className="absolute right-20 top-40 h-24 w-24 rounded-full"
            style={{ border: "1px solid rgba(255,255,255,0.08)" }} />

          {/* Glow */}
          <div className="pointer-events-none absolute bottom-24 right-16 h-56 w-56 rounded-full bg-blue-400/20 blur-3xl" />

          {/* Logo */}
          <div className="relative z-10 p-10">
            <Link href="/login" className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-xl font-black text-[#1263d8] shadow-lg">
                T
              </div>
              <span className="text-xl font-bold tracking-tight text-white">TeamTask</span>
            </Link>
          </div>

          {/* Hero copy */}
          <div className="relative z-10 flex-1 px-10 pb-6">
            <div
              className="mb-5 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white/90"
              style={{
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.18)",
                backdropFilter: "blur(8px)",
              }}
            >
              <Zap size={14} className="fill-white" />
              Free to get started
            </div>

            <h1 className="max-w-sm text-[42px] font-black leading-[1.1] tracking-tight text-white">
              Your team&apos;s hub for{" "}
              <span style={{ color: "#93c5fd" }}>every task.</span>
            </h1>

            <p className="mt-5 max-w-xs text-[15px] leading-7 text-blue-100/90">
              Set up your workspace in seconds and start tracking progress with your team right away.
            </p>

            {/* Feature list */}
            <div className="mt-8 space-y-3.5">
              {FEATURES.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3.5 text-sm font-medium text-white/90">
                  <div
                    className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl"
                    style={{ background: "rgba(255,255,255,0.14)" }}
                  >
                    <Icon size={16} />
                  </div>
                  {text}
                </div>
              ))}
            </div>
          </div>

          {/* Stats strip */}
          <div
            className="relative z-10 mx-8 mb-10 grid grid-cols-3 divide-x divide-white/15 rounded-2xl px-2 py-4"
            style={{
              background: "rgba(255,255,255,0.10)",
              border: "1px solid rgba(255,255,255,0.14)",
              backdropFilter: "blur(10px)",
            }}
          >
            {STATS.map(({ value, label }) => (
              <div key={label} className="flex flex-col items-center gap-0.5">
                <span className="text-xl font-black text-white">{value}</span>
                <span className="text-xs text-blue-200/80">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div className="flex items-center justify-center bg-white px-6 py-12 sm:px-10 lg:px-14">
          <div className="w-full max-w-[380px]">

            {/* Mobile logo */}
            <div className="mb-8 lg:hidden">
              <Link href="/login" className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#1263d8] text-lg font-black text-white">
                  T
                </div>
                <span className="text-lg font-bold text-slate-900">TeamTask</span>
              </Link>
            </div>

            {/* Heading */}
            <div className="mb-8">
              <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-[#1263d8]">
                Get started free
              </span>
              <h2 className="text-[28px] font-black tracking-tight text-slate-950">
                Create your account
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Join thousands of teams already using TeamTask.
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-5">

              {/* Full name */}
              <div>
                <label htmlFor="name" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Full name
                </label>
                <div className="relative">
                  <User size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#1263d8] focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Email address
                </label>
                <div className="relative">
                  <Mail size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#1263d8] focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Min. 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#1263d8] focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group relative flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-xl text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
                style={{
                  background: "linear-gradient(135deg,#1a6ef0 0%,#1263d8 60%,#1057c8 100%)",
                  boxShadow: "0 8px 24px -6px rgba(18,99,216,0.60)",
                }}
              >
                {/* Shine sweep */}
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-500 group-hover:translate-x-full" />

                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Creating account…
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="my-7 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-100" />
              <span className="text-xs text-slate-400">or</span>
              <div className="h-px flex-1 bg-slate-100" />
            </div>

            {/* Login link */}
            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link href="/login" className="font-bold text-[#1263d8] transition hover:text-[#0e57c2] hover:underline">
                Sign in instead
              </Link>
            </p>

          </div>
        </div>

      </section>
    </main>
  );
}
