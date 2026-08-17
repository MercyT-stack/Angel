import React from 'react';
import {
  Zap,
  Cpu,
  MessageSquare,
  LayoutGrid,
  Menu,
  Shield,
  Lightbulb,
  Radio,
  Globe2,
  Plug,
  Lock,
  Settings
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
    {
      id: 'voice',
      label: 'Live Voice',
      icon: <Zap className="w-5 h-5" />,
    },
    {
      id: 'tasks',
      label: 'Task Engine',
      icon: <Cpu className="w-5 h-5" />,
    },
    {
      id: 'chat',
      label: 'Workspace',
      icon: <MessageSquare className="w-5 h-5" />,
    },
    {
      id: 'projects',
      label: 'Project Library',
      icon: <LayoutGrid className="w-5 h-5" />,
    },
  ];

  return (
    <nav
      id="angel-bottom-command-deck"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#131314]/95 border-t border-white/[0.08] backdrop-blur-2xl px-6 py-3 shadow-2xl"
    >
      <div className="max-w-md mx-auto flex items-center justify-around">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
                isActive
                  ? 'text-[#00f0ff]'
                  : 'text-[#849495] hover:text-[#e5e2e3]'
              }`}
              title={tab.label}
            >
              {/* Active neon halo */}
              {isActive && (
                <div className="absolute inset-0 bg-cyan-400/10 rounded-xl blur-sm" />
              )}
              <div className={`relative z-10 ${isActive ? 'scale-110 drop-shadow-[0_0_8px_rgba(0,240,255,0.6)]' : ''} transition-transform`}>
                {tab.icon}
              </div>
            </button>
          );
        })}

        {/* Extended Tools Menu Button */}
        <button
          onClick={onOpenQuickMenu}
          className="p-2 rounded-xl text-[#849495] hover:text-[#e5e2e3] transition-colors"
          title="More Tools & Modules"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>
    </nav>
  );
};
