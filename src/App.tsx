import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  LiveConnectionState,
  AngelState,
  ChatMessage,
  MemoryItem,
  StoredConversation,
  AudioSettings,
  Project,
  LibraryAsset,
  AgentTask,
  AuditLogEntry,
  ConnectedAccount,
} from './types';
import { LiveAudioClient } from './services/liveAudioClient';
import { WakeWordDetector } from './services/wakeWordDetector';
import { LiveVoiceControls } from './components/LiveVoiceControls';
import { TranscriptView } from './components/TranscriptView';
import { AngelVault } from './components/AngelVault';
import { WorldPulse } from './components/WorldPulse';
import { BrainstormStudio } from './components/BrainstormStudio';
import { VoiceAndWakeSettings } from './components/VoiceAndWakeSettings';
import { AngelOperationalStructure } from './components/AngelOperationalStructure';
import { ConversationStatsDashboard } from './components/ConversationStatsDashboard';
import { ChatView } from './components/ChatView';
import { ProjectsView } from './components/ProjectsView';
import { LibraryView } from './components/LibraryView';
import { TaskManagerView } from './components/TaskManagerView';
import { IntegrationsView } from './components/IntegrationsView';
import { AuditLogView } from './components/AuditLogView';
import { BottomNavDeck } from './components/BottomNavDeck';
import { QuickToolsModal } from './components/QuickToolsModal';
import {
  Globe2,
  Lightbulb,
  BookOpen,
  Sliders,
  BarChart3,
  Zap,
} from 'lucide-react';

