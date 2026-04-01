"use client";

import Link from "next/link";
import { Brain } from "lucide-react";
import { GithubIcon } from "@/components/ui/GithubIcon";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="p-2 rounded-lg bg-accent/10 border border-accent/20 group-hover:bg-accent/20 transition-colors">
              <Brain className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-primary tracking-tight">
                AI Model Tracker
              </h1>
              <p className="text-[10px] text-secondary -mt-0.5 hidden sm:block">
                Live intelligence dashboard
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <a
              href="https://github.com/muharis007/AI-Model-Tracker"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg border border-border bg-surface hover:bg-surface-hover transition-colors"
              aria-label="GitHub repository"
            >
              <GithubIcon className="w-4 h-4 text-secondary" />
            </a>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
