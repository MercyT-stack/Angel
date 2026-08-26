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
  FolderKanban,
  Library,
  CheckSquare,
  Shield,
  Sliders,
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
  projects,
  activeProjectId,
  onSelectProject,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingConvId, setEditingConvId] = useState<string | null>(null);
  const [editTitleText, setEditTitleText] = useState('');

  const navItems = [
    { id: 'chat', label: 'Chat & Intelligence', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'projects', label: 'Projects', icon: <FolderKanban className="w-4 h-4" />, badge: projects.length },
    { id: 'library', label: 'Library & Files', icon: <Library className="w-4 h-4" /> },
    { id: 'tasks', label: 'Agent Tasks', icon: <CheckSquare className="w-4 h-4" /> },
    { id: 'vault', label: 'Memory Vault', icon: <Lock className="w-4 h-4" /> },
    { id: 'integrations', label: 'Integrations & OAuth', icon: <Plug className="w-4 h-4" /> },
    { id: 'audit', label: 'Audit & Security Log', icon: <Shield className="w-4 h-4" /> },
    { id: 'brainstorm', label: 'Strategy Hub', icon: <Lightbulb className="w-4 h-4" /> },
    { id: 'pulse', label: 'World Pulse', icon: <Globe2 className="w-4 h-4" /> },
    { id: 'structure', label: 'Operational Structure', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Sliders className="w-4 h-4" /> },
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
    if (editTitleText.trim()) onRenameConversation(id, editTitleText.trim());
    setEditingConvId(null);
  };

  return (
    <aside
      id="angel-main-sidebar"
      className="w-72 h-full flex flex-col bg-[#080C11]/96 border-r border-white/[0.07] text-zinc-300 select-none overflow-hidden backdrop-blur-2xl"
    >
      {/* Brand header */}
      <div className="p-3.5 border-b border-white/[0.07] flex items-center justify-between bg-white/[0.015]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative shrink-0">
            <div className="w-8 h-8 rounded-xl bg-[#07141D] border border-cyan-300/20 flex items-center justify-center shadow-[0_0_22px_rgba(37,230,255,0.10)]">
              <Sparkles className="w-4 h-4 text-cyan-200" />
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold tracking-[0.16em] text-zinc-100 font-display">ANGEL</span>
              <span className="px-1.5 py-0.5 rounded-md bg-cyan-400/10 border border-cyan-300/20 text-[9px] font-mono text-cyan-200 uppercase tracking-wider font-semibold">
                AGENT
              </span>
            </div>
            <p className="text-[10px] text-zinc-500">Intelligent personal agent</p>
          </div>
        </div>
      </div>

      {/* New chat */}
      <div className="p-3 border-b border-white/[0.06]">
        <button
          id="sidebar-new-chat-btn"
          onClick={() => {
            onNewConversation();
            onSelectTab('chat');
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white text-slate-900 font-medium text-xs shadow-[0_8px_26px_rgba(0,0,0,0.22)] transition hover:bg-cyan-50 active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Conversation</span>
        </button>
      </div>

      {/* Main navigation */}
      <div className="px-2 py-2 border-b border-white/[0.06] space-y-0.5">
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition ${
                isActive
                  ? 'bg-cyan-400/10 text-cyan-100 border border-cyan-300/20 shadow-[inset_0_0_20px_rgba(37,230,255,0.03)]'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.035] border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className={isActive ? 'text-cyan-200' : 'text-zinc-500'}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-white/[0.06] text-[10px] text-zinc-400 font-mono">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Conversations */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="px-3 pt-3 pb-2 flex items-center justify-between gap-1.5">
          <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider font-mono">Recent</span>
          <span className="text-[10px] text-zinc-600 font-mono">{filteredConversations.length}</span>
        </div>

        <div className="px-3 pb-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-600" />
            <input
              id="sidebar-search-conversations-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chats..."
              className="w-full bg-white/[0.035] border border-white/[0.07] rounded-lg pl-7 pr-2.5 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-cyan-300/30 transition font-sans"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-2 space-y-1 custom-scrollbar">
          {pinnedConversations.length > 0 && (
            <div className="mb-2">
              <div className="px-2 py-1 flex items-center gap-1 text-[10px] font-mono text-cyan-200/80 font-medium uppercase">
                <Pin className="w-2.5 h-2.5" /> Pinned
              </div>
              {pinnedConversations.map((conv) => (
                <ConversationRow
                  key={conv.id}
                  conv={conv}
                  isActive={activeConversationId === conv.id && currentTab === 'chat'}
                  isEditing={editingConvId === conv.id}
                  editTitleText={editTitleText}
                  onSelect={() => { onSelectConversation(conv.id); onSelectTab('chat'); }}
                  onStartRename={(e) => handleStartRename(conv, e)}
                  onSaveRename={(e) => handleSaveRename(conv.id, e)}
                  onCancelRename={() => setEditingConvId(null)}
                  onChangeRenameText={setEditTitleText}
                  onPin={(e) => { e.stopPropagation(); onPinConversation(conv.id, !conv.isPinned); }}
                  onDelete={(e) => { e.stopPropagation(); onDeleteConversation(conv.id); }}
                />
              ))}
            </div>
          )}

          <div>
            {pinnedConversations.length > 0 && recentConversations.length > 0 && (
              <div className="px-2 py-1 text-[10px] font-mono text-zinc-600 uppercase">Recent</div>
            )}
            {recentConversations.length === 0 && pinnedConversations.length === 0 ? (
              <div className="p-4 text-center text-xs text-zinc-600">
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
                  onSelect={() => { onSelectConversation(conv.id); onSelectTab('chat'); }}
                  onStartRename={(e) => handleStartRename(conv, e)}
                  onSaveRename={(e) => handleSaveRename(conv.id, e)}
                  onCancelRename={() => setEditingConvId(null)}
                  onChangeRenameText={setEditTitleText}
                  onPin={(e) => { e.stopPropagation(); onPinConversation(conv.id, !conv.isPinned); }}
                  onDelete={(e) => { e.stopPropagation(); onDeleteConversation(conv.id); }}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* User/security footer */}
      <div className="p-3 border-t border-white/[0.07] bg-[#070A0F] flex items-center justify-between text-xs text-zinc-400">
        <div className="flex items-center gap-2 truncate">
          <div className="w-7 h-7 rounded-full bg-cyan-400/10 border border-cyan-300/20 flex items-center justify-center text-cyan-100 font-semibold text-[10px]">M</div>
          <div className="truncate">
            <p className="text-[11px] font-medium text-zinc-200 truncate">mercy.brown.titi</p>
            <p className="text-[9px] text-zinc-500 truncate">Authorized User</p>
          </div>
        </div>
        <button
          onClick={() => onSelectTab('settings')}
          className="p-1.5 rounded-md text-zinc-500 hover:text-cyan-100 hover:bg-white/[0.05] transition"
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
        isActive ? 'bg-white/[0.07] text-zinc-100 border border-white/[0.07] font-medium' : 'text-zinc-400 hover:bg-white/[0.035] hover:text-zinc-100 border border-transparent'
      }`}
    >
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <form onSubmit={onSaveRename} className="flex items-center gap-1">
            <input
              autoFocus
              value={editTitleText}
              onChange={(e) => onChangeRenameText(e.target.value)}
              onBlur={() => onCancelRename()}
              className="w-full bg-black/30 border border-cyan-300/30 rounded px-1.5 py-1 text-xs text-zinc-100 focus:outline-none"
            />
          </form>
        ) : (
          <div className="truncate pr-16">{conv.title}</div>
        )}
      </div>

      {!isEditing && (
        <div className="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 flex items-center gap-0.5 bg-[#0B1118]/95 rounded-md border border-white/[0.06] px-0.5 shadow-lg transition-opacity">
          <button onClick={onStartRename} className="p-1 text-zinc-500 hover:text-zinc-100" title="Rename"><Edit2 className="w-3 h-3" /></button>
          <button onClick={onPin} className="p-1 text-zinc-500 hover:text-cyan-100" title={conv.isPinned ? 'Unpin' : 'Pin'}><Pin className="w-3 h-3" /></button>
          <button onClick={onDelete} className="p-1 text-zinc-500 hover:text-red-300" title="Delete"><Trash2 className="w-3 h-3" /></button>
        </div>
      )}
    </div>
  );
};
