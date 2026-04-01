"use client";

import { Heart, ExternalLink } from "lucide-react";
import { GithubIcon } from "@/components/ui/GithubIcon";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface/50 mt-12">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-secondary">
            <span>Built by</span>
            <span className="font-semibold text-primary">Haris</span>
            <span>with</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
            <span>using Next.js, TypeScript & Tailwind</span>
          </div>

          <div className="flex items-center gap-4 text-xs text-secondary">
            <span className="font-medium">Data Sources:</span>
            <a
              href="https://huggingface.co"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              Hugging Face
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://arxiv.org"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              arXiv
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              GitHub
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://paperswithcode.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              Papers With Code
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <a
            href="https://github.com/muharis007/AI-Model-Tracker"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-secondary hover:text-primary transition-colors"
          >
            <GithubIcon className="w-4 h-4" />
            <span>View on GitHub</span>
          </a>
        </div>

        <div className="mt-6 pt-4 border-t border-border text-center text-xs text-secondary">
          © {new Date().getFullYear()} Haris. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
