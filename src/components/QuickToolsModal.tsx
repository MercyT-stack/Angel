import React from 'react';
import { X, BookOpen, Globe2, Plug, Shield, Sliders, BarChart3, Cpu, MessageSquare, LayoutGrid, Lock } from 'lucide-react';
import { AngelHexLogo } from './AngelHexLogo';

interface QuickToolsModalProps { isOpen: boolean; onClose: () => void; activeTab: string; onSelectTab: (tab: any) => void; }

export const QuickToolsModal: React.FC<QuickToolsModalProps> = ({ isOpen, onClose, activeTab, onSelectTab }) => {
  if (!isOpen) return null;
  const modules = [
    { id: 'tasks', name: 'Agent Task Engine', description: 'Goal decomposition, approvals, tool orchestration and execution.', icon: <Cpu className="w-5 h-5 text-cyan-400" />, tag: 'CORE' },
    { id: 'chat', name: 'Chat & Intelligence', description: 'Angel conversation, Live, dictation, vision, files and smarter answers in one workspace.', icon: <MessageSquare className="w-5 h-5 text-cyan-400" />, tag: 'CORE' },
    { id: 'projects', name: 'Projects', description: 'Organize work, files, context and project-specific memory.', icon: <LayoutGrid className="w-5 h-5 text-cyan-400" />, tag: 'CORE' },
    { id: 'vault', name: 'Memory Vault', description: 'Persistent recall of user-approved memories and conversations.', icon: <Lock className="w-5 h-5 text-purple-400" />, tag: 'KNOWLEDGE' },
    { id: 'pulse', name: 'World Pulse', description: 'Current world, business, culture, technology and trend awareness.', icon: <Globe2 className="w-5 h-5 text-cyan-400" />, tag: 'INTEL' },
    { id: 'integrations', name: 'Integrations & Apps', description: 'Connect approved apps and services for task execution.', icon: <Plug className="w-5 h-5 text-emerald-400" />, tag: 'TOOLS' },
    { id: 'audit', name: 'Security & Activity', description: 'Approval history, consequential-action records and security visibility.', icon: <Shield className="w-5 h-5 text-amber-400" />, tag: 'SECURITY' },
    { id: 'structure', name: 'Angel Workspace', description: 'Angel operational principles and capability architecture.', icon: <BookOpen className="w-5 h-5 text-indigo-400" />, tag: 'SYSTEM' },
    { id: 'stats', name: 'Dialogue Analytics', description: 'Conversation and interaction metrics where enabled.', icon: <BarChart3 className="w-5 h-5 text-rose-400" />, tag: 'METRICS' },
    { id: 'settings', name: 'Settings', description: 'Appearance, personalization, permissions, voice selection, wake words and account controls.', icon: <Sliders className="w-5 h-5 text-zinc-400" />, tag: 'CONFIG' },
  ];
  return <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
    <div className="w-full max-w-2xl bg-[#0B1118] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-5 max-h-[85vh] flex flex-col">
      <div className="flex items-center justify-between border-b border-white/[0.06] pb-4"><div className="flex items-center gap-3"><AngelHexLogo size={28} /><div><h2 className="font-display text-lg font-bold text-white">Angel Command Deck</h2><p className="text-xs text-zinc-500">Tools, workspace modules and configuration</p></div></div><button onClick={onClose} className="p-1.5 rounded-xl bg-white/[0.05] text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto pr-1">{modules.map((mod) => { const isCurrent = activeTab === mod.id; return <button key={mod.id} type="button" onClick={() => { onSelectTab(mod.id); onClose(); }} className={`text-left group rounded-2xl p-4 transition-all border ${isCurrent ? 'bg-cyan-400/10 border-cyan-300/35' : 'bg-white/[0.02] border-white/[0.06] hover:border-white/20 hover:bg-white/[0.04]'}`}><div className="flex items-center justify-between mb-2"><div className="p-2 rounded-xl bg-white/[0.05] border border-white/[0.06]">{mod.icon}</div><span className="label-caps text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/[0.05] text-zinc-500">{mod.tag}</span></div><h3 className="font-display text-sm font-semibold text-white group-hover:text-cyan-200">{mod.name}</h3><p className="text-xs text-zinc-500 mt-1 leading-relaxed">{mod.description}</p></button>; })}</div>
    </div>
  </div>;
};
