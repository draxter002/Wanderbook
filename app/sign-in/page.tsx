"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context";
import { Sparkles, ArrowRight, ShieldCheck } from "lucide-react";

export default function SignInPage() {
  const router = useRouter();
  const { setActiveRole, showToast } = useApp();
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSignIn = () => {
    setIsLoading(true);
    setTimeout(() => {
      setActiveRole("owner");
      showToast("Signed in with Google! Your scrapbook is restored.");
      router.push("/diary");
    }, 600);
  };

  return (
    <div className="min-h-screen bg-page flex items-center justify-center p-6 selection:bg-highlight selection:text-ink">
      <div className="max-w-md w-full text-center">
        {/* Decorative Tape */}
        <div className="w-24 h-6 bg-tape mx-auto -mb-3 shadow-xs rounded-xs" />

        {/* Card Frame */}
        <div className="bg-card border border-border/80 rounded-3xl p-8 sm:p-10 shadow-book">
          {/* Logo in Fraunces */}
          <h1 className="font-serif font-bold text-4xl sm:text-5xl text-ink tracking-tight">
            Wanderbook
          </h1>

          {/* One line of tagline (Section 2A) */}
          <p className="font-handwriting text-accent text-2xl font-medium mt-2">
            A warm, tactile scrapbook for daily journaling and vacation memories.
          </p>

          <div className="my-8 border-t border-border/40" />

          {/* Continue with Google button following Google brand guidelines */}
          <button
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full py-3.5 px-4 bg-white hover:bg-neutral-50 active:bg-neutral-100 text-neutral-700 font-sans font-medium text-sm rounded-full border border-neutral-300 shadow-sm transition-all flex items-center justify-center gap-3 group"
          >
            {/* Official Google G Logo SVG */}
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span className="font-semibold text-[#3c4043]">
              {isLoading ? "Restoring account..." : "Continue with Google"}
            </span>
          </button>

          {/* Privacy statement explicitly required in Section 2A:
              "Request only the openid, email and profile scopes. Never ask for access to Gmail, Drive or contacts, and say so on the sign-in screen." */}
          <div className="mt-6 flex items-start gap-2 text-left bg-paper p-3 rounded-xl border border-border/50 text-[11px] text-muted">
            <ShieldCheck className="w-4 h-4 text-accent shrink-0 mt-0.5" />
            <p>
              We request only basic profile and email. We <strong>never</strong> ask for or access your Gmail, Google Drive, or contacts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

