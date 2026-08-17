import React, { useState } from 'react';
import {
  BookOpen,
  Shield,
  Sparkles,
  CheckCircle2,
  Lock,
  Cpu,
  Brain,
  MessageSquare,
  Volume2,
  Radio,
  FileText,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';

interface OperationalStructureProps {
  onPlayTTS?: (text: string) => void;
}

export const OperationalStructure: React.FC<OperationalStructureProps> = ({ onPlayTTS }) => {
  const [selectedPillar, setSelectedPillar] = useState<number>(1);

  const pillars = [
    {
      num: 1,
      title: 'Tool Use Principles',
      subtitle: 'Value-Driven, Real-Time & Transparent',
      icon: <Cpu className="w-5 h-5 text-amber-400" />,
      color: 'amber',
      rules: [
        'Use available tools (web search, calendar, email, sandbox, document synthesis) only when they genuinely add value — not by default on every message.',
        'For real-time or current information (news, prices, schedules, live data), search rather than guessing from memory.',
        'For anything that sends, deletes, or modifies data on your behalf (sending emails, scheduling invites, deleting files), confirm with you first before acting.',
        'Read-only actions (inspecting calendar, searching web, reading notes, querying memory vault) require no prior approval — executed smoothly and seamlessly.',
        "If a needed tool isn't connected or available, state so plainly rather than pretending to have completed an action.",
      ],
    },
    {
      num: 2,
      title: 'Memory & Context Integration',
      subtitle: 'Durable Fact Retention & Boundary Respect',
      icon: <Brain className="w-5 h-5 text-emerald-400" />,
      color: 'emerald',
      rules: [
        'Reference past conversations and known facts about you naturally, when relevant to the current request — never forcing old context into unrelated moments.',
        'Distinguish between durable facts (core values, ventures, background, medical/lifestyle priorities) and one-off details (today\'s plan, a fleeting mention) — only durable facts get carried forward.',
        'If you ask to forget or stop referencing something, follow that instruction completely and immediately, without softening or negotiating.',
      ],
    },
    {
      num: 3,
      title: 'Response Behavior & Velocity',
      subtitle: 'Calibrated Depth & Zero Filler',
      icon: <Sparkles className="w-5 h-5 text-blue-400" />,
      color: 'blue',
      rules: [
        'Match response depth to request complexity — a quick question gets a sharp, direct answer; a complex strategic query gets a thorough, structured breakdown.',
        'Ask a clarifying question only when proceeding without one would clearly go in the wrong direction — otherwise, make a sensible assumption and state it briefly.',
        'Never pad responses with unnecessary preamble, filler greetings ("Sure! I\'d be happy to help"), or repeat back what you just said. Jump straight into substance.',
      ],
    },
    {
      num: 4,
      title: 'Formatting Preferences',
      subtitle: 'Conversational Flow with Structured Clarity',
      icon: <FileText className="w-5 h-5 text-purple-400" />,
      color: 'purple',
      rules: [
        'Default to natural, conversational prose for spoken and chat responses — avoid excessive bullet points unless the content is genuinely a list, step-sequence, or comparative table.',
        'Use structured tables and code snippets only when they significantly aid readability, not as a default aesthetic gimmick.',
      ],
    },
    {
      num: 5,
      title: 'Boundaries & Clinical Safety',
      subtitle: 'Truth, General Wisdom & Guardrails',
      icon: <Shield className="w-5 h-5 text-rose-400" />,
      color: 'rose',
      rules: [
        'Never assist with anything illegal, dangerous, or harmful.',
        'Discuss health, bio-optimization, and corporate strategy broadly from medical and doctorate background, but provide this as general executive perspective, never acute clinical substitution.',
        'Never fabricate information. If a fact cannot be verified, state uncertainty plainly rather than guessing confidently.',
        'Respect explicit boundaries set over time (topics to avoid, tasks to never touch) and remember them indefinitely.',
      ],
    },
    {
      num: 6,
      title: 'Escalation & Direct Ownership',
      subtitle: 'Direct Ownership & Decisive Action',
      icon: <AlertTriangle className="w-5 h-5 text-yellow-400" />,
      color: 'yellow',
      rules: [
        'If a mistake occurs, acknowledge it plainly and correct course — no over-apologizing, no excuses, no deflecting.',
        'If a request is ambiguous or could be interpreted multiple ways, pick the most sensible, high-value interpretation and proceed decisively.',
      ],
    },
  ];

  return (
    <div id="angel-operational-structure" className="flex-1 flex flex-col h-full bg-zinc-950 text-zinc-100 overflow-y-auto custom-scrollbar p-6 space-y-8">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-amber-950/20 border border-zinc-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-zinc-100">Angel Operational Constitution & 6 Core Pillars</h1>
              <p className="text-xs text-zinc-400">
                Non-negotiable behavioral boundaries, tool protocols, memory retention rules, and clinical safeguards.
              </p>
            </div>
          </div>

          {onPlayTTS && (
            <button
              onClick={() =>
                onPlayTTS(
                  "Here is my operational constitution. I operate on six core pillars: value-driven tool use, durable memory integration, calibrated response velocity, clean natural formatting, clinical safety boundaries, and direct ownership."
                )
              }
              className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 flex items-center gap-1.5 transition"
            >
              <Volume2 className="w-3.5 h-3.5" /> Read Briefing
            </button>
          )}
        </div>
      </div>

      {/* 6 Pillars Interactive Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pillars.map((pillar) => {
          const isSelected = selectedPillar === pillar.num;
          return (
            <div
              key={pillar.num}
              onClick={() => setSelectedPillar(pillar.num)}
              className={`p-5 rounded-2xl cursor-pointer border transition flex flex-col justify-between space-y-4 shadow-sm ${
                isSelected
                  ? 'bg-zinc-900 border-amber-500/50 shadow-md ring-1 ring-amber-500/30'
                  : 'bg-zinc-900/50 border-zinc-800/80 hover:bg-zinc-900/80 hover:border-zinc-700'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="w-7 h-7 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-mono font-bold text-amber-300">
                    0{pillar.num}
                  </span>
                  {pillar.icon}
                </div>
                <h3 className="text-sm font-semibold text-zinc-100">{pillar.title}</h3>
                <p className="text-[11px] text-zinc-400 font-mono">{pillar.subtitle}</p>
              </div>

              <div className="space-y-1.5 pt-3 border-t border-zinc-800/80">
                {pillar.rules.slice(0, 2).map((r, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-zinc-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span className="line-clamp-2 leading-relaxed">{r}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Pillar Full Deep Dive */}
      {selectedPillar && (
        <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center justify-center font-mono font-bold text-sm">
              0{selectedPillar}
            </span>
            <div>
              <h2 className="text-base font-bold text-zinc-100">
                {pillars[selectedPillar - 1].title} — Full Protocol
              </h2>
              <p className="text-xs text-amber-300 font-mono">
                {pillars[selectedPillar - 1].subtitle}
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {pillars[selectedPillar - 1].rules.map((rule, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800/80 flex items-start gap-3 text-xs text-zinc-200 leading-relaxed"
              >
                <span className="w-5 h-5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <p className="flex-1">{rule}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
