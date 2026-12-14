// components/MemberLogin.jsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import SafeImage from "@/components/SafeImage";

const PORTAL_CAPABILITIES = [
  {
    title: "Digital Member ID & Standing",
    detail: "View your official club ID card, member number, and approval status.",
  },
  {
    title: "Events & Gathering Access",
    detail: "Request seats and track reservations for upcoming club programs.",
  },
  {
    title: "Member Profile & Credentials",
    detail: "Update your contact records, biography, education, and occupation.",
  },
  {
    title: "Governance & Club Updates",
    detail: "Stay connected with Raipurian fellowship across Raipur and Dhaka.",
  },
];

const MemberLogin = () => {
  const router = useRouter();
  const {
    login,
    forgotPassword,
    user,
    isAuthenticated,
    isAdmin,
    isSuperAdmin,
    loading: authLoading,
  } = useAuth();

  const [mode, setMode] = useState("login"); // "login" | "forgot"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [resetNotice, setResetNotice] = useState("");

  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem("rememberedEmail");
      if (savedEmail) {
        setEmail(savedEmail);
        setRememberMe(true);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      if (isAdmin || isSuperAdmin) {
        router.replace("/dashboard");
      } else {
        router.replace("/member/dashboard");
      }
    }
  }, [authLoading, isAuthenticated, user, isAdmin, isSuperAdmin, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      const msg = "Please enter both your email address and password.";
      setError(msg);
      return;
    }

    setIsLoading(true);
    try {
      if (rememberMe) {
        localStorage.setItem("rememberedEmail", trimmedEmail);
      } else {
        localStorage.removeItem("rememberedEmail");
      }
    } catch {
      // Ignore storage restrictions
    }

    const result = await login(trimmedEmail, password);
    if (!result.success) {
      setError(result.message || "Invalid email or password.");
    }
    setIsLoading(false);
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResetNotice("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/\S+@\S+\.\S+/.test(trimmedEmail)) {
      setError("Please enter a valid registered email address.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await forgotPassword(trimmedEmail);
      const message =
        res?.data?.message ||
        `If ${trimmedEmail} is registered, password reset instructions have been issued.`;
      setResetNotice(message);
      toast.success("Password reset request submitted.");
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        "Unable to process password reset right now. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setResetNotice("");
  };

  const isBusy = isLoading || authLoading;

  const inputCls =
    "w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-700 dark:focus:border-emerald-500 transition-colors min-h-[44px] disabled:opacity-60";

  return (
    <section className="min-h-screen bg-slate-50/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center pt-24 pb-16 sm:pt-28 sm:pb-20 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          {/* Left Column — Sign In / Password Reset Form (First on Mobile) */}
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
            {mode === "login" ? (
              <>
                <div className="mb-8">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400 mb-2">
                    Member Portal
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
                    Sign in to your account
                  </h1>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    Enter your registered credentials to access your Raipurian
                    Club profile and digital member services.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mb-6 p-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-2.5"
                  >
                    <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-red-700 dark:text-red-300 leading-snug">
                      {error}
                    </p>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="login-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError("");
                      }}
                      className={inputCls}
                      placeholder="name@example.com"
                      required
                      disabled={isBusy}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="login-password"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => switchMode("forgot")}
                        disabled={isBusy}
                        className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer disabled:opacity-50"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        id="login-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (error) setError("");
                        }}
                        className={`${inputCls} pr-11`}
                        placeholder="Enter your password"
                        required
                        disabled={isBusy}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      disabled={isBusy}
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-emerald-700 focus:ring-emerald-700 cursor-pointer"
                    />
                    <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      Remember my email on this device
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors min-h-[44px] inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isBusy ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="text-slate-600 dark:text-slate-400">
                    Not a member yet?
                  </span>
                  <div className="flex items-center gap-4">
                    <Link
                      href="/register"
                      className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      Apply for Membership
                    </Link>
                    <Link
                      href="/membership"
                      className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                    >
                      View Plans
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              /* Forgot Password View (Wired to AuthContext.forgotPassword) */
              <>
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors mb-6 self-start cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to sign in</span>
                </button>

                <div className="mb-7">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400 mb-2">
                    Account Recovery
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
                    Reset your password
                  </h1>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    Enter the email address associated with your club membership
                    to request password reset instructions.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mb-5 p-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-2.5"
                  >
                    <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-red-700 dark:text-red-300 leading-snug">
                      {error}
                    </p>
                  </div>
                )}

                {resetNotice && (
                  <div
                    role="status"
                    className="mb-5 p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-snug">
                      {resetNotice}
                    </p>
                  </div>
                )}

                <form
                  onSubmit={handleForgotSubmit}
                  className="space-y-5"
                  noValidate
                >
                  <div>
                    <label
                      htmlFor="reset-email"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Registered Email Address
                    </label>
                    <input
                      id="reset-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError("");
                      }}
                      className={inputCls}
                      placeholder="name@example.com"
                      required
                      disabled={isBusy}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors min-h-[44px] inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isBusy ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <span>Request Reset Link</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>

          {/* Right Column — Architectural Dark Member Portal Panel */}
          <div className="lg:col-span-6 relative overflow-hidden bg-[#0B1412] text-white p-8 sm:p-10 lg:p-12 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-800">
            <div className="absolute inset-0">
              <SafeImage
                src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=1400&auto=format&fit=crop"
                alt="Raipurian Club dining lounge and hospitality"
                variant="hero"
                loading="eager"
                className="w-full h-full object-cover object-center opacity-35"
              />
              <div className="absolute inset-0 bg-linear-to-t from-[#0B1412] via-[#0B1412]/80 to-[#0B1412]/55" />
            </div>

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300 mb-4">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>The Raipur Club Limited</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-[-0.02em] leading-snug">
                Private Fellowship &amp; Member Services
              </h2>
              <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">
                Manage your club standing, RSVP to upcoming gatherings, and keep
                your official member credentials up to date in one place.
              </p>

              <ul className="mt-8 space-y-4">
                {PORTAL_CAPABILITIES.map((item) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-md bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-emerald-300" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-white leading-snug">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-300/90 mt-0.5 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative z-10 mt-10 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
              <span>Raipur, Lakshmipur · Dhaka Office</span>
              <div className="flex items-center gap-4">
                <Link
                  href="/terms"
                  className="hover:text-white transition-colors"
                >
                  Charter &amp; Terms
                </Link>
                <Link
                  href="/amenities"
                  className="hover:text-white transition-colors"
                >
                  Amenities
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MemberLogin;
