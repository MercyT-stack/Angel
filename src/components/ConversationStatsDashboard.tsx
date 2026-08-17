import React, { useMemo } from 'react';
import {
  BarChart3,
  Clock,
  MessageSquare,
  Sparkles,
  Users,
  Compass,
  Download,
  Share2,
  Bookmark,
  TrendingUp,
  Cpu,
  Search,
  Activity,
  Layers,
  ArrowRight,
  Flame,
  CheckCircle2,
  FileText,
  HelpCircle,
} from 'lucide-react';
import { ChatMessage } from '../types';

interface ConversationStatsDashboardProps {
  messages: ChatMessage[];
  onLaunchPrompt?: (prompt: string) => void;
  onSaveToVault?: () => void;
  onExportLog?: () => void;
}

export const ConversationStatsDashboard: React.FC<ConversationStatsDashboardProps> = ({
  messages,
  onLaunchPrompt,
  onSaveToVault,
  onExportLog,
}) => {
  // Compute analytics from the messages array
  const stats = useMemo(() => {
    const totalCount = messages.length;
    let userCount = 0;
    let angelCount = 0;
    let userWords = 0;
    let angelWords = 0;
    let totalSources = 0;
    const wordCounts: { [word: string]: number } = {};

    const stopWords = new Set([
      'the', 'and', 'to', 'a', 'of', 'in', 'i', 'is', 'that', 'it', 'on', 'you', 'this',
      'for', 'but', 'with', 'are', 'have', 'be', 'at', 'or', 'as', 'was', 'so', 'if',
      'out', 'not', 'what', 'can', 'my', 'your', 'we', 'all', 'by', 'an', 'do', 'from',
      'will', 'our', 'about', 'just', 'more', 'how', 'when', 'them', 'up', 'into', 'there',
      'then', 'get', 'see', 'let', 'like', 'than', 'over', 'also', 'some', 'me', 'want',
      'take', 'give', 'know', 'make', 'here', 'well', 'been', 'would', 'should', 'could',
      'angel', 'okay', 'right', 'look', 'think', 'need', 'way', 'much', 'very'
    ]);

    // Categorized topic dictionaries
    const topicCategories = {
      'Strategy & Leadership': ['strategy', 'market', 'business', 'growth', 'pitch', 'investor', 'revenue', 'scale', 'execution', 'decision', 'competitive', 'moat', 'venture'],
      'Health & Peak Endurance': ['health', 'sleep', 'doctor', 'endurance', 'fatigue', 'recovery', 'mental', 'focus', 'sprint', 'nutrition', 'energy', 'wellness', 'clinical'],
      'AI & Technology': ['ai', 'model', 'gemini', 'code', 'data', 'algorithm', 'system', 'compute', 'silicon', 'software', 'technology', 'intelligence', 'prompt'],
      'Global & Cross-Border': ['korean', 'asia', 'africa', 'nigeria', 'global', 'culture', 'markets', 'international', 'trade', 'expansion', 'currency', 'geopolitics'],
      'Creative & Humor': ['joke', 'funny', 'humor', 'corny', 'laugh', 'music', 'story', 'creative', 'idea', 'brainstorm'],
    };

    const detectedCategoryCounts: { [cat: string]: number } = {
      'Strategy & Leadership': 0,
      'Health & Peak Endurance': 0,
      'AI & Technology': 0,
      'Global & Cross-Border': 0,
      'Creative & Humor': 0,
    };

    messages.forEach((msg) => {
      const isUser = msg.sender === 'user';
      if (isUser) userCount++;
      else angelCount++;

      const words = msg.text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter((w) => w.length > 2);

      if (isUser) {
        userWords += words.length;
      } else {
        angelWords += words.length;
      }

      if (msg.sources && msg.sources.length > 0) {
        totalSources += msg.sources.length;
      }

      words.forEach((w) => {
        if (!stopWords.has(w)) {
          wordCounts[w] = (wordCounts[w] || 0) + 1;
        }

        // Check topic category matches
        Object.entries(topicCategories).forEach(([category, keywords]) => {
          if (keywords.includes(w)) {
            detectedCategoryCounts[category] += 1;
          }
        });
      });
    });

    const totalWords = userWords + angelWords;

    // Speaking rate: standard human speaking rate is ~140 words/min
    const userMinutes = userWords / 135;
    const angelMinutes = angelWords / 150;
    const totalEstMinutes = userMinutes + angelMinutes;

    // Top keywords
    const sortedKeywords = Object.entries(wordCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    // Active topics ranking
    const activeCategories = Object.entries(detectedCategoryCounts)
      .filter(([_, count]) => count > 0)
      .sort((a, b) => b[1] - a[1]);

    // Average words per turn
    const avgUserWords = userCount > 0 ? Math.round(userWords / userCount) : 0;
    const avgAngelWords = angelCount > 0 ? Math.round(angelWords / angelCount) : 0;

    // Balance Ratio
    const userPercentage = totalWords > 0 ? Math.round((userWords / totalWords) * 100) : 50;
    const angelPercentage = 100 - userPercentage;

    // Session Start & Duration
    const startTime = messages.length > 0 ? new Date(messages[0].timestamp) : null;
    const endTime = messages.length > 0 ? new Date(messages[messages.length - 1].timestamp) : null;
    let actualElapsedSec = 0;
    if (startTime && endTime) {
      actualElapsedSec = Math.max(0, Math.round((endTime.getTime() - startTime.getTime()) / 1000));
    }

    return {
      totalCount,
      userCount,
      angelCount,
      totalWords,
      userWords,
      angelWords,
      avgUserWords,
      avgAngelWords,
      userMinutes,
      angelMinutes,
      totalEstMinutes,
      userPercentage,
      angelPercentage,
      totalSources,
      sortedKeywords,
      activeCategories,
      startTime,
      endTime,
      actualElapsedSec,
    };
  }, [messages]);

  const formatMinutesSeconds = (minutes: number) => {
    const mins = Math.floor(minutes);
    const secs = Math.round((minutes - mins) * 60);
    if (mins === 0 && secs === 0) return '0s';
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  };

  return (
    <div
      id="conversation-analytics-dashboard"
      className="flex flex-col rounded-3xl bg-gradient-to-b from-stone-900/90 to-stone-950/95 border border-stone-800/90 shadow-2xl backdrop-blur-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 border-b border-stone-800/80 bg-stone-950/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-serif text-lg font-semibold text-stone-100 flex items-center gap-2">
              Conversation Intelligence & Statistics
            </h2>
            <p className="text-xs text-stone-400 font-mono">
              Live metrics, speaker talk-time balance, and semantic topic modeling for the current session
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          {onSaveToVault && (
            <button
              onClick={onSaveToVault}
              disabled={messages.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700/80 text-stone-300 hover:text-stone-100 text-xs font-medium transition disabled:opacity-40"
              title="Save current dialogue to Memory Vault"
            >
              <Bookmark className="w-3.5 h-3.5 text-amber-400" />
              <span>Save Session</span>
            </button>
          )}
          {onExportLog && (
            <button
              onClick={onExportLog}
              disabled={messages.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-medium transition disabled:opacity-40"
              title="Download conversation log"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Log</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center rounded-2xl bg-stone-950/60 border border-stone-800/60 text-stone-500 space-y-3">
            <Activity className="w-10 h-10 text-stone-700 animate-pulse" />
            <div>
              <p className="text-sm font-medium text-stone-300">No Dialogue Data Yet</p>
              <p className="text-xs text-stone-500 font-mono mt-1 max-w-sm">
                Start a live audio session or ask a strategic question to generate real-time metrics, speaker breakdown, and topic modeling.
              </p>
            </div>
            {onLaunchPrompt && (
              <button
                onClick={() =>
                  onLaunchPrompt("Angel, let's do a fast strategic check on my top priorities today.")
                }
                className="mt-2 px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-semibold transition flex items-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Start Sample Strategic Session
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Top 4 KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Metric 1: Total Turns */}
              <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800/90 flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase text-stone-400 tracking-wider">
                    Total Turns
                  </span>
                  <MessageSquare className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold font-mono text-stone-100">
                    {stats.totalCount}
                  </div>
                  <div className="text-[11px] text-stone-400 font-mono mt-0.5 flex items-center gap-2">
                    <span className="text-blue-300">{stats.userCount} You</span>
                    <span>•</span>
                    <span className="text-amber-300">{stats.angelCount} Angel</span>
                  </div>
                </div>
                <div className="w-full bg-stone-900 h-1.5 rounded-full overflow-hidden flex">
                  <div
                    className="bg-blue-400 h-full"
                    style={{ width: `${stats.totalCount > 0 ? (stats.userCount / stats.totalCount) * 100 : 50}%` }}
                  />
                  <div
                    className="bg-amber-400 h-full"
                    style={{ width: `${stats.totalCount > 0 ? (stats.angelCount / stats.totalCount) * 100 : 50}%` }}
                  />
                </div>
              </div>

              {/* Metric 2: Estimated Talk Time */}
              <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800/90 flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase text-stone-400 tracking-wider">
                    Est. Talk Time
                  </span>
                  <Clock className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold font-mono text-stone-100">
                    {formatMinutesSeconds(stats.totalEstMinutes)}
                  </div>
                  <div className="text-[11px] text-stone-400 font-mono mt-0.5">
                    User: {formatMinutesSeconds(stats.userMinutes)} | Angel: {formatMinutesSeconds(stats.angelMinutes)}
                  </div>
                </div>
                <div className="text-[10px] font-mono text-stone-500">
                  Calibrated ~140 wpm spoken cadence
                </div>
              </div>

              {/* Metric 3: Total Word Volume */}
              <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800/90 flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase text-stone-400 tracking-wider">
                    Words Exchanged
                  </span>
                  <TrendingUp className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold font-mono text-stone-100">
                    {stats.totalWords.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-stone-400 font-mono mt-0.5">
                    Avg: {stats.avgUserWords} w/turn (You) • {stats.avgAngelWords} w/turn (Angel)
                  </div>
                </div>
                <div className="text-[10px] font-mono text-stone-500">
                  Total vocabulary volume
                </div>
              </div>

              {/* Metric 4: Research & Search Citations */}
              <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800/90 flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase text-stone-400 tracking-wider">
                    Grounded Research
                  </span>
                  <Search className="w-4 h-4 text-purple-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold font-mono text-stone-100">
                    {stats.totalSources}
                  </div>
                  <div className="text-[11px] text-stone-400 font-mono mt-0.5">
                    Live web grounding citations
                  </div>
                </div>
                <div className="text-[10px] font-mono text-emerald-400/90 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Search Grounding Active
                </div>
              </div>
            </div>

            {/* Conversation Balance & Dynamic Progress */}
            <div className="p-5 rounded-2xl bg-stone-950 border border-stone-800/90 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-stone-200 font-medium">
                  <Users className="w-4 h-4 text-amber-400" />
                  <span>Speaker Dialogue Ratio</span>
                </div>
                <div className="font-mono text-[11px] space-x-3">
                  <span className="text-blue-400 font-semibold">You: {stats.userPercentage}%</span>
                  <span className="text-amber-400 font-semibold">Angel: {stats.angelPercentage}%</span>
                </div>
              </div>

              <div className="w-full h-3 bg-stone-900 rounded-full overflow-hidden flex p-0.5 border border-stone-800">
                <div
                  className="bg-gradient-to-r from-blue-600 to-blue-400 h-full rounded-l-full transition-all duration-500"
                  style={{ width: `${stats.userPercentage}%` }}
                  title={`You: ${stats.userPercentage}%`}
                />
                <div
                  className="bg-gradient-to-r from-amber-500 to-yellow-400 h-full rounded-r-full transition-all duration-500"
                  style={{ width: `${stats.angelPercentage}%` }}
                  title={`Angel: ${stats.angelPercentage}%`}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-stone-400 font-mono pt-1">
                <span>User Words: {stats.userWords}</span>
                <span>Angel Words: {stats.angelWords}</span>
              </div>
            </div>

            {/* Two-Column Deep Analytics: Key Topics & Keyword Density */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Column 1: Key Topics Discussed */}
              <div className="p-5 rounded-2xl bg-stone-950 border border-stone-800/90 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-stone-100 font-medium text-sm">
                    <Compass className="w-4 h-4 text-amber-400" />
                    <span>Key Topic Clusters Detected</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-stone-900 border border-stone-800 text-stone-400">
                    Semantic Matching
                  </span>
                </div>

                {stats.activeCategories.length === 0 ? (
                  <p className="text-xs text-stone-500 italic">
                    General conversation in progress. As you discuss strategy, markets, or health, topic clusters will dynamically populate.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {stats.activeCategories.map(([category, count], idx) => {
                      const maxCatCount = stats.activeCategories[0][1] || 1;
                      const pct = Math.round((count / maxCatCount) * 100);
                      return (
                        <div key={category} className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-mono">
                            <span className="text-stone-300">{category}</span>
                            <span className="text-amber-400 font-semibold">{count} references</span>
                          </div>
                          <div className="w-full bg-stone-900 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-amber-600 to-amber-400 h-full rounded-full transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Prompt generator based on detected topics */}
                {onLaunchPrompt && (
                  <div className="pt-2 border-t border-stone-800/70">
                    <button
                      onClick={() =>
                        onLaunchPrompt(
                          "Angel, summarize our strategic takeaways from this session into three immediate action items."
                        )
                      }
                      className="w-full py-2 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700/80 text-stone-200 text-xs font-medium transition flex items-center justify-center gap-2"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Synthesize Session Action Items</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Column 2: Keyword Frequency Density */}
              <div className="p-5 rounded-2xl bg-stone-950 border border-stone-800/90 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-stone-100 font-medium text-sm">
                    <Flame className="w-4 h-4 text-amber-400" />
                    <span>Keyword Frequency Density</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-stone-900 border border-stone-800 text-stone-400">
                    Top Keywords
                  </span>
                </div>

                {stats.sortedKeywords.length === 0 ? (
                  <p className="text-xs text-stone-500 italic">
                    Keywords will be analyzed as conversation expands.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {stats.sortedKeywords.map(([word, freq], idx) => (
                      <div
                        key={word}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-mono border transition ${
                          idx < 3
                            ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                            : 'bg-stone-900 border-stone-800 text-stone-300'
                        }`}
                      >
                        <span>{word}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-stone-950 text-stone-400 font-bold">
                          {freq}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="p-3 rounded-xl bg-stone-900/60 border border-stone-800/80 text-[11px] text-stone-400 font-mono space-y-1">
                  <div className="text-stone-300 font-semibold flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-amber-400" />
                    <span>Executive Session Summary:</span>
                  </div>
                  <p>
                    Session contains <strong className="text-stone-200">{stats.totalCount} messages</strong> across{' '}
                    <strong className="text-stone-200">{stats.totalWords} words</strong>. Average response depth is{' '}
                    <strong className="text-stone-200">{stats.avgAngelWords} words</strong> from Angel.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
