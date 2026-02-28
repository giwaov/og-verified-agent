'use client';

import { useState } from 'react';
import { CheckCircle2, ExternalLink, Copy, Filter, Clock, Wrench, Shield } from 'lucide-react';
import type { AuditEntry } from '@/app/page';

interface AuditTrailProps {
  entries: AuditEntry[];
}

export default function AuditTrail({ entries }: AuditTrailProps) {
  const [filter, setFilter] = useState<'all' | 'tools' | 'verification'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredEntries = entries.filter(entry => {
    if (filter === 'all') return true;
    if (filter === 'tools') return entry.tool;
    if (filter === 'verification') return entry.action.includes('TEE');
    return true;
  }).reverse();

  const copyHash = (hash: string, id: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getIcon = (action: string) => {
    if (action.includes('TEE')) return <Shield className="w-4 h-4 text-og-accent" />;
    if (action.includes('Tool')) return <Wrench className="w-4 h-4 text-og-secondary" />;
    return <Clock className="w-4 h-4 text-gray-400" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Audit Trail</h2>
          <p className="text-gray-400 text-sm">Complete history of all verified operations</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-400">Total entries:</span>
          <span className="font-bold text-white">{entries.length}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-gray-400" />
        <div className="flex gap-2">
          {(['all', 'tools', 'verification'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                filter === f
                  ? 'bg-og-primary text-white'
                  : 'bg-og-card border border-og-border text-gray-400 hover:text-white'
              }`}
            >
              {f === 'all' && 'All'}
              {f === 'tools' && 'Tool Executions'}
              {f === 'verification' && 'Verifications'}
            </button>
          ))}
        </div>
      </div>

      {/* Entries */}
      {filteredEntries.length === 0 ? (
        <div className="bg-og-card border border-og-border rounded-xl p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-og-dark flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-gray-500" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">No audit entries yet</h3>
          <p className="text-gray-400 text-sm">
            Start chatting with the agent to see the audit trail populate with verified operations.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredEntries.map((entry, index) => (
            <div
              key={entry.id}
              className="bg-og-card border border-og-border rounded-xl p-4 hover:border-og-primary/50 transition-colors"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  entry.action.includes('TEE') 
                    ? 'bg-og-accent/20' 
                    : entry.tool 
                      ? 'bg-og-secondary/20' 
                      : 'bg-og-card'
                }`}>
                  {getIcon(entry.action)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-white">{entry.action}</span>
                    {entry.verified && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-og-accent/20 text-og-accent text-xs">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <span>{entry.timestamp.toLocaleTimeString()}</span>
                    {entry.tool && (
                      <span className="px-2 py-0.5 rounded bg-og-dark text-gray-300 font-mono text-xs">
                        {entry.tool}
                      </span>
                    )}
                  </div>

                  {entry.txHash && (
                    <div className="mt-2 flex items-center gap-2">
                      <code className="flex-1 px-3 py-1.5 rounded bg-og-dark text-xs text-gray-400 font-mono truncate">
                        {entry.txHash}
                      </code>
                      <button
                        onClick={() => copyHash(entry.txHash!, entry.id)}
                        className="p-1.5 rounded-lg bg-og-dark hover:bg-og-border transition-colors"
                        title="Copy hash"
                      >
                        {copiedId === entry.id ? (
                          <CheckCircle2 className="w-4 h-4 text-og-accent" />
                        ) : (
                          <Copy className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Timestamp badge */}
                <div className="text-right text-xs text-gray-500">
                  {entry.timestamp.toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats footer */}
      {entries.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <StatCard 
            label="Total Operations" 
            value={entries.length} 
            icon={<Clock className="w-4 h-4" />}
          />
          <StatCard 
            label="Tools Executed" 
            value={entries.filter(e => e.tool).length}
            icon={<Wrench className="w-4 h-4" />}
          />
          <StatCard 
            label="TEE Verifications" 
            value={entries.filter(e => e.action.includes('TEE')).length}
            icon={<Shield className="w-4 h-4" />}
          />
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <div className="bg-og-card border border-og-border rounded-xl p-4">
      <div className="flex items-center gap-2 text-gray-400 mb-2">
        {icon}
        <span className="text-sm">{label}</span>
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
    </div>
  );
}
