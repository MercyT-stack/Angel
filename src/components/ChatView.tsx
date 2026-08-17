import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  ChatMessage,
  StoredConversation,
  Project,
  ApprovalRequest,
  GeneratedAsset,
  ToolCallData,
} from '../types';
import { AngelHexLogo } from './AngelHexLogo';
import {
  Paperclip,
  Mic,
  ArrowUp,
  RotateCcw,
  Edit3,
  Copy,
  Check,
  Search,
  ExternalLink,
  Code2,
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock,
  Shield,
  X,
  Volume2,
  User,
  Info,
  Sparkles,
  Sliders
} from 'lucide-react';

interface ChatViewProps {
  conversation: StoredConversation | null;
  messages: ChatMessage[];
  onSendMessage: (text: string, contextImage?: string, attachments?: any[]) => void;
  onEditMessage: (messageId: string, newText: string) => void;
  onRegenerateResponse: () => void;
  onRateMessage: (messageId: string, rating: 'up' | 'down' | null) => void;
  onPlayTTS: (text: string) => void;
  onApproveAction: (approvalId: string, approved: boolean) => void;
  onExecuteCodeSandbox: (code: string) => void;
  isLoading: boolean;
  activeProject?: Project;
  onToggleLiveVoice: () => void;
  isLiveVoiceActive: boolean;
}

