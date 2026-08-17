import React from 'react';
import {
  X,
  BookOpen,
  Globe2,
  Plug,
  Shield,
  Sliders,
  BarChart3,
  Lightbulb,
  FileText,
  Lock,
  Zap,
  Cpu,
  MessageSquare,
  LayoutGrid
} from 'lucide-react';
import { AngelHexLogo } from './AngelHexLogo';

interface QuickToolsModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  onSelectTab: (tab: any) => void;
}

export const QuickToolsModal: React.FC<QuickToolsModalProps> = ({
  isOpen,
  onClose,
  activeTab,
  onSelectTab,
}) => {
  if (!isOpen) return null;

  const modules = [
    {
      id: 'voice',
      name: 'Live Voice Studio',
      description: 'Real-time 24kHz bi-directional conversational audio with Angel.',
      icon: <Zap className="w-5 h-5 text-cyan-400" />,
      tag: 'CORE',
    },
    {
      id: 'tasks',
      name: 'Agent Task Engine',
      description: 'Autonomous goal decomposition, tool orchestration & sandbox run.',
      icon: <Cpu className="w-5 h-5 text-cyan-400" />,
      tag: 'CORE',
    },
    {
      id: 'chat',
      name: 'Collaborative Workspace',
      description: 'Document drafting, code review, strategy sessions with attachments.',
      icon: <MessageSquare className="w-5 h-5 text-cyan-400" />,
      tag: 'CORE',
    },
    {
      id: 'projects',
      name: 'Project Library',
      description: 'Manage sandbox environments, domain files, and isolate memories.',
      icon: <LayoutGrid className="w-5 h-5 text-cyan-400" />,
      tag: 'CORE',
    },
    {
      id: 'vault',
      name: 'Memory Vault',
      description: 'Persistent recall of user facts, business priors & creator details.',
      icon: <Lock className="w-5 h-5 text-purple-400" />,
      tag: 'KNOWLEDGE',
    },
    {
      id: 'pulse',
      name: 'World Pulse & Intel',
      description: 'Live global market check, West Africa/Asia trends & cultural radar.',
      icon: <Globe2 className="w-5 h-5 text-cyan-400" />,
      tag: 'INTEL',
    },
    {
      id: 'integrations',
      name: 'Integrations & Tools',
      description: 'OAuth connections to Google Workspace, Code Sandbox, Search API.',
      icon: <Plug className="w-5 h-5 text-emerald-400" />,
      tag: 'TOOLS',
    },
    {
      id: 'audit',
      name: 'Security & Audit Log',
      description: 'Zero-trust verification trail for consequential actions and tools.',
      icon: <Shield className="w-5 h-5 text-amber-400" />,
      tag: 'SECURITY',
    },
    {
      id: 'structure',
      name: 'Operational Constitution',
      description: 'Core personality tenets, cross-cultural ethics and direct guidelines.',
      icon: <BookOpen className="w-5 h-5 text-indigo-400" />,
      tag: 'GOVERNANCE',
    },
    {
      id: 'stats',
      name: 'Dialogue Analytics',
      description: 'Session telemetry, interaction frequencies and cognitive metrics.',
      icon: <BarChart3 className="w-5 h-5 text-rose-400" />,
      tag: 'METRICS',
    },
    {
      id: 'settings',
      name: 'Voice & Wake Word',
      description: 'Microphone calibration, "Hey Angel" wake sensitivity & voice engine.',
      icon: <Sliders className="w-5 h-5 text-zinc-400" />,
      tag: 'CONFIG',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-2xl bg-[#161618] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-5 max-h-[85vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/[0.06] pb-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <AngelHexLogo size={24} />
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Angel Command Deck
              </h2>
              <p className="text-xs text-[#849495] font-mono">
                System Modules & Autonomous Subsystems
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-[#201f20] text-zinc-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto pr-1">
          {modules.map((mod) => {
            const isCurrent = activeTab === mod.id;
            return (
              <div
                key={mod.id}
                onClick={() => {
                  onSelectTab(mod.id);
                  onClose();
                }}
                className={`group cursor-pointer rounded-2xl p-4 transition-all border ${
                  isCurrent
                    ? 'bg-[#201f20] border-cyan-400/50 shadow-[0_0_15px_rgba(0,240,255,0.1)]'
                    : 'bg-[#131314] border-white/[0.06] hover:border-white/20 hover:bg-[#201f20]/60'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-xl bg-[#2a2a2b] border border-white/[0.06] group-hover:scale-105 transition-transform">
                    {mod.icon}
                  </div>
                  <span className="label-caps text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#2a2a2b] text-[#849495]">
                    {mod.tag}
                  </span>
                </div>
                <h3 className="font-display text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors">
                  {mod.name}
                </h3>
                <p className="text-xs text-[#849495] mt-1 leading-relaxed line-clamp-2">
                  {mod.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
