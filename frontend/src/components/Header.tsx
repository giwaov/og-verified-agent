'use client';

import { Shield, Zap, ExternalLink } from 'lucide-react';

export default function Header() {
  return (
    <header className="border-b border-og-border bg-og-dark/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-og-primary to-og-secondary flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text">OG Verified Agent</h1>
              <p className="text-xs text-gray-400">TEE-Secured Crypto Intelligence</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Status indicator */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-og-card border border-og-border">
              <span className="w-2 h-2 rounded-full bg-og-accent animate-pulse" />
              <span className="text-sm text-gray-300">TEE Active</span>
            </div>

            {/* Powered by badge */}
            <a
              href="https://opengradient.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-og-card border border-og-border hover:border-og-primary transition-colors group"
            >
              <Zap className="w-4 h-4 text-og-secondary" />
              <span className="text-sm text-gray-300 group-hover:text-white transition-colors">
                Powered by OpenGradient
              </span>
              <ExternalLink className="w-3 h-3 text-gray-500" />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
