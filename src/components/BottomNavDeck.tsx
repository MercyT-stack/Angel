import React from 'react';
import {
  Cpu,
  MessageSquare,
  LayoutGrid,
  Menu,
} from 'lucide-react';

interface BottomNavDeckProps {
  activeTab: string;
  onSelectTab: (tab: any) => void;
  onOpenQuickMenu: () => void;
}

export const BottomNavDeck: React.FC<BottomNavDeckProps> = ({
  activeTab,
  onSelectTab,
  onOpenQuickMenu,
}) => {
  const tabs = [
    { id: 'tasks', label: 'Task Engine', icon: <Cpu className="w-5 h-5" /> },
    { id: 'chat', label: 'Workspace', icon: <MessageSquare className="w-5 h-5" /> },
    { id: 'projects', label: 'Project Library', icon: <LayoutGrid className="w-5 h-5" /> },
  ];

  return (
    <nav
      id="angel-bottom-command-deck"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#080C11]/95 border-t border-white/[0.07] backdrop-blur-2xl px-6 py-3 shadow-2xl"
    >
      <div className="max-w-md mx-auto flex items-center justify-around">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
                isActive ? 'text-cyan-200' : 'text-zinc-500 hover:text-zinc-100'
              }`}
              title={tab.label}
            >
              {isActive && <div className="absolute inset-0 bg-cyan-300/10 rounded-xl blur-sm" />}
              <div className={`relative z-10 ${isActive ? 'scale-110 drop-shadow-[0_0_8px_rgba(37,230,255,0.55)]' : ''} transition-transform`}>
                {tab.icon}
              </div>
            </button>
          );
        })}

        <button
          onClick={onOpenQuickMenu}
          className="p-2 rounded-xl text-zinc-500 hover:text-zinc-100 transition-colors"
          title="More Tools & Modules"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>
    </nav>
  );
};
