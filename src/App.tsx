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
  ToolApprovalRequest,
} from './types';
import { LiveAudioClient } from './services/liveAudioClient';
import { WakeWordDetector } from './services/wakeWordDetector';
import { AngelOrbVisualizer } from './components/AngelOrbVisualizer';
import { LiveVoiceControls } from './components/LiveVoiceControls';
import { TranscriptView } from './components/TranscriptView';
import { AngelVault } from './components/AngelVault';
import { WorldPulse } from './components/WorldPulse';
import { BrainstormStudio } from './components/BrainstormStudio';
import { ChatDrawer } from './components/ChatDrawer';
import { VoiceAndWakeSettings } from './components/VoiceAndWakeSettings';
import { AngelOperationalStructure } from './components/AngelOperationalStructure';
import { ConversationStatsDashboard } from './components/ConversationStatsDashboard';
import { ChatView } from './components/ChatView';
import { ProjectsView } from './components/ProjectsView';
import { LibraryView } from './components/LibraryView';
import { TaskManagerView } from './components/TaskManagerView';
import { LiveVoiceView } from './components/LiveVoiceView';
import { IntegrationsView } from './components/IntegrationsView';
import { AuditLogView } from './components/AuditLogView';
import { BottomNavDeck } from './components/BottomNavDeck';
import { QuickToolsModal } from './components/QuickToolsModal';
import { AngelHexLogo } from './components/AngelHexLogo';
import {
  Sparkles,
  Shield,
  Globe2,
  Lightbulb,
  MessageSquare,
  Crown,
  BookOpen,
  Radio,
  Sliders,
  BarChart3,
  CheckSquare,
  FolderKanban,
  Library,
  Plug,
  Lock,
  Zap,
} from 'lucide-react';

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<
    | 'voice'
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
  >('voice');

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

  // Client Instance Ref
  const liveClientRef = useRef<LiveAudioClient | null>(null);

  // Initial Data Fetching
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

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Automatic Conversation Sync into Angel's Vault
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    if (messages.length < 2) return;

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(async () => {
      try {
        const firstUserMsg = messages.find((m) => m.sender === 'user')?.text;
        const title = firstUserMsg
          ? firstUserMsg.slice(0, 45) + (firstUserMsg.length > 45 ? '...' : '')
          : `Executive Consultation • ${new Date().toLocaleDateString()}`;

        const res = await fetch('/api/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            messages,
            summary: `Automated sync: Consultation with Angel (${messages.length} messages).`,
            projectId: activeProjectId,
          }),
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

    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [messages, activeProjectId]);

  // Wake Word Detection Engine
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

        setTimeout(() => {
          setWakeWordFlashMessage(null);
        }, 3000);

        if (wakeWordDetectorRef.current) {
          wakeWordDetectorRef.current.stop();
          wakeWordDetectorRef.current = null;
        }

        handleConnectLive();

        if (res.remainingPrompt && res.remainingPrompt.trim()) {
          setTimeout(() => {
            handleSendMessage(res.remainingPrompt);
          }, 800);
        }
      },
      onStatus: (listening, err) => {
        if (err) console.debug('Wake word status notice:', err);
      },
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

  // Connecting Guard Ref
  const isConnectingRef = useRef(false);

  // Handle Live Audio Setup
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
        if (status === 'connected' || status === 'error' || status === 'disconnected') {
          isConnectingRef.current = false;
        }
      },
      onAngelStateChange: (state) => {
        setAngelState(state);
      },
      onUserTranscript: (text) => {
        setLiveUserTranscript((prev) => (prev ? `${prev} ${text}` : text));
      },
      onAngelTranscript: (text) => {
        setLiveAngelTranscript((prev) => (prev ? `${prev} ${text}` : text));
      },
      onTurnComplete: () => {
        setLiveUserTranscript((u) => {
          if (u.trim()) {
            setMessages((prev) => [
              ...prev,
              {
                id: `msg-${Date.now()}-u`,
                sender: 'user',
                text: u.trim(),
                timestamp: new Date().toISOString(),
              },
            ]);
          }
          return '';
        });

        setLiveAngelTranscript((a) => {
          if (a.trim()) {
            setMessages((prev) => [
              ...prev,
              {
                id: `msg-${Date.now()}-a`,
                sender: 'angel',
                text: a.trim(),
                timestamp: new Date().toISOString(),
              },
            ]);
          }
          return '';
        });
      },
      onError: (err) => {
        isConnectingRef.current = false;
        setErrorMessage(err);
      },
      onAudioLevel: (inLvl, outLvl) => {
        setInputLevel(inLvl);
        setOutputLevel(outLvl);
      },
    });

    liveClientRef.current = client;
    if (audioSettings.micGain) client.setMicGain(audioSettings.micGain);
    if (audioSettings.outputVolume) client.setOutputVolume(audioSettings.outputVolume);
    if (audioSettings.playbackSpeed) client.setPlaybackSpeed(audioSettings.playbackSpeed);
    try {
      await client.connect();
    } catch (e: any) {
      isConnectingRef.current = false;
      setErrorMessage(e.message || 'Connection failed');
    }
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
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (liveClientRef.current) {
      liveClientRef.current.setMuted(nextMuted);
    }
  };

  const handleTogglePushToTalk = (enabled: boolean) => {
    setIsPushToTalk(enabled);
    setAudioSettings((prev) => ({ ...prev, pushToTalk: enabled }));
    if (liveClientRef.current) {
      liveClientRef.current.setPushToTalk(enabled);
    }
  };

  const handlePushToTalkActive = (active: boolean) => {
    if (liveClientRef.current) {
      liveClientRef.current.setPushToTalkActive(active);
    }
  };

  const handleToggleCamera = useCallback(() => {
    setIsCameraActive((prev) => !prev);
  }, []);

  const handleSendImageFrame = useCallback((base64Jpeg: string) => {
    if (liveClientRef.current) {
      liveClientRef.current.sendImageFrame(base64Jpeg);
    }
  }, []);

  const handleUpdateAudioSettings = useCallback((newSettings: Partial<AudioSettings>) => {
    setAudioSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      if (liveClientRef.current) {
        if (newSettings.micGain !== undefined) {
          liveClientRef.current.setMicGain(newSettings.micGain);
        }
        if (newSettings.outputVolume !== undefined) {
          liveClientRef.current.setOutputVolume(newSettings.outputVolume);
        }
        if (newSettings.playbackSpeed !== undefined) {
          liveClientRef.current.setPlaybackSpeed(newSettings.playbackSpeed);
        }
      }
      return updated;
    });
  }, []);

  // Dual Fallback: Text/REST messaging
  const handleSendMessage = async (text: string, imageBase64?: string, attachedFiles?: File[]) => {
    if (!text && !imageBase64 && (!attachedFiles || attachedFiles.length === 0)) return;

    // Add user message
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      sender: 'user',
      text,
      imageUrl: imageBase64,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    // If connected to Live API, stream through live socket
    if (connectionState === 'connected' && liveClientRef.current) {
      if (imageBase64) {
        const rawBase64 = imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');
        liveClientRef.current.sendImageFrame(rawBase64);
      }
      if (text) {
        liveClientRef.current.sendText(text);
      }
      return;
    }

    setIsChatLoading(true);
    setAngelState('thinking');

    try {
      const history = messages.slice(-10).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        text: m.text,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          contextImage: imageBase64,
          projectId: activeProjectId,
          history,
        }),
      });

      const data = await res.json();
      if (data.reply) {
        const angelMsg: ChatMessage = {
          id: `msg-${Date.now()}-a`,
          sender: 'angel',
          text: data.reply,
          sources: data.sources,
          toolCalls: data.toolCalls || data.toolExecutions,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, angelMsg]);

        // Synthesize speech for response if not muted
        if (!isMuted) {
          handlePlayTTS(data.reply);
        }
      }
    } catch (e: any) {
      console.error('Chat error:', e);
      setErrorMessage('Failed to receive response from Angel');
    } finally {
      setIsChatLoading(false);
      setAngelState('idle');
    }
  };

  // Play TTS audio
  const handlePlayTTS = async (text: string) => {
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice: audioSettings.voice }),
      });
      const data = await res.json();
      if (data.audio) {
        const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtxClass({ sampleRate: 24000 });
        const binaryString = atob(data.audio);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const int16 = new Int16Array(bytes.buffer);
        const float32 = new Float32Array(int16.length);
        for (let i = 0; i < int16.length; i++) {
          float32[i] = int16[i] < 0 ? int16[i] / 32768 : int16[i] / 32767;
        }
        const buffer = ctx.createBuffer(1, float32.length, 24000);
        buffer.getChannelData(0).set(float32);
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = audioSettings.playbackSpeed || 1.0;
        src.connect(ctx.destination);
        setAngelState('speaking');
        src.start();
        src.onended = () => {
          setAngelState(connectionState === 'connected' ? 'listening' : 'idle');
        };
      }
    } catch (e) {
      console.error('TTS playback error:', e);
    }
  };

  // Vault Actions
  const handleAddMemory = async (
    category: MemoryItem['category'],
    content: string,
    importance: MemoryItem['importance']
  ) => {
    try {
      const res = await fetch('/api/memories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, content, importance, projectId: activeProjectId }),
      });
      const data = await res.json();
      if (data.memory) {
        setMemories((prev) => [data.memory, ...prev]);
      }
    } catch (e) {
      console.error('Failed to add memory:', e);
    }
  };

  const handleDeleteMemory = async (id: string) => {
    try {
      await fetch(`/api/memories/${id}`, { method: 'DELETE' });
      setMemories((prev) => prev.filter((m) => m.id !== id));
    } catch (e) {
      console.error('Failed to delete memory:', e);
    }
  };

  const handleSaveConversationToVault = async () => {
    if (messages.length === 0) return;
    try {
      const firstUserMsg = messages.find((m) => m.sender === 'user')?.text;
      const title = firstUserMsg
        ? firstUserMsg.slice(0, 45) + (firstUserMsg.length > 45 ? '...' : '')
        : `Executive Consultation - ${new Date().toLocaleDateString()}`;

      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          messages,
          summary: `Archived dialogue with Angel consisting of ${messages.length} messages.`,
          projectId: activeProjectId,
        }),
      });
      const data = await res.json();
      if (data.conversation) {
        setConversations((prev) => [data.conversation, ...prev]);
      }
    } catch (e) {
      console.error('Failed to save conversation to vault:', e);
    }
  };

  const handleDeleteConversation = async (id: string) => {
    try {
      await fetch(`/api/conversations/${id}`, { method: 'DELETE' });
      setConversations((prev) => prev.filter((c) => c.id !== id));
    } catch (e) {
      console.error('Failed to delete conversation:', e);
    }
  };

  const handleRestoreConversation = (restoredMessages: ChatMessage[]) => {
    setMessages(restoredMessages);
    setActiveTab('voice');
  };

  const handleRateMessage = (messageId: string, rating: 'up' | 'down' | null) => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === messageId ? { ...msg, feedback: rating } : msg))
    );
  };

  const handleDownloadTranscript = () => {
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
  };

  const handleLaunchScenarioPrompt = (promptText: string) => {
    setActiveTab('voice');
    if (connectionState === 'connected') {
      liveClientRef.current?.sendText(promptText);
    } else {
      handleSendMessage(promptText);
    }
  };

  // Task Engine Actions
  const handlePlanNewTask = async (goal: string, projectId?: string) => {
    setIsPlanningTask(true);
    try {
      const res = await fetch('/api/tasks/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal, projectId }),
      });
      const data = await res.json();
      if (data.task) {
        setTasks((prev) => [data.task, ...prev]);
      }
    } catch (e) {
      console.error('Task planning error:', e);
    } finally {
      setIsPlanningTask(false);
    }
  };

  const handleExecuteTaskStep = async (taskId: string, stepIndex: number) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/execute-step`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stepIndex }),
      });
      const data = await res.json();
      if (data.task) {
        setTasks((prev) => prev.map((t) => (t.id === taskId ? data.task : t)));
      }
      // Refresh audit logs
      const logRes = await fetch('/api/audit-logs').then((r) => r.json());
      if (logRes.logs) setAuditLogs(logRes.logs);
    } catch (e) {
      console.error('Step execution error:', e);
    }
  };

  const handleCancelTask = async (taskId: string) => {
    try {
      await fetch(`/api/tasks/${taskId}/cancel`, { method: 'POST' });
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: 'cancelled' as const } : t))
      );
    } catch (e) {
      console.error('Task cancellation error:', e);
    }
  };

  // Project Actions
  const handleCreateProject = async (name: string, description: string, customInstructions?: string) => {
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, customInstructions }),
      });
      const data = await res.json();
      if (data.project) {
        setProjects((prev) => [data.project, ...prev]);
        setActiveProjectId(data.project.id);
      }
    } catch (e) {
      console.error('Project creation error:', e);
    }
  };

  const handleUpdateProject = async (id: string, updates: Partial<Project>) => {
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (data.project) {
        setProjects((prev) => prev.map((p) => (p.id === id ? data.project : p)));
      }
    } catch (e) {
      console.error('Project update error:', e);
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      setProjects((prev) => prev.filter((p) => p.id !== id));
      if (activeProjectId === id) setActiveProjectId(undefined);
    } catch (e) {
      console.error('Project delete error:', e);
    }
  };

  // Library Actions
  const handleUploadAsset = async (name: string, type: LibraryAsset['type'], content: string) => {
    try {
      const res = await fetch('/api/library', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, type, content, projectId: activeProjectId }),
      });
      const data = await res.json();
      if (data.asset) {
        setLibraryAssets((prev) => [data.asset, ...prev]);
      }
    } catch (e) {
      console.error('Library upload error:', e);
    }
  };

  const handleDeleteAsset = async (id: string) => {
    try {
      await fetch(`/api/library/${id}`, { method: 'DELETE' });
      setLibraryAssets((prev) => prev.filter((a) => a.id !== id));
    } catch (e) {
      console.error('Library delete error:', e);
    }
  };

  // Integration Actions
  const handleConnectAccount = async (id: string, email?: string) => {
    try {
      const res = await fetch(`/api/integrations/accounts/${id}/connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.account) {
        setConnectedAccounts((prev) => prev.map((a) => (a.id === id ? data.account : a)));
      }
    } catch (e) {
      console.error('Connect account error:', e);
    }
  };

  const handleDisconnectAccount = async (id: string) => {
    try {
      const res = await fetch(`/api/integrations/accounts/${id}/disconnect`, { method: 'POST' });
      const data = await res.json();
      if (data.account) {
        setConnectedAccounts((prev) => prev.map((a) => (a.id === id ? data.account : a)));
      }
    } catch (e) {
      console.error('Disconnect account error:', e);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-[#e5e2e3] font-sans selection:bg-cyan-500/30 selection:text-cyan-200 flex flex-col relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[550px] bg-gradient-to-b from-[#00f0ff]/10 via-[#7701d0]/15 to-transparent blur-[120px] rounded-full" />
        <div className="absolute -bottom-40 right-1/4 w-[600px] h-[450px] bg-gradient-to-t from-[#7701d0]/10 to-transparent blur-[120px] rounded-full" />
      </div>

      {/* Wake Word Flash Alert Banner */}
      {wakeWordFlashMessage && (
        <div className="relative z-50 bg-gradient-to-r from-cyan-500 via-teal-400 to-purple-600 text-black px-4 py-2 text-xs font-bold font-mono flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/30 animate-bounce">
          <Zap className="w-4 h-4 text-black animate-spin" />
          <span>⚡ {wakeWordFlashMessage}</span>
        </div>
      )}

      {/* Error Notification Banner */}
      {errorMessage && (
        <div className="relative z-50 bg-rose-950/90 border-b border-rose-800/80 px-4 py-2.5 text-xs text-rose-200 flex items-center justify-between max-w-7xl mx-auto w-full">
          <span>{errorMessage}</span>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-rose-400 hover:text-rose-100 ml-4 font-mono underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Content Viewports */}
      <main className="flex-1 w-full relative z-10 flex flex-col h-screen overflow-hidden">
        {/* TAB 1: Live Voice Companion (Stitch Screen 1) */}
        {activeTab === 'voice' && (
          <LiveVoiceView
            connectionState={connectionState}
            angelState={angelState}
            audioLevels={[inputLevel, outputLevel]}
            inputTranscription={liveUserTranscript}
            outputTranscription={liveAngelTranscript}
            isMicMuted={isMuted}
            isVideoActive={isCameraActive}
            wakeWordDetected={!!wakeWordFlashMessage}
            onToggleConnection={() => {
              if (connectionState === 'connected') {
                handleDisconnectLive();
              } else {
                handleConnectLive();
              }
            }}
            onToggleMic={handleToggleMute}
            onToggleVideo={handleToggleCamera}
            onSwitchToChat={() => setActiveTab('chat')}
            onSendMessage={handleSendMessage}
            onOpenSettings={() => setActiveTab('settings')}
          />
        )}

        {/* TAB 2: Agent Task Engine (Stitch Screen 2) */}
        {activeTab === 'tasks' && (
          <TaskManagerView
            tasks={tasks}
            projects={projects}
            onPlanNewTask={handlePlanNewTask}
            onExecuteStep={handleExecuteTaskStep}
            onCancelTask={handleCancelTask}
            isPlanningTask={isPlanningTask}
          />
        )}

        {/* TAB 3: Chat & Collaborative Workspace (Stitch Screen 3) */}
        {activeTab === 'chat' && (
          <ChatView
            conversation={conversations.find((c) => c.projectId === activeProjectId) || null}
            messages={messages}
            onSendMessage={handleSendMessage}
            onEditMessage={(msgId, newText) => {
              setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, text: newText } : m)));
            }}
            onRegenerateResponse={() => {
              const lastUser = [...messages].reverse().find((m) => m.sender === 'user');
              if (lastUser) handleSendMessage(lastUser.text);
            }}
            onRateMessage={handleRateMessage}
            onPlayTTS={handlePlayTTS}
            onApproveAction={async (approvalId, approved) => {
              try {
                await fetch(`/api/approval-requests/${approvalId}`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ approved }),
                });
                const taskRes = await fetch('/api/tasks').then((r) => r.json());
                if (taskRes.tasks) setTasks(taskRes.tasks);
              } catch (e) {
                console.error('Approval resolution error:', e);
              }
            }}
            onExecuteCodeSandbox={async (code) => {
              try {
                await fetch('/api/tools/execute', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ toolName: 'execute_python_sandbox', parameters: { code } }),
                });
              } catch (e) {
                console.error('Code sandbox error:', e);
              }
            }}
            isLoading={isChatLoading}
            activeProject={projects.find((p) => p.id === activeProjectId)}
            onToggleLiveVoice={() => {
              if (connectionState === 'connected') {
                handleDisconnectLive();
              } else {
                handleConnectLive();
                setActiveTab('voice');
              }
            }}
            isLiveVoiceActive={connectionState === 'connected'}
          />
        )}

        {/* TAB 4: Project Library (Stitch Screen 4) */}
        {activeTab === 'projects' && (
          <ProjectsView
            projects={projects}
            conversations={conversations}
            libraryItems={libraryAssets}
            onCreateProject={async (data) => {
              await handleCreateProject(data.name, data.description, data.customInstructions);
            }}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
            onSelectProjectConversation={(convId) => {
              const conv = conversations.find((c) => c.id === convId);
              if (conv) {
                setMessages(conv.messages);
                setActiveTab('chat');
              }
            }}
            onStartNewProjectChat={(projId) => {
              setActiveProjectId(projId);
              setMessages([]);
              setActiveTab('chat');
            }}
          />
        )}

        {/* EXTENDED VIEWS */}
        {activeTab === 'library' && (
          <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto">
            <LibraryView
              items={libraryAssets}
              projects={projects}
              onUploadItem={async (item) => {
                await handleUploadAsset(item.name, item.type as any, item.content);
              }}
              onDeleteItem={handleDeleteAsset}
              onSendFileToChat={(item) => {
                setActiveTab('chat');
                handleSendMessage(`[Referencing Document: "${item.name}"]\n${item.summary || item.content?.slice(0, 500) || ''}`);
              }}
            />
          </div>
        )}

        {activeTab === 'integrations' && (
          <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto">
            <IntegrationsView
              accounts={connectedAccounts}
              onConnectAccount={handleConnectAccount}
              onDisconnectAccount={handleDisconnectAccount}
            />
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto">
            <AuditLogView
              logs={auditLogs}
              onRefreshLogs={async () => {
                const res = await fetch('/api/audit-logs').then((r) => r.json());
                if (res.logs) setAuditLogs(res.logs);
              }}
            />
          </div>
        )}

        {activeTab === 'vault' && (
          <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto">
            <AngelVault
              memories={memories}
              conversations={conversations}
              onAddMemory={handleAddMemory}
              onDeleteMemory={handleDeleteMemory}
              onDeleteConversation={handleDeleteConversation}
              onRestoreConversation={handleRestoreConversation}
            />
          </div>
        )}

        {activeTab === 'pulse' && (
          <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto">
            <WorldPulse
              onDiscussWithAngel={handleLaunchScenarioPrompt}
              onPlayTTS={handlePlayTTS}
            />
          </div>
        )}

        {activeTab === 'brainstorm' && (
          <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto">
            <BrainstormStudio onSelectPrompt={handleLaunchScenarioPrompt} />
          </div>
        )}

        {activeTab === 'structure' && (
          <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto">
            <AngelOperationalStructure onLaunchPrompt={handleLaunchScenarioPrompt} />
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto">
            <ConversationStatsDashboard
              messages={messages}
              onLaunchPrompt={handleLaunchScenarioPrompt}
              onSaveToVault={handleSaveConversationToVault}
              onExportLog={handleDownloadTranscript}
            />
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto">
            <VoiceAndWakeSettings
              settings={audioSettings}
              onUpdateSettings={handleUpdateAudioSettings}
              onClose={() => setActiveTab('voice')}
            />
          </div>
        )}
      </main>

      {/* Docked Command Deck Navigation (Stitch Design) */}
      <BottomNavDeck
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        onOpenQuickMenu={() => setIsQuickMenuOpen(true)}
      />

      {/* Quick Tools & Modules Modal */}
      <QuickToolsModal
        isOpen={isQuickMenuOpen}
        onClose={() => setIsQuickMenuOpen(false)}
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
      />
    </div>
  );
}
