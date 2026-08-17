import React, { useState } from 'react';
import { AuditLogEntry } from '../types';
import {
  Shield,
  Search,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Clock,
  Code2,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';

interface AuditLogViewProps {
  logs: AuditLogEntry[];
  onRefreshLogs?: () => void;
}

export const AuditLogView: React.FC<AuditLogViewProps> = ({ logs, onRefreshLogs }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedScope, setSelectedScope] = useState<string>('all');

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.toolName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.resultSummary.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesScope = selectedScope === 'all' || log.scope === selectedScope;
    return matchesSearch && matchesScope;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return (
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-[10px] flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Verified Success
          </span>
        );
      case 'pending_approval':
        return (
          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono text-[10px] flex items-center gap-1">
            <Clock className="w-3 h-3" /> Pending Approval
          </span>
        );
      case 'failed':
      case 'blocked':
        return (
          <span className="px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 font-mono text-[10px] flex items-center gap-1">
            <XCircle className="w-3 h-3" /> Blocked / Failed
          </span>
        );
      default:
        return <span className="px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 font-mono text-[10px]">{status}</span>;
    }
  };

  return (
    <div id="angel-audit-log-view" className="flex-1 flex flex-col h-full bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-zinc-800/80 bg-zinc-950/80 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-zinc-100">Security & Tool Execution Audit Log</h1>
            <p className="text-[11px] text-zinc-400">
              Cryptographically verified runtime trail of all Angel tool invocations, code sandboxes, and scoped actions.
            </p>
          </div>
        </div>

        {onRefreshLogs && (
          <button
            onClick={onRefreshLogs}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-200 flex items-center gap-1.5 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Log
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="px-6 py-3 border-b border-zinc-800/60 bg-zinc-900/30 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar">
          {['all', 'READ', 'WRITE', 'EXECUTE', 'SEND', 'DELETE'].map((scope) => (
            <button
              key={scope}
              onClick={() => setSelectedScope(scope)}
              className={`px-3 py-1 rounded-lg text-xs font-mono transition ${
                selectedScope === scope
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
            >
              {scope}
            </button>
          ))}
        </div>

        <div className="relative w-72">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search action, tool, or parameters..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-8 pr-3 py-1 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/50"
          />
        </div>
      </div>

      {/* Log Feed */}
      <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-16 text-zinc-500 text-xs">
            No audit log entries match the current filter.
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 space-y-2.5 shadow-sm hover:border-zinc-700 transition"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-zinc-800 font-mono text-[10px] text-amber-400 font-bold">
                    {log.scope}
                  </span>
                  <span className="text-xs font-mono text-zinc-300 font-semibold">{log.toolName}</span>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(log.status)}
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>

              <p className="text-xs text-zinc-300 font-sans">{log.action}</p>

              {/* Parameter & Result Summary */}
              <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800/80 space-y-1.5 font-mono text-[11px]">
                <div className="text-zinc-400 flex items-center justify-between">
                  <span>Execution Duration: {log.executionDurationMs || 0}ms</span>
                  {log.verified && (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Output Sandboxed & Verified
                    </span>
                  )}
                </div>
                <p className="text-zinc-300 text-xs">{log.resultSummary}</p>
                {log.parameters && (
                  <details className="text-[10px] text-zinc-500 pt-1 cursor-pointer">
                    <summary>Inspect Parameters</summary>
                    <pre className="mt-1 text-zinc-400 overflow-x-auto">{JSON.stringify(log.parameters, null, 2)}</pre>
                  </details>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
