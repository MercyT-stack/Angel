import React, { useState, useRef } from 'react';
import { AngelOrbVisualizer } from './AngelOrbVisualizer';
import { AngelHexLogo } from './AngelHexLogo';
import { LiveConnectionState, AngelState } from '../types';
import {
  Paperclip,
  Mic,
  MicOff,
  ArrowUp,
  Settings,
  Sparkles,
  Radio,
  Volume2,
  Image as ImageIcon,
  X
} from 'lucide-react';

interface LiveVoiceViewProps {
  connectionState: LiveConnectionState;
  angelState: AngelState;
  audioLevels: number[];
  inputTranscription: string;
  outputTranscription: string;
  isMicMuted: boolean;
  isVideoActive: boolean;
  wakeWordDetected: boolean;
  onToggleConnection: () => void;
  onToggleMic: () => void;
  onToggleVideo: () => void;
  onSwitchToChat: () => void;
  onSendMessage: (text: string, contextImage?: string, attachments?: any[]) => void;
  onOpenSettings?: () => void;
}

export const LiveVoiceView: React.FC<LiveVoiceViewProps> = ({
  connectionState,
  angelState,
  audioLevels,
  inputTranscription,
  outputTranscription,
  isMicMuted,
  isVideoActive,
  wakeWordDetected,
  onToggleConnection,
  onToggleMic,
  onToggleVideo,
  onSwitchToChat,
  onSendMessage,
  onOpenSettings,
}) => {
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState<{ name: string; dataUrl: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isConnected = connectionState === 'connected';
  const averageInput = audioLevels.length > 0 ? audioLevels[0] : 0;
  const averageOutput = audioLevels.length > 1 ? audioLevels[1] : 0;

  const quickPrompts = [
    'Analyze market data',
    'Draft a technical brief',
    'Review code logic',
  ];

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && !selectedFile) return;

    onSendMessage(inputText.trim(), selectedFile?.dataUrl, selectedFile ? [{ name: selectedFile.name, type: 'file' }] : undefined);
    setInputText('');
    setSelectedFile(null);
    onSwitchToChat();
  };

  const handlePromptClick = (prompt: string) => {
    onSendMessage(prompt);
    onSwitchToChat();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedFile({
        name: file.name,
        dataUrl: reader.result as string,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div id="angel-live-companion-screen" className="flex-1 flex flex-col h-full bg-[#0a0a0b] text-[#e5e2e3] relative overflow-hidden select-none">
      {/* Background Ambient Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] bg-gradient-to-b from-[#00f0ff]/10 via-[#7701d0]/15 to-transparent rounded-full blur-[100px] pointer-events-none" />

      {/* Top Bar Header */}
      <header className="w-full px-6 py-5 flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <AngelHexLogo size={26} />
          <span className="font-display text-xl font-bold tracking-tight text-[#00f0ff]">
            Angel
          </span>
          <span className="label-caps px-2.5 py-0.5 rounded-full border border-white/10 bg-white/[0.03] text-[10px] text-[#b9cacb] tracking-wider uppercase">
            LIVE COMPANION
          </span>
        </div>

        <div className="flex items-center gap-2">
          {wakeWordDetected && (
            <span className="label-caps px-2 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-400/40 text-[10px] text-cyan-300 animate-pulse">
              Wake Word Active
            </span>
          )}
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl text-[#b9cacb] hover:text-white hover:bg-white/[0.06] transition-colors"
            title="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24 z-10 max-w-lg mx-auto w-full text-center">
        {/* Luminous Angel Orb */}
        <div 
          onClick={onToggleConnection}
          className="cursor-pointer group relative my-2 flex items-center justify-center transition-transform hover:scale-[1.02] active:scale-[0.98]"
          title={isConnected ? "Live stream active - click to pause" : "Click to initialize live voice connection"}
        >
          <AngelOrbVisualizer
            state={isConnected ? angelState : 'idle'}
            inputLevel={averageInput}
            outputLevel={averageOutput}
            isConnected={isConnected}
            size={260}
          />
          {!isConnected && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="px-3 py-1 rounded-full bg-[#161618]/90 border border-white/10 text-xs font-mono text-cyan-300 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity">
                Connect Live Voice
              </span>
            </div>
          )}
        </div>

        {/* Dynamic Headings */}
        <div className="mt-4 mb-8 space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#00f0ff]">
            {isConnected
              ? angelState === 'speaking'
                ? "I'm speaking."
                : angelState === 'thinking'
                ? "I'm processing."
                : "I'm listening."
              : "I'm listening."}
          </h1>
          <p className="text-sm sm:text-base text-[#b9cacb] font-normal max-w-sm mx-auto leading-relaxed">
            {outputTranscription
              ? outputTranscription
              : "How can I assist you with your projects today?"}
          </p>
        </div>

        {/* Live Audio Transcription Capsule (when active) */}
        {inputTranscription && (
          <div className="mb-4 px-4 py-2 rounded-xl bg-cyan-950/30 border border-cyan-500/20 text-xs text-cyan-200 font-mono animate-fade-in max-w-md">
            <span className="opacity-60 mr-2">You:</span>
            {inputTranscription}
          </div>
        )}

        {/* Attachment preview if selected */}
        {selectedFile && (
          <div className="mb-3 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#201f20] border border-white/10 text-xs text-zinc-300">
            <Paperclip className="w-3.5 h-3.5 text-cyan-400" />
            <span className="truncate max-w-[200px]">{selectedFile.name}</span>
            <button
              onClick={() => setSelectedFile(null)}
              className="text-zinc-500 hover:text-white ml-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Glassmorphic Input Capsule Bar */}
        <form
          onSubmit={handleSend}
          className="w-full relative flex items-center rounded-2xl bg-[#161618]/90 border border-white/[0.08] backdrop-blur-xl px-3 py-2 shadow-2xl focus-within:border-cyan-400/40 focus-within:shadow-[0_0_25px_rgba(0,240,255,0.15)] transition-all"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-[#b9cacb] hover:text-white transition-colors"
            title="Attach file or context"
          >
            <Paperclip className="w-5 h-5" />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Message Angel..."
            className="flex-1 bg-transparent border-none text-[#e5e2e3] placeholder-[#849495] text-sm px-3 py-1.5 focus:outline-none"
          />

          <button
            type="button"
            onClick={onToggleConnection}
            className={`p-2 transition-colors ${
              isConnected
                ? isMicMuted
                  ? 'text-rose-400'
                  : 'text-cyan-400 animate-pulse'
                : 'text-[#849495] hover:text-white'
            }`}
            title={isConnected ? 'Mic is live' : 'Toggle Live Audio'}
          >
            {isMicMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            type="submit"
            disabled={!inputText.trim() && !selectedFile}
            className="ml-1.5 w-10 h-10 rounded-xl btn-primary-gradient flex items-center justify-center text-white disabled:opacity-40 disabled:hover:transform-none disabled:hover:shadow-none transition-all"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
        </form>

        {/* Quick Suggestion Chips */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handlePromptClick(prompt)}
              className="label-caps px-4 py-2 rounded-xl bg-[#201f20]/90 border border-white/[0.08] hover:border-cyan-400/40 text-xs text-[#e5e2e3] hover:text-white transition-all hover:bg-[#2a2a2b] shadow-sm active:scale-95"
            >
              {prompt}
            </button>
          ))}
        </div>
      </main>
    </div>
  );
};