export default function App() {
  // Chat is Angel's primary workspace. Live is a state of this workspace,
  // never a separate page or top-level navigation destination.
  const [activeTab, setActiveTab] = useState<
    | 'chat'
    | 'tasks'
    | 'projects'
    | 'library'
    | 'vault'
    | 'integrations'
    | 'audit'
    | 'pulse'
    | 'brainstorm'
    | 'structure'
    | 'stats'
    | 'settings'
  >('chat');

  // Connection & Live Audio State
  const [connectionState, setConnectionState] = useState<LiveConnectionState>('disconnected');
  const [angelState, setAngelState] = useState<AngelState>('idle');
  const [inputLevel, setInputLevel] = useState<number>(0);
  const [outputLevel, setOutputLevel] = useState<number>(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isPushToTalk, setIsPushToTalk] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Wake Word Detection State
  const [wakeWordFlashMessage, setWakeWordFlashMessage] = useState<string | null>(null);
  const wakeWordDetectorRef = useRef<WakeWordDetector | null>(null);

  // Transcripts & Messages
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [liveUserTranscript, setLiveUserTranscript] = useState<string>('');
  const [liveAngelTranscript, setLiveAngelTranscript] = useState<string>('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  // High-Level Data Store Entities
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [conversations, setConversations] = useState<StoredConversation[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [libraryAssets, setLibraryAssets] = useState<LibraryAsset[]>([]);
  const [tasks, setTasks] = useState<AgentTask[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | undefined>(undefined);
  const [isPlanningTask, setIsPlanningTask] = useState(false);
  const [isQuickMenuOpen, setIsQuickMenuOpen] = useState(false);

  // Audio & Wake Word Settings
  const [audioSettings, setAudioSettings] = useState<AudioSettings>({
    voice: 'Kore',
    micGain: 1.0,
    outputVolume: 1.0,
    playbackSpeed: 1.0,
    pushToTalk: false,
    noiseSuppression: true,
    echoCancellation: true,
    wakeWord: {
      enabled: true,
      selectedPreset: 'hey_angel',
      customKeyword: '',
      sensitivity: 'medium',
      autoRespond: true,
      wakeGreetingPrompt: "I'm right here. What are we strategizing today?",
      soundFeedback: true,
    },
  });

  const liveClientRef = useRef<LiveAudioClient | null>(null);

  const fetchAllData = useCallback(async () => {
    try {
      const [memRes, convRes, projRes, libRes, taskRes, logRes, accRes] = await Promise.all([
        fetch('/api/memories').then((r) => r.json()),
        fetch('/api/conversations').then((r) => r.json()),
        fetch('/api/projects').then((r) => r.json()),
        fetch('/api/library').then((r) => r.json()),
        fetch('/api/tasks').then((r) => r.json()),
        fetch('/api/audit-logs').then((r) => r.json()),
        fetch('/api/integrations/accounts').then((r) => r.json()),
      ]);

      if (memRes.memories) setMemories(memRes.memories);
      if (convRes.conversations) setConversations(convRes.conversations);
      if (projRes.projects) setProjects(projRes.projects);
      if (libRes.assets) setLibraryAssets(libRes.assets);
      if (taskRes.tasks) setTasks(taskRes.tasks);
      if (logRes.logs) setAuditLogs(logRes.logs);
      if (accRes.accounts) setConnectedAccounts(accRes.accounts);
    } catch (e) {
      console.warn('Initial data hydration warning:', e);
    }
  }, []);

  useEffect(() => { fetchAllData(); }, [fetchAllData]);

  // Automatic conversation sync. Backend decides whether the current session
  // is authenticated; signed-out chats remain local/temporary.
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (messages.length < 2) return;
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);

    autoSaveTimerRef.current = setTimeout(async () => {
      try {
        const firstUserMsg = messages.find((m) => m.sender === 'user')?.text;
        const title = firstUserMsg
          ? firstUserMsg.slice(0, 45) + (firstUserMsg.length > 45 ? '...' : '')
          : `Conversation • ${new Date().toLocaleDateString()}`;
        const res = await fetch('/api/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, messages, summary: `Conversation with Angel (${messages.length} messages).`, projectId: activeProjectId }),
        });
        const data = await res.json();
        if (data.conversation) {
          setConversations((prev) => {
            const filtered = prev.filter((c) => c.title !== title);
            return [data.conversation, ...filtered];
          });
        }
      } catch (e) {
        console.warn('Auto-save error:', e);
      }
    }, 2000);

    return () => { if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current); };
  }, [messages, activeProjectId]);

  // Wake-word engine remains available without exposing a separate Live page.
  useEffect(() => {
    const isLiveActive = connectionState === 'connected';
    const isWwEnabled = audioSettings.wakeWord?.enabled !== false;
    if (!isWwEnabled || isLiveActive) {
      if (wakeWordDetectorRef.current) {
        wakeWordDetectorRef.current.stop();
        wakeWordDetectorRef.current = null;
      }
      return;
    }

    const detector = new WakeWordDetector(audioSettings.wakeWord);
    detector.setCallbacks({
      onWake: (res) => {
        setWakeWordFlashMessage(`Keyword "${res.matchedPhrase}" detected! Waking Angel...`);
        setTimeout(() => setWakeWordFlashMessage(null), 3000);
        if (wakeWordDetectorRef.current) {
          wakeWordDetectorRef.current.stop();
          wakeWordDetectorRef.current = null;
        }
        handleConnectLive();
        if (res.remainingPrompt?.trim()) {
          setTimeout(() => handleSendMessage(res.remainingPrompt), 800);
        }
      },
      onStatus: (_listening, err) => { if (err) console.debug('Wake word status notice:', err); },
    });
    detector.start();
    wakeWordDetectorRef.current = detector;
    return () => {
      if (wakeWordDetectorRef.current) {
        wakeWordDetectorRef.current.stop();
        wakeWordDetectorRef.current = null;
      }
    };
  }, [audioSettings.wakeWord, connectionState]);

  const isConnectingRef = useRef(false);

  const handleConnectLive = async () => {
    if (isConnectingRef.current || connectionState === 'connected') return;
    isConnectingRef.current = true;
    setErrorMessage(null);
    if (liveClientRef.current) {
      liveClientRef.current.disconnect();
      liveClientRef.current = null;
    }

    const client = new LiveAudioClient({
      onStatusChange: (status) => {
        setConnectionState(status);
        if (status === 'connected' || status === 'error' || status === 'disconnected') isConnectingRef.current = false;
      },
      onAngelStateChange: (state) => setAngelState(state),
      onUserTranscript: (text) => setLiveUserTranscript((prev) => (prev ? `${prev} ${text}` : text)),
      onAngelTranscript: (text) => setLiveAngelTranscript((prev) => (prev ? `${prev} ${text}` : text)),
      onTurnComplete: () => {
        setLiveUserTranscript((u) => {
          if (u.trim()) setMessages((prev) => [...prev, { id: `msg-${Date.now()}-u`, sender: 'user', text: u.trim(), timestamp: new Date().toISOString() }]);
          return '';
        });
        setLiveAngelTranscript((a) => {
          if (a.trim()) setMessages((prev) => [...prev, { id: `msg-${Date.now()}-a`, sender: 'angel', text: a.trim(), timestamp: new Date().toISOString() }]);
          return '';
        });
      },
      onError: (err) => { isConnectingRef.current = false; setErrorMessage(err); },
      onAudioLevel: (inLvl, outLvl) => { setInputLevel(inLvl); setOutputLevel(outLvl); },
    });

    liveClientRef.current = client;
    if (audioSettings.micGain) client.setMicGain(audioSettings.micGain);
    if (audioSettings.outputVolume) client.setOutputVolume(audioSettings.outputVolume);
    if (audioSettings.playbackSpeed) client.setPlaybackSpeed(audioSettings.playbackSpeed);
    try { await client.connect(); }
    catch (e: any) { isConnectingRef.current = false; setErrorMessage(e.message || 'Connection failed'); }
  };

  const handleDisconnectLive = () => {
    isConnectingRef.current = false;
    if (liveClientRef.current) {
      liveClientRef.current.disconnect();
      liveClientRef.current = null;
    }
    setConnectionState('disconnected');
    setAngelState('idle');
    setInputLevel(0);
    setOutputLevel(0);
    setIsCameraActive(false);
    setLiveUserTranscript('');
    setLiveAngelTranscript('');
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (liveClientRef.current) liveClientRef.current.setMuted(nextMuted);
  };

  const handleTogglePushToTalk = (enabled: boolean) => {
    setIsPushToTalk(enabled);
    setAudioSettings((prev) => ({ ...prev, pushToTalk: enabled }));
    if (liveClientRef.current) liveClientRef.current.setPushToTalk(enabled);
  };

  const handlePushToTalkActive = (active: boolean) => {
    if (liveClientRef.current) liveClientRef.current.setPushToTalkActive(active);
  };

  const handleToggleCamera = useCallback(() => setIsCameraActive((prev) => !prev), []);
  const handleSendImageFrame = useCallback((base64Jpeg: string) => {
    if (liveClientRef.current) liveClientRef.current.sendImageFrame(base64Jpeg);
  }, []);

  const handleUpdateAudioSettings = useCallback((newSettings: Partial<AudioSettings>) => {
    setAudioSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      if (liveClientRef.current) {
        if (newSettings.micGain !== undefined) liveClientRef.current.setMicGain(newSettings.micGain);
        if (newSettings.outputVolume !== undefined) liveClientRef.current.setOutputVolume(newSettings.outputVolume);
        if (newSettings.playbackSpeed !== undefined) liveClientRef.current.setPlaybackSpeed(newSettings.playbackSpeed);
      }
      return updated;
    });
  }, []);

  const handleSendMessage = async (text: string, imageBase64?: string, attachedFiles?: File[]) => {
    if (!text && !imageBase64 && (!attachedFiles || attachedFiles.length === 0)) return;
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`, sender: 'user', text, imageUrl: imageBase64, timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    if (connectionState === 'connected' && liveClientRef.current) {
      if (imageBase64) liveClientRef.current.sendImageFrame(imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, ''));
      if (text) liveClientRef.current.sendText(text);
      return;
    }

    setIsChatLoading(true);
    setAngelState('thinking');
    try {
      const history = messages.slice(-10).map((m) => ({ role: m.sender === 'user' ? 'user' : 'assistant', text: m.text }));
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, contextImage: imageBase64, projectId: activeProjectId, history }),
      });
      const data = await res.json();
      if (data.text) {
        setMessages((prev) => [...prev, { id: `msg-${Date.now()}-a`, sender: 'angel', text: data.text, timestamp: new Date().toISOString() }]);
      } else if (data.error) {
        setErrorMessage(data.error);
      }
    } catch (e: any) {
      setErrorMessage(e.message || 'Unable to reach Angel.');
    } finally {
      setIsChatLoading(false);
      setAngelState('idle');
    }
  };

  const handlePlayTTS = async (text: string) => {
    try {
      await fetch('/api/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, voice: audioSettings.voice }) });
    } catch (e) { console.warn('TTS error:', e); }
  };

  const handleRateMessage = async (_messageId: string, _rating: 'up' | 'down' | null) => {};
  const handleAddMemory = async (memory: MemoryItem) => { try { const r = await fetch('/api/memories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(memory) }); const d = await r.json(); if (d.memory) setMemories((p) => [d.memory, ...p]); } catch (e) { console.error(e); } };
  const handleDeleteMemory = async (id: string) => { try { await fetch(`/api/memories/${id}`, { method: 'DELETE' }); setMemories((p) => p.filter((m) => m.id !== id)); } catch (e) { console.error(e); } };
  const handleDeleteConversation = async (id: string) => { try { await fetch(`/api/conversations/${id}`, { method: 'DELETE' }); setConversations((p) => p.filter((c) => c.id !== id)); } catch (e) { console.error(e); } };
  const handleRestoreConversation = (conv: StoredConversation) => { setMessages(conv.messages); setActiveProjectId(conv.projectId); setActiveTab('chat'); };
  const handleSaveConversationToVault = async (_convId: string) => {};
  const handleDownloadTranscript = () => {};
  const handleLaunchScenarioPrompt = (prompt: string) => { setMessages((prev) => [...prev, { id: `msg-${Date.now()}-u`, sender: 'user', text: prompt, timestamp: new Date().toISOString() }]); setActiveTab('chat'); };
  const handlePlanNewTask = async (goal: string, projectId?: string) => { setIsPlanningTask(true); try { const r = await fetch('/api/tasks/plan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ goal, projectId }) }); const d = await r.json(); if (d.task) setTasks((p) => [d.task, ...p]); } catch (e) { console.error(e); } finally { setIsPlanningTask(false); } };
  const handleExecuteTaskStep = async (taskId: string, stepIndex: number) => { try { const r = await fetch(`/api/tasks/${taskId}/execute-step`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stepIndex }) }); const d = await r.json(); if (d.task) setTasks((p) => p.map((t) => t.id === taskId ? d.task : t)); const l = await fetch('/api/audit-logs').then((r) => r.json()); if (l.logs) setAuditLogs(l.logs); } catch (e) { console.error(e); } };
  const handleCancelTask = async (taskId: string) => { try { await fetch(`/api/tasks/${taskId}/cancel`, { method: 'POST' }); setTasks((p) => p.map((t) => t.id === taskId ? { ...t, status: 'cancelled' as const } : t)); } catch (e) { console.error(e); } };
  const handleCreateProject = async (name: string, description: string, customInstructions?: string) => { try { const r = await fetch('/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, description, customInstructions }) }); const d = await r.json(); if (d.project) { setProjects((p) => [d.project, ...p]); setActiveProjectId(d.project.id); } } catch (e) { console.error(e); } };
  const handleUpdateProject = async (id: string, updates: Partial<Project>) => { try { const r = await fetch(`/api/projects/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updates) }); const d = await r.json(); if (d.project) setProjects((p) => p.map((x) => x.id === id ? d.project : x)); } catch (e) { console.error(e); } };
  const handleDeleteProject = async (id: string) => { try { await fetch(`/api/projects/${id}`, { method: 'DELETE' }); setProjects((p) => p.filter((x) => x.id !== id)); if (activeProjectId === id) setActiveProjectId(undefined); } catch (e) { console.error(e); } };
  const handleUploadAsset = async (name: string, type: LibraryAsset['type'], content: string) => { try { const r = await fetch('/api/library', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, type, content, projectId: activeProjectId }) }); const d = await r.json(); if (d.asset) setLibraryAssets((p) => [d.asset, ...p]); } catch (e) { console.error(e); } };
  const handleDeleteAsset = async (id: string) => { try { await fetch(`/api/library/${id}`, { method: 'DELETE' }); setLibraryAssets((p) => p.filter((a) => a.id !== id)); } catch (e) { console.error(e); } };
  const handleConnectAccount = async (id: string, email?: string) => { try { const r = await fetch(`/api/integrations/accounts/${id}/connect`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) }); const d = await r.json(); if (d.account) setConnectedAccounts((p) => p.map((a) => a.id === id ? d.account : a)); } catch (e) { console.error(e); } };
  const handleDisconnectAccount = async (id: string) => { try { const r = await fetch(`/api/integrations/accounts/${id}/disconnect`, { method: 'POST' }); const d = await r.json(); if (d.account) setConnectedAccounts((p) => p.map((a) => a.id === id ? d.account : a)); } catch (e) { console.error(e); } };

  return (
    <div className="min-h-screen bg-[#070A0F] text-[#EDF9FC] font-sans selection:bg-cyan-500/30 selection:text-cyan-100 flex flex-col relative overflow-hidden angel-ambient">
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" />

      {wakeWordFlashMessage && (
        <div className="relative z-50 bg-gradient-to-r from-cyan-300 via-cyan-400 to-indigo-500 text-slate-950 px-4 py-2 text-xs font-bold font-mono flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/30 animate-bounce">
          <Zap className="w-4 h-4" />
          <span>{wakeWordFlashMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="relative z-50 bg-rose-950/90 border-b border-rose-800/80 px-4 py-2.5 text-xs text-rose-200 flex items-center justify-between max-w-7xl mx-auto w-full">
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} className="text-rose-400 hover:text-rose-100 ml-4 font-mono underline">Dismiss</button>
        </div>
      )}

      <main className="flex-1 w-full relative z-10 flex flex-col h-screen overflow-hidden">
        {/* Live is intentionally not a route/page. It is rendered by ChatView's live control and shares the same transcript/message history. */}
        {activeTab === 'tasks' && (
          <TaskManagerView tasks={tasks} projects={projects} onPlanNewTask={handlePlanNewTask} onExecuteStep={handleExecuteTaskStep} onCancelTask={handleCancelTask} isPlanningTask={isPlanningTask} />
        )}

        {activeTab === 'chat' && (
          <ChatView
            conversation={conversations.find((c) => c.projectId === activeProjectId) || null}
            messages={messages}
            onSendMessage={handleSendMessage}
            onEditMessage={(msgId, newText) => setMessages((prev) => prev.map((m) => m.id === msgId ? { ...m, text: newText } : m))}
            onRegenerateResponse={() => { const lastUser = [...messages].reverse().find((m) => m.sender === 'user'); if (lastUser) handleSendMessage(lastUser.text); }}
            onRateMessage={handleRateMessage}
            onPlayTTS={handlePlayTTS}
            onApproveAction={async (approvalId, approved) => { try { await fetch(`/api/approval-requests/${approvalId}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ approved }) }); const taskRes = await fetch('/api/tasks').then((r) => r.json()); if (taskRes.tasks) setTasks(taskRes.tasks); } catch (e) { console.error(e); } }}
            onExecuteCodeSandbox={async (code) => { try { await fetch('/api/tools/execute', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ toolName: 'execute_python_sandbox', parameters: { code } }) }); } catch (e) { console.error(e); } }}
            isLoading={isChatLoading}
            activeProject={projects.find((p) => p.id === activeProjectId)}
            onToggleLiveVoice={() => {
              if (connectionState === 'connected') handleDisconnectLive();
              else handleConnectLive();
            }}
            isLiveVoiceActive={connectionState === 'connected'}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectsView
            projects={projects}
            conversations={conversations}
            libraryItems={libraryAssets}
            onCreateProject={async (data) => handleCreateProject(data.name, data.description, data.customInstructions)}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
            onSelectProjectConversation={(convId) => { const conv = conversations.find((c) => c.id === convId); if (conv) { setMessages(conv.messages); setActiveTab('chat'); } }}
            onStartNewProjectChat={(projId) => { setActiveProjectId(projId); setMessages([]); setActiveTab('chat'); }}
          />
        )}

        {activeTab === 'library' && <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto"><LibraryView items={libraryAssets} projects={projects} onUploadItem={async (item) => handleUploadAsset(item.name, item.type as any, item.content)} onDeleteItem={handleDeleteAsset} onSendFileToChat={(item) => { setActiveTab('chat'); handleSendMessage(`[Referencing Document: "${item.name}"]\n${item.summary || item.content?.slice(0, 500) || ''}`); }} /></div>}
        {activeTab === 'integrations' && <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto"><IntegrationsView accounts={connectedAccounts} onConnectAccount={handleConnectAccount} onDisconnectAccount={handleDisconnectAccount} /></div>}
        {activeTab === 'audit' && <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto"><AuditLogView logs={auditLogs} onRefreshLogs={async () => { const res = await fetch('/api/audit-logs').then((r) => r.json()); if (res.logs) setAuditLogs(res.logs); }} /></div>}
        {activeTab === 'vault' && <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto"><AngelVault memories={memories} conversations={conversations} onAddMemory={handleAddMemory} onDeleteMemory={handleDeleteMemory} onDeleteConversation={handleDeleteConversation} onRestoreConversation={handleRestoreConversation} /></div>}
        {activeTab === 'pulse' && <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto"><WorldPulse onDiscussWithAngel={handleLaunchScenarioPrompt} onPlayTTS={handlePlayTTS} /></div>}
        {activeTab === 'brainstorm' && <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto"><BrainstormStudio onSelectPrompt={handleLaunchScenarioPrompt} /></div>}
        {activeTab === 'structure' && <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto"><AngelOperationalStructure onLaunchPrompt={handleLaunchScenarioPrompt} /></div>}
        {activeTab === 'stats' && <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto"><ConversationStatsDashboard messages={messages} onLaunchPrompt={handleLaunchScenarioPrompt} onSaveToVault={handleSaveConversationToVault} onExportLog={handleDownloadTranscript} /></div>}
        {activeTab === 'settings' && <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto"><VoiceAndWakeSettings settings={audioSettings} onUpdateSettings={handleUpdateAudioSettings} onClose={() => setActiveTab('chat')} /></div>}
      </main>

      <BottomNavDeck activeTab={activeTab} onSelectTab={(tab) => setActiveTab(tab)} onOpenQuickMenu={() => setIsQuickMenuOpen(true)} />
      <QuickToolsModal isOpen={isQuickMenuOpen} onClose={() => setIsQuickMenuOpen(false)} activeTab={activeTab} onSelectTab={(tab) => setActiveTab(tab)} />
    </div>
  );
}
