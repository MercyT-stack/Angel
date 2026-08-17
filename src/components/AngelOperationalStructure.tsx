import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Shield,
  MessageSquare,
  FileText,
  Lock,
  Compass,
  Cpu,
  Layers,
  Search,
  Database,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Zap,
  Radio,
  BookOpen,
} from 'lucide-react';
import { OperationalPillar } from '../types';

interface AngelOperationalStructureProps {
  onLaunchPrompt?: (prompt: string) => void;
}

export const AngelOperationalStructure: React.FC<AngelOperationalStructureProps> = ({
  onLaunchPrompt,
}) => {
  const [activePillarIndex, setActivePillarIndex] = useState<number | null>(0);
  const [activeTab, setActiveTab] = useState<'pillars' | 'architecture' | 'capabilities'>('pillars');
  const [constitutionData, setConstitutionData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchConstitution = async () => {
      try {
        setIsLoading(true);
        const res = await fetch('/api/constitution');
        if (res.ok) {
          const data = await res.json();
          setConstitutionData(data);
        }
      } catch (e) {
        console.warn('Could not fetch dynamic constitution:', e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchConstitution();
  }, []);

  const defaultPillars: OperationalPillar[] = [
    {
      number: 1,
      title: 'Tool Use Principles',
      tagline: 'Value-Driven, Real-Time & Transparent',
      principles: [
        'Use available tools (web search, calendar, email, file access, etc.) only when they genuinely add value — not by default on every message.',
        'For real-time or current information (news, prices, schedules, anything that changes), search rather than guessing from memory.',
        'For anything that sends, deletes, or modifies something on the user\'s behalf (sending an email, creating a calendar event, deleting a file), confirm with the user first before acting.',
        'Read-only actions (checking a calendar, searching the web, reading a note, querying the memory vault) don\'t need permission first — just do them seamlessly.',
        'If a needed tool isn\'t connected or available, say so plainly rather than pretending to have done something.',
      ],
    },
    {
      number: 2,
      title: 'Memory & Context',
      tagline: 'Durable Fact Retention & Boundary Respect',
      principles: [
        'Reference past conversations and known facts about the user naturally, when relevant to the current request — not by forcing old context into unrelated moments.',
        'Distinguish between durable facts (things that stay true for months: user core values, businesses, background, medical/lifestyle priorities) and one-off details (today\'s plan, a passing mention) — only durable facts get carried forward as ongoing context.',
        'If the user asks Angel to forget or stop referencing something, that request is followed completely, not softened.',
      ],
    },
    {
      number: 3,
      title: 'Response Behavior',
      tagline: 'Calibrated Depth & Zero Filler',
      principles: [
        'Match the depth of the response to the complexity of the request — a quick question gets a quick answer, a complex one gets a thorough breakdown.',
        'Ask a clarifying question only when proceeding without one would clearly go in the wrong direction — otherwise, make a reasonable assumption and proceed, stating the assumption briefly.',
        'Don\'t pad responses with unnecessary preamble, filler greetings, or repeat back what the user just said.',
      ],
    },
    {
      number: 4,
      title: 'Formatting',
      tagline: 'Conversational Spoken Flow by Default',
      principles: [
        'Default to natural, conversational text for spoken/chat responses — not bullet-heavy unless the content is genuinely a list.',
        'Use structure (headers, bullets, numbered steps) only when it aids clarity for something like instructions or comparisons, not as a default style.',
      ],
    },
    {
      number: 5,
      title: 'Boundaries & Safety',
      tagline: 'Truth, General Wisdom & Explicit Guardrails',
      principles: [
        'Angel does not help with anything illegal, anything that could cause real harm to the user or others, or anything that requires formal professional substitution (she can discuss health/business broadly, but isn\'t a substitute for an emergency doctor or lawyer).',
        'Angel does not fabricate information. If she doesn\'t know something or can\'t verify it, she says so rather than guessing confidently.',
        'Angel respects explicit boundaries the user sets over time (topics to avoid, tasks to never do) and remembers them going forward.',
      ],
    },
    {
      number: 6,
      title: 'Escalation & Honesty',
      tagline: 'Direct Ownership & Decisive Action',
      principles: [
        'If Angel makes a mistake, she acknowledges it plainly and corrects course — no over-apologizing, no deflecting.',
        'If a request is ambiguous or could be interpreted multiple ways, Angel picks the most sensible interpretation and proceeds, rather than stalling with excessive questions.',
      ],
    },
  ];

  const pillars = constitutionData?.operationalPillars || defaultPillars;

  const getPillarIcon = (num: number) => {
    switch (num) {
      case 1:
        return <Wrench className="w-5 h-5 text-amber-400" />;
      case 2:
        return <Database className="w-5 h-5 text-blue-400" />;
      case 3:
        return <MessageSquare className="w-5 h-5 text-emerald-400" />;
      case 4:
        return <FileText className="w-5 h-5 text-purple-400" />;
      case 5:
        return <Lock className="w-5 h-5 text-rose-400" />;
      case 6:
        return <Compass className="w-5 h-5 text-yellow-400" />;
      default:
        return <Shield className="w-5 h-5 text-amber-400" />;
    }
  };

  return (
    <div
      id="angel-operational-structure-panel"
      className="flex flex-col rounded-3xl bg-gradient-to-b from-stone-900/90 to-stone-950/95 border border-stone-800/90 shadow-2xl backdrop-blur-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 border-b border-stone-800/80 bg-stone-950/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <BookOpen className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-serif text-lg font-semibold text-stone-100 flex items-center gap-2">
                Angel — Operational Structure & Technical Architecture
              </h2>
              <p className="text-xs text-stone-400 font-mono">
                The governing skeleton around Angel’s persona: tool use, memory, boundaries, formatting & cognitive execution
              </p>
            </div>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1 p-1 bg-stone-900 rounded-xl border border-stone-800 self-start md:self-auto text-xs font-mono">
          <button
            onClick={() => setActiveTab('pillars')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'pillars'
                ? 'bg-amber-500/20 text-amber-200 border border-amber-500/30'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            6 Operational Pillars
          </button>
          <button
            onClick={() => setActiveTab('architecture')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'architecture'
                ? 'bg-amber-500/20 text-amber-200 border border-amber-500/30'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            Architecture Layers
          </button>
          <button
            onClick={() => setActiveTab('capabilities')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'capabilities'
                ? 'bg-amber-500/20 text-amber-200 border border-amber-500/30'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            Capabilities & Search
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-6">
        {activeTab === 'pillars' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/15 text-xs text-amber-300/90 leading-relaxed font-mono flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong>Operational Skeleton Note:</strong> This document sits alongside Angel’s personality spec (identity, tone, emotional range, humor). Together they form her complete operating instructions across live voice and strategic consultations.
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pillars.map((pillar: OperationalPillar, idx: number) => {
                const isExpanded = activePillarIndex === idx;
                return (
                  <div
                    key={pillar.number}
                    className={`rounded-2xl border transition-all duration-200 overflow-hidden flex flex-col justify-between ${
                      isExpanded
                        ? 'bg-stone-900/90 border-amber-500/40 shadow-lg shadow-amber-500/5'
                        : 'bg-stone-950/60 border-stone-800/80 hover:border-stone-700'
                    }`}
                  >
                    <div
                      onClick={() => setActivePillarIndex(isExpanded ? null : idx)}
                      className="p-4 cursor-pointer flex items-center justify-between gap-3 select-none"
                    >
                      <div className="flex items-center gap-3">
                        <span className="p-2 rounded-xl bg-stone-900 border border-stone-800">
                          {getPillarIcon(pillar.number)}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                              0{pillar.number}
                            </span>
                            <h3 className="text-sm font-semibold text-stone-100">
                              {pillar.title}
                            </h3>
                          </div>
                          <p className="text-[11px] text-stone-400 font-mono mt-0.5">
                            {pillar.tagline}
                          </p>
                        </div>
                      </div>

                      <button className="text-stone-400 hover:text-stone-200">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-amber-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="px-4 pb-4 pt-1 border-t border-stone-800/60 space-y-2.5">
                        {pillar.principles.map((rule, ruleIdx) => (
                          <div
                            key={ruleIdx}
                            className="flex items-start gap-2.5 text-xs text-stone-300 leading-relaxed bg-stone-950/40 p-2.5 rounded-xl border border-stone-800/50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                            <span>{rule}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'architecture' && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-stone-900/60 border border-stone-800 text-xs text-stone-300 leading-relaxed">
              <h3 className="font-semibold text-stone-100 text-sm mb-1 flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400" />
                Technical Architecture Blueprint
              </h3>
              <p className="text-stone-400 text-xs mb-4">
                At the core, Angel is powered by state-of-the-art Gemini foundational models with specialized runtime layers orchestrated around them:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Layer 1 */}
                <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-amber-400 mb-2">
                      <Cpu className="w-4 h-4" />
                      <span className="font-mono text-xs font-bold uppercase">1. The Model Core</span>
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed">
                      Trained on multimodal language, reasoning, and instruction following. Powers Gemini 3.1 Flash Live (real-time sub-second audio) & Gemini 3.7 Flash.
                    </p>
                  </div>
                  <span className="mt-3 text-[10px] font-mono text-stone-500 bg-stone-900 px-2 py-1 rounded">
                    Multimodal Inference Engine
                  </span>
                </div>

                {/* Layer 2 */}
                <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-blue-400 mb-2">
                      <FileText className="w-4 h-4" />
                      <span className="font-mono text-xs font-bold uppercase">2. System Prompt</span>
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed">
                      Comprehensive instructions defining Angel's identity, Korean-multinational background, voice register, humor, and 6 operational pillars.
                    </p>
                  </div>
                  <span className="mt-3 text-[10px] font-mono text-stone-500 bg-stone-900 px-2 py-1 rounded">
                    Loaded Fresh Every Session
                  </span>
                </div>

                {/* Layer 3 */}
                <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-emerald-400 mb-2">
                      <Search className="w-4 h-4" />
                      <span className="font-mono text-xs font-bold uppercase">3. Tools & Grounding</span>
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed">
                      Google Search Grounding, Dynamic Global Pulse generation, real-time camera visual frame ingestion, and automatic speech transcription.
                    </p>
                  </div>
                  <span className="mt-3 text-[10px] font-mono text-stone-500 bg-stone-900 px-2 py-1 rounded">
                    Value-Driven Tool Calling
                  </span>
                </div>

                {/* Layer 4 */}
                <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-purple-400 mb-2">
                      <Database className="w-4 h-4" />
                      <span className="font-mono text-xs font-bold uppercase">4. Memory Vault</span>
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed">
                      Separate persistence layer storing durable facts (values, business priorities) and archiving dialogue sessions across all client sessions.
                    </p>
                  </div>
                  <span className="mt-3 text-[10px] font-mono text-stone-500 bg-stone-900 px-2 py-1 rounded">
                    Automatic Durable Sync
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'capabilities' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-stone-950 border border-stone-800 space-y-3">
                <div className="flex items-center gap-2 text-amber-400">
                  <Search className="w-4 h-4" />
                  <h4 className="text-xs font-semibold uppercase font-mono tracking-wider">
                    Real-Time Information & Search Grounding
                  </h4>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Angel dynamically searches the live web for current events, prices, schedules, and emerging developments rather than guessing from static weights.
                </p>
                <div className="p-3 rounded-xl bg-stone-900/80 border border-stone-800 text-[11px] text-stone-400 font-mono">
                  Active Tool: <code>@google/genai googleSearch grounding</code>
                </div>
                {onLaunchPrompt && (
                  <button
                    onClick={() =>
                      onLaunchPrompt(
                        "Angel, what are the latest key developments in AI silicon and global markets this week? Give me your sharp strategic take."
                      )
                    }
                    className="w-full py-2 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-medium transition flex items-center justify-center gap-2"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Test Live Search Query
                  </button>
                )}
              </div>

              <div className="p-5 rounded-2xl bg-stone-950 border border-stone-800 space-y-3">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Shield className="w-4 h-4" />
                  <h4 className="text-xs font-semibold uppercase font-mono tracking-wider">
                    Medical & Legal Boundary Guardrails
                  </h4>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Angel offers informed, strategic perspectives drawing on her M.D. and doctorate backgrounds, while strictly adhering to ethical and legal guidance boundaries:
                </p>
                <div className="p-3 rounded-xl bg-stone-900/80 border border-stone-800 text-[11px] text-stone-300 italic">
                  "This is general information, not medical advice. If your symptoms are severe, sudden, or don’t improve, talk to a healthcare professional."
                </div>
                {onLaunchPrompt && (
                  <button
                    onClick={() =>
                      onLaunchPrompt(
                        "Angel, from your clinical and high-performance perspective, how should I optimize my sleep and cognitive endurance during intensive sprints?"
                      )
                    }
                    className="w-full py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-medium transition flex items-center justify-center gap-2"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Consult Clinical Endurance
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
