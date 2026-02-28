'use client';

import { useState } from 'react';
import { Shield, CheckCircle2, Copy, ExternalLink, X } from 'lucide-react';

interface VerificationBadgeProps {
  proof?: string;
  compact?: boolean;
}

export default function VerificationBadge({ proof, compact = false }: VerificationBadgeProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyProof = () => {
    if (proof) {
      navigator.clipboard.writeText(proof);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const truncatedProof = proof ? `${proof.slice(0, 10)}...${proof.slice(-8)}` : 'N/A';

  if (compact) {
    return (
      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-og-accent/20 text-og-accent text-xs verified-pulse">
        <Shield className="w-3 h-3" />
        <span>Verified</span>
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowDetails(true)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-og-accent/20 border border-og-accent/30 hover:bg-og-accent/30 transition-colors group verified-pulse"
      >
        <Shield className="w-4 h-4 text-og-accent" />
        <span className="text-sm text-og-accent font-medium">TEE Verified</span>
        <CheckCircle2 className="w-3.5 h-3.5 text-og-accent" />
      </button>

      {/* Modal */}
      {showDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-og-dark border border-og-border rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-og-accent/20 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-og-accent" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">TEE Verification</h3>
                  <p className="text-xs text-gray-400">Cryptographic proof of AI reasoning</p>
                </div>
              </div>
              <button
                onClick={() => setShowDetails(false)}
                className="p-1 rounded-lg hover:bg-og-card transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Status */}
              <div className="p-3 rounded-lg bg-og-accent/10 border border-og-accent/20">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-og-accent" />
                  <span className="text-og-accent font-medium">Verification Passed</span>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Verification Type</label>
                  <p className="text-sm text-white">Trusted Execution Environment (TEE)</p>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Provider</label>
                  <p className="text-sm text-white">OpenGradient</p>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Proof Hash</label>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 px-3 py-2 rounded-lg bg-og-card text-xs text-gray-300 font-mono truncate">
                      {truncatedProof}
                    </code>
                    <button
                      onClick={copyProof}
                      className="p-2 rounded-lg bg-og-card hover:bg-og-border transition-colors"
                    >
                      {copied ? (
                        <CheckCircle2 className="w-4 h-4 text-og-accent" />
                      ) : (
                        <Copy className="w-4 h-4 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* What this means */}
              <div className="p-3 rounded-lg bg-og-card border border-og-border">
                <h4 className="text-sm font-medium text-white mb-2">What this means</h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  This response was generated inside a Trusted Execution Environment, 
                  ensuring the AI reasoning process is tamper-proof and verifiable. 
                  The cryptographic proof can be validated on-chain.
                </p>
              </div>

              {/* Learn more link */}
              <a
                href="https://docs.opengradient.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-og-card hover:bg-og-border transition-colors text-sm text-gray-300"
              >
                Learn more about TEE verification
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
