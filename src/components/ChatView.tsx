import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage, StoredConversation, Project } from '../types';
import { AngelHexLogo } from './AngelHexLogo';
import {
  Plus, Mic, Radio, Camera, ArrowUp, RotateCcw, Edit3, Copy, Check,
  Info, Volume2, User, Sparkles,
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

type IntelligenceLevel = 'Quick' | 'Standard' | 'Detailed' | 'Deep' | 'Pro' | 'Auto';

export const ChatView: React.FC<ChatViewProps> = ({
  conversation, messages, onSendMessage, onEditMessage, onRegenerateResponse,
  onRateMessage, onPlayTTS, onApproveAction, onExecuteCodeSandbox, isLoading,
  activeProject, onToggleLiveVoice, isLiveVoiceActive,
}) => {
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [attachedFiles, setAttachedFiles] = useState<{ id: string; name: string; type: string; size: number; content?: string }[]>([]);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [intelligence, setIntelligence] = useState<IntelligenceLevel>('Standard');
  const [showIntelligence, setShowIntelligence] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const [dictationSupported, setDictationSupported] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const visionInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    setDictationSupported(!!Recognition);
    if (!Recognition) return;
    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = navigator.language || 'en-US';
    recognition.onresult = (event: any) => {
      let finalText = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) finalText += transcript;
      }
      if (finalText) setInputText((prev) => `${prev}${prev && !prev.endsWith(' ') ? ' ' : ''}${finalText}`);
    };
    recognition.onend = () => setIsDictating(false);
    recognition.onerror = () => setIsDictating(false);
    recognitionRef.current = recognition;
    return () => { try { recognition.stop(); } catch {} recognitionRef.current = null; };
  }, []);

  const toggleDictation = () => {
    if (!dictationSupported || !recognitionRef.current) return;
    if (isDictating) {
      recognitionRef.current.stop();
      setIsDictating(false);
    } else {
      try { recognitionRef.current.start(); setIsDictating(true); } catch {}
    }
  };

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => { scrollToBottom(); }, [messages, isLoading]);

  const handleFormSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() && attachedFiles.length === 0 && !selectedImage) return;
    onSendMessage(inputText.trim(), selectedImage || undefined, attachedFiles);
    setInputText(''); setSelectedImage(null); setAttachedFiles([]);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleFormSubmit(); }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      if (file.type.startsWith('image/')) {
        reader.onload = () => setSelectedImage(reader.result as string);
        reader.readAsDataURL(file);
      } else {
        reader.onload = () => setAttachedFiles((prev) => [...prev, {
          id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name, type: file.type || 'text/plain', size: file.size, content: reader.result as string,
        }]);
        reader.readAsText(file);
      }
    });
    e.target.value = '';
  };

  const handleVisionCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setSelectedImage(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text); setCopiedCodeId(id); setTimeout(() => setCopiedCodeId(null), 2000);
  };

  return (
    <div id="angel-chat-workspace-screen" className="flex-1 flex flex-col h-full bg-[#070A0F] text-[#EDF9FC] relative overflow-hidden">
      <header className="px-6 py-4 border-b border-white/[0.06] bg-[#0B1118]/90 backdrop-blur-xl flex items-center justify-between z-20 sticky top-0">
        <div className="flex items-center gap-3">
          <AngelHexLogo size={30} />
          <div><h1 className="font-display text-sm font-semibold text-white tracking-tight">{conversation?.title || activeProject?.name || 'New conversation'}</h1><p className="text-[10px] text-zinc-500">{isLiveVoiceActive ? 'Angel Live • conversation transcript active' : 'Angel is ready'}</p></div>
        </div>
        <div className="flex items-center gap-2"><span className={`w-2 h-2 rounded-full ${isLiveVoiceActive ? 'bg-cyan-300 animate-pulse' : 'bg-cyan-400/70'}`} /><span className="text-xs text-zinc-400">{isLiveVoiceActive ? 'LIVE' : 'READY'}</span></div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 max-w-3xl mx-auto w-full pb-36">
        {messages.length === 0 ? (
          <div className="space-y-6 pt-8">
            <div className="text-center space-y-3"><AngelHexLogo size={54} glow /><h2 className="font-display text-2xl font-semibold">What’s up? Got something interesting for me?</h2><p className="text-sm text-zinc-500">Brilliant, loyal, and ready whenever you are.</p></div>
            <div className="flex items-center justify-center gap-2 flex-wrap text-xs text-zinc-500"><span className="px-3 py-1.5 rounded-full border border-white/[0.07] bg-white/[0.025]">Try an idea</span><span className="px-3 py-1.5 rounded-full border border-white/[0.07] bg-white/[0.025]">Plan something</span><span className="px-3 py-1.5 rounded-full border border-white/[0.07] bg-white/[0.025]">Create</span></div>
          </div>
        ) : messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return <div key={msg.id} className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
            {!isUser && <div className="mt-1 flex-shrink-0"><AngelHexLogo size={24} /></div>}
            <div className={`max-w-xl rounded-2xl p-4 sm:p-5 text-sm leading-relaxed ${isUser ? 'bg-[#162330] border border-white/[0.06] text-[#EDF9FC]' : 'bg-[#101923] border border-cyan-300/15 text-[#EDF9FC] shadow-xl'}`}>
              <div className="prose prose-invert max-w-none text-sm leading-relaxed"><ReactMarkdown>{msg.text}</ReactMarkdown></div>
              {!isUser && <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-600"><span>Angel</span><div className="flex items-center gap-2"><button onClick={() => handleCopy(msg.text, msg.id)} title="Copy">{copiedCodeId === msg.id ? <Check className="w-3.5 h-3.5 text-cyan-300" /> : <Copy className="w-3.5 h-3.5" />}</button><button onClick={() => onPlayTTS(msg.text)} title="Speak"><Volume2 className="w-3.5 h-3.5" /></button><button onClick={onRegenerateResponse} title="Regenerate"><RotateCcw className="w-3.5 h-3.5" /></button></div></div>}
            </div>
            {isUser && <div className="w-8 h-8 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-zinc-300 flex-shrink-0 mt-1"><User className="w-4 h-4" /></div>}
          </div>;
        })}
        {isLoading && <div className="flex items-start gap-3"><AngelHexLogo size={24} /><div className="rounded-2xl bg-[#101923] border border-cyan-300/15 px-4 py-3 text-xs text-cyan-200 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-cyan-300 animate-ping" /><span>Angel is thinking in {intelligence.toLowerCase()} mode…</span></div></div>}
        <div ref={messagesEndRef} />
      </main>

      <footer className="fixed bottom-16 sm:bottom-20 left-0 right-0 p-4 max-w-3xl mx-auto z-30 pointer-events-auto">
        {showIntelligence && <div className="mb-2 ml-auto w-fit rounded-xl border border-white/[0.08] bg-[#0B1118]/95 backdrop-blur-xl p-2 shadow-2xl grid grid-cols-3 gap-1">{(['Quick','Standard','Detailed','Deep','Pro','Auto'] as IntelligenceLevel[]).map((level) => <button key={level} onClick={() => { setIntelligence(level); setShowIntelligence(false); }} className={`px-3 py-2 rounded-lg text-xs ${intelligence === level ? 'bg-cyan-300/15 text-cyan-100 border border-cyan-300/20' : 'text-zinc-400 hover:bg-white/[0.04]'}`}>{level}</button>)}</div>}
        <form onSubmit={handleFormSubmit} className="relative flex items-end rounded-2xl bg-[#101923]/95 border border-white/[0.08] backdrop-blur-xl px-3 py-2 shadow-2xl focus-within:border-cyan-300/35 transition-all">
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} multiple className="hidden" />
          <input type="file" ref={visionInputRef} onChange={handleVisionCapture} accept="image/*" capture="environment" className="hidden" />
          <button type="button" onClick={() => fileInputRef.current?.click()} className="p-2 text-zinc-400 hover:text-cyan-100" title="Files & attachments"><Plus className="w-5 h-5" /></button>
          <textarea ref={textareaRef} value={inputText} onChange={(e) => setInputText(e.target.value)} onKeyDown={handleKeyDown} placeholder="Message Angel..." rows={1} className="flex-1 bg-transparent border-none text-[#EDF9FC] placeholder-zinc-600 text-sm px-3 py-1.5 focus:outline-none resize-none max-h-32" />
          <button type="button" onClick={() => visionInputRef.current?.click()} className="p-2 text-zinc-400 hover:text-cyan-100" title="Vision / camera"><Camera className="w-5 h-5" /></button>
          <button type="button" onClick={toggleDictation} disabled={!dictationSupported} className={`p-2 ${isDictating ? 'text-cyan-200 animate-pulse' : 'text-zinc-400 hover:text-cyan-100'} disabled:opacity-30`} title="Speech to text"><Mic className="w-5 h-5" /></button>
          <button type="button" onClick={onToggleLiveVoice} className={`p-2 ${isLiveVoiceActive ? 'text-cyan-200 animate-pulse' : 'text-zinc-400 hover:text-cyan-100'}`} title={isLiveVoiceActive ? 'End Angel Live' : 'Start Angel Live'}><Radio className="w-5 h-5" /></button>
          <button type="button" onClick={() => setShowIntelligence((v) => !v)} className="p-2 text-zinc-400 hover:text-cyan-100" title="Get a smarter answer"><Sparkles className="w-5 h-5" /></button>
          <button type="submit" disabled={!inputText.trim() && attachedFiles.length === 0 && !selectedImage} className="ml-1.5 w-10 h-10 rounded-xl btn-primary-gradient flex items-center justify-center text-white disabled:opacity-40 transition-all" title="Send"><ArrowUp className="w-5 h-5" /></button>
        </form>
      </footer>
    </div>
  );
};
