import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChatMessage } from '../types';
import {
  MessageSquare,
  Copy,
  Check,
  Trash2,
  Download,
  Volume2,
  Sparkles,
  User,
  ShieldAlert,
  Save,
  BookmarkCheck,
  Search,
  X,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';

interface TranscriptViewProps {
  messages: ChatMessage[];
  onClearTranscript: () => void;
  onSaveToVault?: () => void;
  onPlayTTS?: (text: string) => void;
  onRateMessage?: (messageId: string, rating: 'up' | 'down' | null) => void;
  liveUserTranscript?: string;
  liveAngelTranscript?: string;
  isLiveActive: boolean;
}

export const TranscriptView: React.FC<TranscriptViewProps> = ({
  messages,
  onClearTranscript,
  onSaveToVault,
  onPlayTTS,
  onRateMessage,
  liveUserTranscript,
  liveAngelTranscript,
  isLiveActive,
}) => {
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [savedVaultSuccess, setSavedVaultSuccess] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [feedbackMap, setFeedbackMap] = useState<Record<string, 'up' | 'down' | null>>({});
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Filter messages based on search query
  const filteredMessages = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return messages;
    return messages.filter((m) => {
      const textMatch = m.text.toLowerCase().includes(query);
      const senderMatch = (m.sender === 'user' ? 'you' : 'angel').includes(query);
      const sourceMatch = m.sources?.some(
        (s) => s.title.toLowerCase().includes(query) || s.uri.toLowerCase().includes(query)
      );
      return textMatch || senderMatch || sourceMatch;
    });
  }, [messages, searchQuery]);

  // Helper to highlight search matches in message text
  const renderHighlightedText = (text: string, query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return text;
    try {
      const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escaped})`, 'gi');
      const parts = text.split(regex);
      return parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-amber-500/30 text-amber-200 px-0.5 py-0.2 rounded font-medium">
            {part}
          </mark>
        ) : (
          part
        )
      );
    } catch {
      return text;
    }
  };

  // Auto-scroll on new messages or streaming transcript when not actively searching
  useEffect(() => {
    if (scrollRef.current && !searchQuery.trim()) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, liveUserTranscript, liveAngelTranscript, searchQuery]);

  const handleRateMessage = (msgId: string, rating: 'up' | 'down') => {
    const currentRating = feedbackMap[msgId] ?? messages.find((m) => m.id === msgId)?.feedback ?? null;
    const nextRating = currentRating === rating ? null : rating;
    setFeedbackMap((prev) => ({ ...prev, [msgId]: nextRating }));
    if (onRateMessage) {
      onRateMessage(msgId, nextRating);
    }
  };

  const handleSaveToVaultClick = () => {
    if (onSaveToVault) {
      onSaveToVault();
      setSavedVaultSuccess(true);
      setTimeout(() => setSavedVaultSuccess(false), 2500);
    }
  };

  const handleCopy = () => {
    const text = messages
      .map(
        (m) =>
          `[${new Date(m.timestamp).toLocaleTimeString()}] ${
            m.sender === 'user' ? 'You' : 'Angel'
          }: ${m.text}`
      )
      .join('\n\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (messages.length === 0) return;

    const formattedDate = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const header = [
      '=================================================================',
      '                   ANGEL CONVERSATION LOG                        ',
      '=================================================================',
      `Session Date  : ${formattedDate}`,
      `Total Turns   : ${messages.length}`,
      `Assistant     : Angel (Strategic Executive & AI Companion)`,
      '=================================================================\n',
    ].join('\n');

    const conversationBody = messages
      .map((m, idx) => {
        const time = new Date(m.timestamp).toLocaleTimeString();
        const speaker = m.sender === 'user' ? 'YOU' : 'ANGEL';
        const separator = '-----------------------------------------------------------------';
        let entry = `${separator}\n[#${idx + 1}] [${time}] ${speaker}:\n\n${m.text.trim()}\n`;
        
        if (m.sources && m.sources.length > 0) {
          entry += `\n  Sources Referenced:\n` + m.sources.map((s) => `  * ${s.title}: ${s.uri}`).join('\n') + '\n';
        }
        return entry;
      })
      .join('\n');

    const footer = [
      '\n=================================================================',
      '                    END OF CONVERSATION LOG                      ',
      '=================================================================',
    ].join('\n');

    const fullLog = `${header}\n${conversationBody}\n${footer}`;

    const blob = new Blob([fullLog], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const fileTimestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    a.href = url;
    a.download = `Angel-Conversation-Log-${fileTimestamp}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2200);
  };

  return (
    <div
      id="transcript-view-panel"
      className="flex flex-col h-full rounded-2xl bg-zinc-900/60 border border-zinc-800/80 backdrop-blur-xl shadow-xl overflow-hidden"
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800/80 bg-zinc-950/40">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-semibold tracking-wide text-zinc-200 uppercase font-mono">
            Live Dialogue Transcript
          </span>
          {isLiveActive && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] text-emerald-400 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Syncing
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {onSaveToVault && (
            <button
              id="save-to-vault-btn"
              onClick={handleSaveToVaultClick}
              disabled={messages.length === 0}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition ${
                savedVaultSuccess
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 disabled:opacity-30'
              }`}
              title="Save this conversation into Angel's Vault"
            >
              {savedVaultSuccess ? (
                <>
                  <BookmarkCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Save to Vault</span>
                </>
              )}
            </button>
          )}
          <button
            id="copy-transcript-btn"
            onClick={handleCopy}
            disabled={messages.length === 0}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80 disabled:opacity-40 transition"
            title="Copy Dialogue"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
          <button
            id="download-transcript-btn"
            onClick={handleDownload}
            disabled={messages.length === 0}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition disabled:opacity-40 ${
              downloaded
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/90 border border-zinc-700/60 bg-zinc-800/40'
            }`}
            title="Download formatted conversation transcript as text file"
          >
            {downloaded ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Downloaded!</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Export Log</span>
              </>
            )}
          </button>
          <button
            id="clear-transcript-btn"
            onClick={onClearTranscript}
            disabled={messages.length === 0}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-300 hover:bg-rose-950/30 disabled:opacity-40 transition"
            title="Clear Transcript"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="px-4 py-2.5 bg-zinc-950/60 border-b border-zinc-800/60 flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="transcript-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setSearchQuery('');
              }
            }}
            placeholder="Search dialogue by keyword, speaker, or source... (Press Esc to clear)"
            className="w-full bg-zinc-900/90 border border-zinc-800 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 rounded-xl pl-8 pr-8 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none transition font-sans"
          />
          {searchQuery && (
            <button
              id="clear-transcript-search-btn"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-md text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 transition"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {searchQuery.trim() && (
          <span
            id="transcript-search-count-badge"
            className={`text-[10px] font-mono px-2 py-1 rounded-lg border whitespace-nowrap shrink-0 ${
              filteredMessages.length > 0
                ? 'bg-amber-500/10 border-amber-500/20 text-amber-300'
                : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
            }`}
          >
            {filteredMessages.length} {filteredMessages.length === 1 ? 'match' : 'matches'}
          </span>
        )}
      </div>

      {/* Message List */}
      <div ref={scrollRef} className="flex-1 p-4 overflow-y-auto space-y-4 scroll-smooth">
        {messages.length === 0 && !liveUserTranscript && !liveAngelTranscript ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-zinc-500 space-y-2">
            <Sparkles className="w-8 h-8 text-amber-500/30 animate-pulse" />
            <p className="text-sm font-serif text-zinc-400">"Speak your mind. I'm listening with full attention."</p>
            <p className="text-xs text-zinc-600 font-mono">
              Press "Start Live Dialogue" to begin real-time voice streaming with Angel.
            </p>
          </div>
        ) : filteredMessages.length === 0 && searchQuery.trim() ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-zinc-500 space-y-3">
            <Search className="w-7 h-7 text-zinc-600" />
            <div>
              <p className="text-xs font-medium text-zinc-400">
                No turns matching "{searchQuery}"
              </p>
              <p className="text-[11px] text-zinc-500 font-mono mt-0.5">
                Try searching for another keyword or speaker name
              </p>
            </div>
            <button
              onClick={() => setSearchQuery('')}
              className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 border border-zinc-700 transition"
            >
              Clear Search Filter
            </button>
          </div>
        ) : (
          <>
            {filteredMessages.map((msg) => {
              const isAngel = msg.sender === 'angel';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 text-sm animate-in fade-in duration-200 ${
                    isAngel ? 'items-start' : 'items-start flex-row-reverse'
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 border ${
                      isAngel
                        ? 'border-amber-500/40 bg-gradient-to-tr from-amber-600 to-yellow-400 text-stone-950 font-serif font-bold text-xs shadow-md shadow-amber-500/20'
                        : 'border-zinc-700 bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    {isAngel ? 'A' : <User className="w-3.5 h-3.5" />}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 space-y-1.5 shadow-md ${
                      isAngel
                        ? 'bg-zinc-800/80 border border-amber-500/20 text-zinc-100'
                        : 'bg-gradient-to-r from-amber-500/20 to-yellow-500/15 border border-amber-500/30 text-amber-100'
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between gap-3 text-[10px] font-mono text-zinc-400">
                      <span className="font-semibold text-zinc-300">
                        {isAngel ? 'Angel' : 'You'}
                      </span>
                      <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>

                    {/* Image Attachment if present */}
                    {msg.imageUrl && (
                      <div className="rounded-lg overflow-hidden border border-zinc-700 max-w-xs my-1">
                        <img src={msg.imageUrl} alt="Shared context" className="w-full h-auto object-cover" />
                      </div>
                    )}

                    {/* Content */}
                    <div className="text-xs leading-relaxed whitespace-pre-wrap font-sans">
                      {renderHighlightedText(msg.text, searchQuery)}
                    </div>

                    {/* Grounded Web Citations if search tool was utilized */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="pt-2 border-t border-zinc-700/50 space-y-1">
                        <div className="text-[10px] font-mono text-amber-400/90 flex items-center gap-1 font-semibold">
                          <Sparkles className="w-3 h-3" /> Grounded Web Sources
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {msg.sources.slice(0, 4).map((src, srcIdx) => (
                            <a
                              key={srcIdx}
                              href={src.uri}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-900 hover:bg-zinc-800 text-[10px] text-amber-300/90 hover:text-amber-200 border border-zinc-700/60 max-w-[200px] truncate transition"
                              title={src.title}
                            >
                              <span className="truncate">{src.title || src.uri}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Actions Footer: Fine-Tuning Rating & Audio Replay */}
                    <div className="pt-2 mt-0.5 border-t border-zinc-700/40 flex items-center justify-between gap-2">
                      {isAngel ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-zinc-500 font-mono hidden sm:inline">Rate:</span>
                          <div className="flex items-center gap-1">
                            <button
                              id={`rate-up-${msg.id}`}
                              onClick={() => handleRateMessage(msg.id, 'up')}
                              className={`p-1 rounded-md text-xs transition flex items-center gap-1 ${
                                (feedbackMap[msg.id] ?? msg.feedback) === 'up'
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm shadow-emerald-500/20'
                                  : 'text-zinc-500 hover:text-emerald-400 hover:bg-zinc-700/50'
                              }`}
                              title="Rate response as accurate & helpful (fine-tunes Angel)"
                            >
                              <ThumbsUp className="w-3 h-3" />
                              {(feedbackMap[msg.id] ?? msg.feedback) === 'up' && (
                                <span className="text-[9px] font-mono text-emerald-300 font-medium">Helpful</span>
                              )}
                            </button>

                            <button
                              id={`rate-down-${msg.id}`}
                              onClick={() => handleRateMessage(msg.id, 'down')}
                              className={`p-1 rounded-md text-xs transition flex items-center gap-1 ${
                                (feedbackMap[msg.id] ?? msg.feedback) === 'down'
                                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 shadow-sm shadow-rose-500/20'
                                  : 'text-zinc-500 hover:text-rose-400 hover:bg-zinc-700/50'
                              }`}
                              title="Flag response for refinement / improvement"
                            >
                              <ThumbsDown className="w-3 h-3" />
                              {(feedbackMap[msg.id] ?? msg.feedback) === 'down' && (
                                <span className="text-[9px] font-mono text-rose-300 font-medium">Needs Work</span>
                              )}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div />
                      )}

                      {/* TTS Playback Action */}
                      {isAngel && onPlayTTS && (
                        <button
                          id={`replay-audio-${msg.id}`}
                          onClick={() => onPlayTTS(msg.text)}
                          className="flex items-center gap-1 text-[10px] text-amber-400/80 hover:text-amber-300 transition ml-auto"
                          title="Read this turn aloud"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>Replay Audio</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Live Streaming User Speech Indicator */}
            {liveUserTranscript && (
              <div className="flex gap-3 text-sm items-start flex-row-reverse animate-pulse">
                <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 border border-teal-500/40 bg-teal-900/40 text-teal-300">
                  <User className="w-3.5 h-3.5" />
                </div>
                <div className="max-w-[82%] rounded-2xl px-4 py-2.5 bg-teal-950/40 border border-teal-500/30 text-teal-200 space-y-1">
                  <div className="text-[10px] font-mono text-teal-400">Transcribing Speech...</div>
                  <div className="text-xs leading-relaxed italic">{liveUserTranscript}</div>
                </div>
              </div>
            )}

            {/* Live Streaming Angel Speech Indicator */}
            {liveAngelTranscript && (
              <div className="flex gap-3 text-sm items-start animate-pulse">
                <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 border border-amber-500/40 bg-gradient-to-tr from-amber-600 to-yellow-400 text-stone-950 font-serif font-bold text-xs shadow-md">
                  A
                </div>
                <div className="max-w-[82%] rounded-2xl px-4 py-2.5 bg-amber-950/40 border border-amber-500/30 text-amber-200 space-y-1">
                  <div className="text-[10px] font-mono text-amber-400">Angel Responding...</div>
                  <div className="text-xs leading-relaxed italic">{liveAngelTranscript}</div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
