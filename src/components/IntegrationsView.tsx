import React, { useState } from 'react';
import { ConnectedAccount, PermissionScope } from '../types';
import {
  Plug,
  Shield,
  CheckCircle2,
  AlertCircle,
  Clock,
  Key,
  Lock,
  Layers,
  Sparkles,
  ExternalLink,
  RefreshCw,
  Trash2,
} from 'lucide-react';

interface IntegrationsViewProps {
  accounts: ConnectedAccount[];
  onConnectAccount: (id: string, email?: string) => Promise<void>;
  onDisconnectAccount: (id: string) => Promise<void>;
}

export const IntegrationsView: React.FC<IntegrationsViewProps> = ({
  accounts,
  onConnectAccount,
  onDisconnectAccount,
}) => {
  const [connectingId, setConnectingId] = useState<string | null>(null);

  const handleConnect = async (id: string) => {
    setConnectingId(id);
    try {
      await onConnectAccount(id);
    } finally {
      setConnectingId(null);
    }
  };

  const permissionDescriptions: { scope: PermissionScope; label: string; desc: string; risk: string }[] = [
    {
      scope: 'READ',
      label: 'Read Only',
      desc: 'Inspect documents, search web grounding, and read public feeds without modifying user data.',
      risk: 'Low (Auto-allowed)',
    },
    {
      scope: 'WRITE',
      label: 'Write / Create',
      desc: 'Generate files in Library, create project notes, and record facts into Memory Vault.',
      risk: 'Medium (Logged)',
    },
    {
      scope: 'EXECUTE',
      label: 'Sandboxed Code Run',
      desc: 'Execute JavaScript/Node math scripts, data transformations, and Monte Carlo models in isolated VM.',
      risk: 'Medium (Sandboxed)',
    },
    {
      scope: 'SEND',
      label: 'Send Communications',
      desc: 'Dispatch emails via Gmail, create calendar invites, or send webhook payloads.',
      risk: 'High (Explicit Confirmation Required)',
    },
    {
      scope: 'DELETE',
      label: 'Delete Assets',
      desc: 'Purge library assets or delete conversation records.',
      risk: 'High (Explicit Confirmation Required)',
    },
    {
      scope: 'TRANSACTION',
      label: 'Financial / Value Action',
      desc: 'Trigger payment rails or contract execution corridors.',
      risk: 'Critical (Multi-factor Confirmation Required)',
    },
  ];

  return (
    <div id="angel-integrations-view" className="flex-1 flex flex-col h-full bg-zinc-950 text-zinc-100 overflow-y-auto custom-scrollbar p-6 space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Plug className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-zinc-100">Integrations & Connected Accounts</h1>
            <p className="text-xs text-zinc-400">
              Manage external plugins, Google Workspace OAuth connectivity, and tool permission boundaries.
            </p>
          </div>
        </div>
      </div>

      {/* Connected Services Grid */}
      <div className="space-y-3">
        <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-400 font-semibold">
          Service Connectors & Plugins
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((acc) => {
            const isConnected = acc.status === 'connected';
            const isConnecting = connectingId === acc.id;

            return (
              <div
                key={acc.id}
                className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-zinc-100">{acc.name}</h3>
                    {isConnected ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-[10px] flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Connected
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 font-mono text-[10px]">
                        Disconnected
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-zinc-400 leading-relaxed">{acc.description}</p>

                  {acc.accountEmail && (
                    <p className="text-[11px] font-mono text-amber-400/90 pt-1">
                      Account: {acc.accountEmail}
                    </p>
                  )}
                </div>

                <div className="space-y-3 pt-3 border-t border-zinc-800/80">
                  <div className="flex flex-wrap gap-1">
                    {acc.scopes.map((s) => (
                      <span key={s} className="px-1.5 py-0.5 rounded bg-zinc-950 text-zinc-400 font-mono text-[9px]">
                        {s}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-end">
                    {isConnected ? (
                      <button
                        onClick={() => onDisconnectAccount(acc.id)}
                        className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-rose-950/40 text-zinc-400 hover:text-rose-300 text-xs font-medium border border-zinc-700/60 transition"
                      >
                        Disconnect
                      </button>
                    ) : (
                      <button
                        onClick={() => handleConnect(acc.id)}
                        disabled={isConnecting}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-semibold shadow-md shadow-amber-500/20 transition flex items-center gap-1"
                      >
                        {isConnecting ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Plug className="w-3 h-3" />}
                        <span>{isConnecting ? 'Connecting...' : 'Connect Service'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Granular Permission Scope Governance */}
      <div className="space-y-3">
        <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-400 font-semibold flex items-center gap-2">
          <Shield className="w-4 h-4 text-amber-400" /> Granular Permission Scopes & Guardrails
        </h2>

        <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/40">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-900 border-b border-zinc-800 text-[10px] font-mono uppercase text-zinc-400">
              <tr>
                <th className="p-3.5">Scope</th>
                <th className="p-3.5">Designation</th>
                <th className="p-3.5">Capabilities & Operational Reach</th>
                <th className="p-3.5">Execution Policy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {permissionDescriptions.map((p) => (
                <tr key={p.scope} className="hover:bg-zinc-900/50">
                  <td className="p-3.5 font-mono font-bold text-amber-300">{p.scope}</td>
                  <td className="p-3.5 font-semibold text-zinc-200">{p.label}</td>
                  <td className="p-3.5 text-zinc-400">{p.desc}</td>
                  <td className="p-3.5 font-mono text-[11px] text-zinc-300">
                    <span
                      className={`px-2 py-0.5 rounded-full ${
                        p.risk.includes('Low')
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : p.risk.includes('Medium')
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {p.risk}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
