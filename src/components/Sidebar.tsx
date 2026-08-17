import React, { useState } from 'react';
import {
  StoredConversation,
  LiveConnectionState,
  AngelState,
  Project,
} from '../types';
import {
  Sparkles,
  MessageSquare,
  Mic,
  FolderKanban,
  Library,
  CheckSquare,
  Shield,
  Sliders,
  Radio,
  FileText,
  Search,
  Plus,
  Pin,
  Trash2,
  Edit2,
  Archive,
  Lightbulb,
  Globe2,
  BookOpen,
  Activity,
  ChevronDown,
  Plug,
  Lock,
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  conversations: StoredConversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  onPinConversation: (id: string, isPinned: boolean) => void;
  onDeleteConversation: (id: string) => void;
  connectionState: LiveConnectionState;
  angelState: AngelState;
  projects: Project[];
  activeProjectId?: string;
  onSelectProject?: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewConversation,
  onRenameConversation,
  onPinConversation,
  onDeleteConversation,
  connectionState,
  angelState,
  projects,
  activeProjectId,
  onSelectProject,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingConvId, setEditingConvId] = useState<string | null>(null);
  const [editTitleText, setEditTitleText] = useState('');
  const [showProjectsDropdown, setShowProjectsDropdown] = useState(false);

  const isLiveActive = connectionState === 'connected';

  const navItems = [
    { id: 'chat', label: 'Chat & Intelligence', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'voice', label: 'Live Voice Studio', icon: <Mic className="w-4 h-4" />, isLive: isLiveActive },
    { id: 'projects', label: 'Projects', icon: <FolderKanban className="w-4 h-4" />, badge: projects.length },
    { id: 'library', label: 'Library & Files', icon: <Library className="w-4 h-4" /> },
    { id: 'tasks', label: 'Agent Tasks', icon: <CheckSquare className="w-4 h-4" /> },
    { id: 'vault', label: 'Memory Vault', icon: <Lock className="w-4 h-4" /> },
    { id: 'integrations', label: 'Integrations & OAuth', icon: <Plug className="w-4 h-4" /> },
    { id: 'audit', label: 'Audit & Security Log', icon: <Shield className="w-4 h-4" /> },
    { id: 'brainstorm', label: 'Strategy Hub', icon: <Lightbulb className="w-4 h-4" /> },
    { id: 'pulse', label: 'World Pulse', icon: <Globe2 className="w-4 h-4" /> },
    { id: 'structure', label: 'Operational Structure', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings & Voice', icon: <Sliders className="w-4 h-4" /> },
  ];

  const filteredConversations = conversations.filter((c) => {
    if (!searchQuery.trim()) return !c.isArchived;
    return (
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.summary?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const pinnedConversations = filteredConversations.filter((c) => c.isPinned);
  const recentConversations = filteredConversations.filter((c) => !c.isPinned);

  const handleStartRename = (conv: StoredConversation, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingConvId(conv.id);
    setEditTitleText(conv.title);
  };

  const handleSaveRename = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    if (editTitleText.trim()) {
      onRenameConversation(id, editTitleText.trim());
    }
    setEditingConvId(null);
  };

  return (
    <aside
      id="angel-main-sidebar"
      className="w-72 h-full flex flex-col bg-zinc-950/95 border-r border-zinc-800/80 text-zinc-300 select-none overflow-hidden"
    >
      {/* Brand Header */}
      <div className="p-3.5 border-b border-zinc-800/70 flex items-center justify-between bg-zinc-900/40">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-500 to-emerald-400 p-[1.5px] shadow-md shadow-amber-500/20">
              <div className="w-full h-full bg-zinc-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-amber-300" />
              </div>
            </div>
            {isLiveActive && (
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 ring-2 ring-zinc-950"></span>
              </span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold tracking-wide text-zinc-100 font-sans">
                ANGEL
              </span>
              <span className="px-1.5 py-0.2 rounded-md bg-amber-500/10 border border-amber-500/30 text-[9px] font-mono text-amber-300 uppercase tracking-wider font-semibold">
                AGENT 3.0
              </span>
            </div>
            <p className="text-[10px] text-zinc-400 font-sans">General-Purpose Autonomous AI</p>
          </div>
        </div>

        {/* Live status badge */}
        {isLiveActive ? (
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[9px] font-mono text-emerald-300 flex items-center gap-1">
            <Radio className="w-2.5 h-2.5 animate-pulse" /> LIVE
          </span>
        ) : (
          <span className="px-1.5 py-0.5 rounded-md bg-zinc-800 text-[9px] font-mono text-zinc-400">
            Ready
          </span>
        )}
      </div>

      {/* New Chat Primary Button */}
      <div className="p-3 border-b border-zinc-800/60 bg-zinc-900/20">
        <button
          id="sidebar-new-chat-btn"
          onClick={() => {
            onNewConversation();
            onSelectTab('chat');
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-medium text-xs shadow-md shadow-amber-500/20 transition active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Conversation</span>
        </button>
      </div>

      {/* Main Navigation List */}
      <div className="px-2 py-2 border-b border-zinc-800/60 space-y-0.5">
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                isActive
                  ? 'bg-amber-500/15 text-amber-200 border border-amber-500/30 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={isActive ? 'text-amber-300' : 'text-zinc-400'}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
              <div className="flex items-center gap-1">
                {item.isLive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                )}
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-zinc-800 text-[10px] text-zinc-400 font-mono">
                    {item.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Conversations History Section */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Search & Header */}
        <div className="px-3 pt-3 pb-2 flex items-center justify-between gap-1.5">
          <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono">
            Conversations
          </span>
          <span className="text-[10px] text-zinc-500 font-mono">
            {filteredConversations.length}
          </span>
        </div>

        <div className="px-3 pb-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              id="sidebar-search-conversations-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chats..."
              className="w-full bg-zinc-900/80 border border-zinc-800/80 rounded-lg pl-7 pr-2.5 py-1 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/50 transition font-sans"
            />
          </div>
        </div>

        {/* Scrollable Conversation List */}
        <div className="flex-1 overflow-y-auto px-2 space-y-1 custom-scrollbar">
          {/* Pinned Chats */}
          {pinnedConversations.length > 0 && (
            <div className="mb-2">
              <div className="px-2 py-1 flex items-center gap-1 text-[10px] font-mono text-amber-400/80 font-medium uppercase">
                <Pin className="w-2.5 h-2.5" /> Pinned
              </div>
              {pinnedConversations.map((conv) => (
                <ConversationRow
                  key={conv.id}
                  conv={conv}
                  isActive={activeConversationId === conv.id && currentTab === 'chat'}
                  isEditing={editingConvId === conv.id}
                  editTitleText={editTitleText}
                  onSelect={() => {
                    onSelectConversation(conv.id);
                    onSelectTab('chat');
                  }}
                  onStartRename={(e) => handleStartRename(conv, e)}
                  onSaveRename={(e) => handleSaveRename(conv.id, e)}
                  onCancelRename={() => setEditingConvId(null)}
                  onChangeRenameText={setEditTitleText}
                  onPin={(e) => {
                    e.stopPropagation();
                    onPinConversation(conv.id, !conv.isPinned);
                  }}
                  onDelete={(e) => {
                    e.stopPropagation();
                    onDeleteConversation(conv.id);
                  }}
                />
              ))}
            </div>
          )}

          {/* Recent Chats */}
          <div>
            {pinnedConversations.length > 0 && recentConversations.length > 0 && (
              <div className="px-2 py-1 text-[10px] font-mono text-zinc-500 uppercase">
                Recent
              </div>
            )}
            {recentConversations.length === 0 && pinnedConversations.length === 0 ? (
              <div className="p-4 text-center text-xs text-zinc-500">
                {searchQuery ? 'No matching conversations' : 'No conversations yet'}
              </div>
            ) : (
              recentConversations.map((conv) => (
                <ConversationRow
                  key={conv.id}
                  conv={conv}
                  isActive={activeConversationId === conv.id && currentTab === 'chat'}
                  isEditing={editingConvId === conv.id}
                  editTitleText={editTitleText}
                  onSelect={() => {
                    onSelectConversation(conv.id);
                    onSelectTab('chat');
                  }}
                  onStartRename={(e) => handleStartRename(conv, e)}
                  onSaveRename={(e) => handleSaveRename(conv.id, e)}
                  onCancelRename={() => setEditingConvId(null)}
                  onChangeRenameText={setEditTitleText}
                  onPin={(e) => {
                    e.stopPropagation();
                    onPinConversation(conv.id, !conv.isPinned);
                  }}
                  onDelete={(e) => {
                    e.stopPropagation();
                    onDeleteConversation(conv.id);
                  }}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* User & Security Footer */}
      <div className="p-3 border-t border-zinc-800/80 bg-zinc-950 flex items-center justify-between text-xs text-zinc-400">
        <div className="flex items-center gap-2 truncate">
          <div className="w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300 font-semibold text-[10px]">
            M
          </div>
          <div className="truncate">
            <p className="text-[11px] font-medium text-zinc-200 truncate">mercy.brown.titi</p>
            <p className="text-[9px] text-zinc-500 truncate">Authorized User</p>
          </div>
        </div>
        <button
          onClick={() => onSelectTab('settings')}
          className="p-1 rounded-md text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/60 transition"
          title="Settings"
        >
          <Sliders className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};

interface ConversationRowProps {
  conv: StoredConversation;
  isActive: boolean;
  isEditing: boolean;
  editTitleText: string;
  onSelect: () => void;
  onStartRename: (e: React.MouseEvent) => void;
  onSaveRename: (e: React.FormEvent) => void;
  onCancelRename: () => void;
  onChangeRenameText: (val: string) => void;
  onPin: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
}

const ConversationRow: React.FC<ConversationRowProps> = ({
  conv,
  isActive,
  isEditing,
  editTitleText,
  onSelect,
  onStartRename,
  onSaveRename,
  onCancelRename,
  onChangeRenameText,
  onPin,
  onDelete,
}) => {
  return (
    <div
      onClick={onSelect}
      id={`conv-row-${conv.id}`}
      className={`group relative flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition ${
        isActive
          ? 'bg-zinc-800 text-zinc-100 border border-zinc-700/60 font-medium'
          : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/80 border border-transparent'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1 pr-1">
        <MessageSquare
          className={`w-3.5 h-3.5 shrink-0 ${
            conv.isLiveSession
              ? 'text-emerald-400'
              : isActive
              ? 'text-amber-400'
              : 'text-zinc-500'
          }`}
        />
        {isEditing ? (
          <form onSubmit={onSaveRename} className="flex-1" onClick={(e) => e.stopPropagation()}>
            <input
              type="text"
              autoFocus
              value={editTitleText}
              onChange={(e) => onChangeRenameText(e.target.value)}
              onBlur={onCancelRename}
              className="w-full bg-zinc-900 border border-amber-500/50 rounded px-1.5 py-0.5 text-xs text-zinc-100 focus:outline-none"
            />
          </form>
        ) : (
          <span className="truncate text-xs">{conv.title}</span>
        )}
      </div>

      {!isEditing && (
        <div className="hidden group-hover:flex items-center gap-1 shrink-0">
          <button
            onClick={onPin}
            className={`p-1 rounded hover:bg-zinc-700/60 ${
              conv.isPinned ? 'text-amber-400' : 'text-zinc-500 hover:text-zinc-300'
            }`}
            title={conv.isPinned ? 'Unpin' : 'Pin'}
          >
            <Pin className="w-3 h-3" />
          </button>
          <button
            onClick={onStartRename}
            className="p-1 rounded text-zinc-500 hover:text-zinc-300 hover:bg-zinc-700/60"
            title="Rename"
          >
            <Edit2 className="w-3 h-3" />
          </button>
          <button
            onClick={onDelete}
            className="p-1 rounded text-zinc-500 hover:text-rose-400 hover:bg-zinc-700/60"
            title="Delete"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};