export const ChatView: React.FC<ChatViewProps> = ({
  conversation,
  messages,
  onSendMessage,
  onEditMessage,
  onRegenerateResponse,
  onRateMessage,
  onPlayTTS,
  onApproveAction,
  onExecuteCodeSandbox,
  isLoading,
  activeProject,
  onToggleLiveVoice,
  isLiveVoiceActive,
}) => {
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [attachedFiles, setAttachedFiles] = useState<{ id: string; name: string; type: string; size: number; content?: string }[]>([]);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [modelMode, setModelMode] = useState<'Creative' | 'Analytical' | 'Strategic' | 'Executive'>('Creative');

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleFormSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && attachedFiles.length === 0 && !selectedImage) return;

    onSendMessage(inputText.trim(), selectedImage || undefined, attachedFiles);
    setInputText('');
    setSelectedImage(null);
    setAttachedFiles([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleFormSubmit();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      if (file.type.startsWith('image/')) {
        reader.onload = () => {
          setSelectedImage(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        reader.onload = () => {
          setAttachedFiles((prev) => [
            ...prev,
            {
              id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
              name: file.name,
              type: file.type || 'text/plain',
              size: file.size,
              content: reader.result as string,
            },
          ]);
        };
        reader.readAsText(file);
      }
    });
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  return (
    <div id="angel-chat-workspace-screen" className="flex-1 flex flex-col h-full bg-[#0a0a0b] text-[#e5e2e3] relative overflow-hidden">
      {/* Top Bar Header */}
      <header className="px-6 py-4 border-b border-white/[0.06] bg-[#131314]/90 backdrop-blur-xl flex items-center justify-between z-20 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-purple-950/40 border border-purple-500/30 flex items-center justify-center text-purple-300">
            <Edit3 className="w-4 h-4" />
          </div>
          <div>
            <h1 className="font-display text-sm font-semibold text-white tracking-tight">
              {conversation?.title || activeProject?.name || 'Creative Writing Collaboration'}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/40 border border-cyan-500/30 text-cyan-300 font-mono text-xs">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>Angel Active</span>
          </div>
        </div>
      </header>

      {/* Message Stream */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 max-w-3xl mx-auto w-full pb-36">
        {/* Workspace Initialization Banner */}
        <div className="flex items-center justify-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#161618] border border-white/[0.08] text-xs font-mono text-[#b9cacb] shadow-md">
            <Info className="w-3.5 h-3.5 text-cyan-400" />
            <span>Workspace initialized. Model set to {modelMode}.</span>
          </div>
        </div>

        {/* Render Messages */}
        {messages.length === 0 ? (
          <div className="space-y-6">
            {/* Default Example User Message */}
            <div className="flex items-start justify-end gap-3">
              <div className="max-w-lg rounded-2xl bg-[#201f20] border border-white/[0.06] p-4 text-sm text-[#e5e2e3] shadow-lg leading-relaxed">
                Let's refine the opening paragraph of the sci-fi story. I want it to feel more atmospheric, focusing on the sensory details of the neon-lit cyberpunk city just before it starts raining.
              </div>
              <div className="w-8 h-8 rounded-full bg-[#2a2a2b] border border-white/10 flex items-center justify-center text-zinc-300 flex-shrink-0 mt-1">
                <User className="w-4 h-4" />
              </div>
            </div>

            {/* Default Example Assistant Message */}
            <div className="flex items-start gap-3">
              <div className="mt-1 flex-shrink-0">
                <AngelHexLogo size={24} />
              </div>
              <div className="flex-1 max-w-xl rounded-2xl bg-[#161618] border border-cyan-400/30 p-5 text-sm text-[#e5e2e3] shadow-xl relative overflow-hidden"
                style={{
                  boxShadow: '0 0 20px rgba(0, 240, 255, 0.08), inset 0 1px 0 rgba(0, 240, 255, 0.2)'
                }}
              >
                <p className="leading-relaxed mb-4">
                  Excellent direction. Setting the mood through sensory details will ground the reader immediately. Here is a revised draft focusing on atmosphere:
                </p>

                <div className="rounded-xl bg-[#0e0e0f] border border-white/[0.06] p-4 text-sm text-[#dbfcff] font-serif italic leading-relaxed shadow-inner">
                  "The air tasted of ozone and oxidized copper, heavy with the promise of a storm that the city's atmospheric filters could never truly wash away. Neon glyphs reflected off wet asphalt like bleeding watercolors, vibrating under the subsonic hum of the sky-rail..."
                </div>
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="mt-1 flex-shrink-0">
                    <AngelHexLogo size={24} />
                  </div>
                )}

                <div
                  className={`max-w-xl rounded-2xl p-4 sm:p-5 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-[#201f20] border border-white/[0.06] text-[#e5e2e3] shadow-md'
                      : 'bg-[#161618] border border-cyan-400/25 text-[#e5e2e3] shadow-xl'
                  }`}
                  style={
                    !isUser
                      ? {
                          boxShadow: '0 0 20px rgba(0, 240, 255, 0.06), inset 0 1px 0 rgba(0, 240, 255, 0.15)',
                        }
                      : {}
                  }
                >
                  <div className="prose prose-invert max-w-none text-sm leading-relaxed">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>

                  {!isUser && (
                    <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono text-[#849495]">
                      <span className="text-[10px]">Angel • Kore</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleCopy(msg.text, msg.id)}
                          className="hover:text-white transition-colors"
                          title="Copy message"
                        >
                          {copiedCodeId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-cyan-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() => onPlayTTS(msg.text)}
                          className="hover:text-white transition-colors"
                          title="Play Voice"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-full bg-[#2a2a2b] border border-white/10 flex items-center justify-center text-zinc-300 flex-shrink-0 mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })
        )}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="mt-1 flex-shrink-0">
              <AngelHexLogo size={24} />
            </div>
            <div className="rounded-2xl bg-[#161618] border border-cyan-400/20 px-4 py-3 text-xs font-mono text-cyan-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span>Angel is synthesizing response...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* Floating Bottom Composer Bar */}
      <footer className="fixed bottom-16 sm:bottom-20 left-0 right-0 p-4 max-w-3xl mx-auto z-30 pointer-events-auto">
        <form
          onSubmit={handleFormSubmit}
          className="relative flex items-center rounded-2xl bg-[#161618]/95 border border-white/[0.08] backdrop-blur-xl px-3 py-2 shadow-2xl focus-within:border-cyan-400/40 focus-within:shadow-[0_0_25px_rgba(0,240,255,0.15)] transition-all"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            multiple
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-[#b9cacb] hover:text-white transition-colors"
            title="Attach file or screenshot"
          >
            <Paperclip className="w-5 h-5" />
          </button>

          <textarea
            ref={textareaRef}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message Angel..."
            rows={1}
            className="flex-1 bg-transparent border-none text-[#e5e2e3] placeholder-[#849495] text-sm px-3 py-1.5 focus:outline-none resize-none max-h-32"
          />

          <button
            type="button"
            onClick={onToggleLiveVoice}
            className={`p-2 transition-colors ${
              isLiveVoiceActive ? 'text-cyan-400 animate-pulse' : 'text-[#849495] hover:text-white'
            }`}
            title="Toggle Live Audio"
          >
            <Mic className="w-5 h-5" />
          </button>

          <button
            type="submit"
            disabled={!inputText.trim() && attachedFiles.length === 0 && !selectedImage}
            className="ml-1.5 w-10 h-10 rounded-xl btn-primary-gradient flex items-center justify-center text-white disabled:opacity-40 disabled:hover:transform-none disabled:hover:shadow-none transition-all"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
        </form>
      </footer>
    </div>
  );
};
