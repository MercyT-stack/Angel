export type LiveConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';

export type AngelState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'interrupted' | 'muted';

export type PermissionScope =
  | 'READ'
  | 'WRITE'
  | 'EXECUTE'
  | 'SEND'
  | 'DELETE'
  | 'TRANSACTION'
  | 'ACCOUNT_CHANGE';

export type TaskStatus =
  | 'queued'
  | 'planning'
  | 'waiting_for_permission'
  | 'running'
  | 'verifying'
  | 'completed'
  | 'failed'
  | 'cancelled';

export interface ToolCallData {
  toolName: string;
  arguments: Record<string, any>;
  result?: any;
  status: 'pending' | 'executing' | 'success' | 'failed';
  error?: string;
  durationMs?: number;
}

export interface ApprovalRequest {
  id: string;
  taskId?: string;
  toolName: string;
  actionDescription: string;
  parameters: Record<string, any>;
  permissionRequired: PermissionScope;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: string;
}

export interface GeneratedAsset {
  id: string;
  title: string;
  type: 'document' | 'spreadsheet' | 'code' | 'image' | 'presentation' | 'pdf';
  mimeType: string;
  content: string;
  url?: string;
  sizeBytes?: number;
  metadata?: Record<string, any>;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'angel' | 'system';
  text: string;
  timestamp: string;
  isStreaming?: boolean;
  audioBase64?: string;
  imageUrl?: string;
  tag?: string;
  sources?: { title: string; uri: string }[];
  feedback?: 'up' | 'down' | null;
  toolCalls?: ToolCallData[];
  generatedAssets?: GeneratedAsset[];
  approvalRequest?: ApprovalRequest;
  taskMetadata?: {
    taskId: string;
    stepIndex: number;
    status: TaskStatus;
  };
  attachments?: {
    id: string;
    name: string;
    type: string;
    size: number;
    url?: string;
  }[];
}

export interface StoredConversation {
  id: string;
  title: string;
  summary?: string;
  messageCount: number;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
  isLiveSession?: boolean;
  isPinned?: boolean;
  isArchived?: boolean;
  projectId?: string;
  tags?: string[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  customInstructions?: string;
  color?: string;
  conversationIds: string[];
  fileIds: string[];
  taskIds: string[];
  createdAt: string;
  updatedAt: string;
  category?: 'business' | 'research' | 'engineering' | 'creative' | 'personal';
}

export interface LibraryItem {
  id: string;
  name: string;
  type: 'document' | 'spreadsheet' | 'image' | 'pdf' | 'code' | 'audio' | 'presentation' | 'archive';
  mimeType: string;
  size: number;
  content?: string;
  url?: string;
  summary?: string;
  projectId?: string;
  conversationId?: string;
  isGenerated?: boolean;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export type LibraryAsset = LibraryItem;
export type ToolApprovalRequest = ApprovalRequest;

export interface AgentTaskStep {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  toolName?: string;
  inputParams?: Record<string, any>;
  outputResult?: any;
  error?: string;
  verified?: boolean;
}

export interface AgentTask {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  steps: AgentTaskStep[];
  currentStepIndex: number;
  requiredPermissions: PermissionScope[];
  result?: any;
  error?: string;
  conversationId?: string;
  projectId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConnectedAccount {
  id: string;
  provider: 'google_workspace' | 'github' | 'custom_api' | 'web_search' | 'code_sandbox';
  name: string;
  description: string;
  status: 'connected' | 'needs_setup' | 'disconnected';
  scopes: string[];
  accountEmail?: string;
  lastConnected?: string;
  config?: Record<string, any>;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  toolName: string;
  action: string;
  scope: PermissionScope;
  status: 'success' | 'blocked' | 'failed' | 'pending_approval';
  parameters?: Record<string, any>;
  resultSummary: string;
  executionDurationMs?: number;
  verified: boolean;
  taskId?: string;
  userEmail?: string;
}

export interface OperationalPillar {
  number: number;
  title: string;
  tagline: string;
  principles: string[];
}

export interface MemoryItem {
  id: string;
  category: 'personal' | 'business' | 'health' | 'reminder' | 'confidential' | 'preference' | 'instruction';
  content: string;
  timestamp: string;
  importance: 'high' | 'medium' | 'low';
  projectId?: string;
  active?: boolean;
}

export interface UserProfile {
  id: string;
  userId: string;
  displayName: string;
  preferredName: string;
  country: string;
  timezone: string;
  language: string;
  preferences: {
    theme?: string;
    voice?: string;
    wake_word_enabled?: boolean;
    auto_transcribe?: boolean;
    privacy_camera_active?: boolean;
    [key: string]: any;
  };
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseStatus {
  isConfigured: boolean;
  provider: 'supabase' | 'local_fallback';
  url?: string;
  totalConversations: number;
  totalMemories: number;
  lastSyncedAt?: string;
}


export interface WorldPulseItem {
  id: string;
  region: string;
  title: string;
  summary: string;
  angelNote: string;
}

export type WakeWordPreset =
  | 'hey_angel'
  | 'wake_up_angel'
  | 'hello_angel'
  | 'hi_angel'
  | 'angel'
  | 'custom';

export interface WakeWordConfig {
  enabled: boolean;
  selectedPreset: WakeWordPreset;
  customKeyword: string;
  sensitivity: 'low' | 'medium' | 'high';
  autoRespond: boolean;
  wakeGreetingPrompt: string;
  soundFeedback: boolean;
}

export interface AudioSettings {
  voice: string;
  micGain: number;
  outputVolume: number;
  playbackSpeed: number;
  pushToTalk: boolean;
  noiseSuppression: boolean;
  echoCancellation: boolean;
  wakeWord: WakeWordConfig;
}

export interface ScenarioPrompt {
  id: string;
  title: string;
  badge: string;
  description: string;
  prompt: string;
  category: 'strategy' | 'negotiation' | 'wellness' | 'culture' | 'humor' | 'coding' | 'document';
}
