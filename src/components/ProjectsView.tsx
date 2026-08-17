import React, { useState } from 'react';
import { Project, StoredConversation, LibraryItem } from '../types';
import { AngelHexLogo } from './AngelHexLogo';
import {
  Search,
  Plus,
  ArrowRight,
  User,
  Lightbulb,
  Edit3,
  Code2,
  Terminal,
  Clock,
  Sparkles,
  X,
  Layers,
  Trash2
} from 'lucide-react';

interface ProjectsViewProps {
  projects: Project[];
  conversations: StoredConversation[];
  libraryItems: LibraryItem[];
  onCreateProject: (data: { name: string; description: string; customInstructions: string; category?: string; color?: string }) => void;
  onUpdateProject: (id: string, data: Partial<Project>) => void;
  onDeleteProject: (id: string) => void;
  onSelectProjectConversation: (conversationId: string) => void;
  onStartNewProjectChat: (projectId: string) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projects,
  conversations,
  libraryItems,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
  onSelectProjectConversation,
  onStartNewProjectChat,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All Projects' | 'Strategy' | 'Research' | 'Creative' | 'Archived'>('All Projects');
  const [isCreatingModal, setIsCreatingModal] = useState(false);

  // Form states for new project
  const [newProjName, setNewProjName] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');
  const [newProjCategory, setNewProjCategory] = useState<'Research' | 'Creative' | 'Strategy' | 'Development'>('Research');

  const filterCategories = ['All Projects', 'Strategy', 'Research', 'Creative', 'Archived'] as const;

  // Curated project items matching the design with rich imagery
  const sampleProjects = [
    {
      id: 'proj-1',
      name: 'Quantum Physics Data Modeling',
      category: 'RESEARCH',
      icon: <Lightbulb className="w-3.5 h-3.5 text-purple-400" />,
      tagColor: 'text-purple-300',
      status: 'ACTIVE',
      updated: 'Updated 2h ago',
      image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80',
      progress: null,
    },
    {
      id: 'proj-2',
      name: "Abstract Brand Strategy '24",
      category: 'CREATIVE',
      icon: <Edit3 className="w-3.5 h-3.5 text-cyan-400" />,
      tagColor: 'text-cyan-300',
      status: 'PAUSED',
      updated: 'Updated 1d ago',
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      progress: null,
    },
    {
      id: 'proj-3',
      name: 'Neural Net Sandbox Beta',
      category: 'DEVELOPMENT',
      icon: <Code2 className="w-3.5 h-3.5 text-cyan-400" />,
      tagColor: 'text-cyan-300',
      status: 'ACTIVE',
      updated: '75% Complete',
      image: null,
      progress: 75,
    },
  ];

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) return;
    onCreateProject({
      name: newProjName.trim(),
      description: newProjDesc.trim(),
      customInstructions: `Autonomous project workspace for ${newProjName}`,
      category: newProjCategory.toLowerCase(),
      color: '#00f0ff',
    });
    setNewProjName('');
    setNewProjDesc('');
    setIsCreatingModal(false);
  };

  return (
    <div id="angel-project-library-screen" className="flex-1 flex flex-col h-full bg-[#0a0a0b] text-[#e5e2e3] overflow-y-auto pb-24">
      {/* Top Header */}
      <header className="px-6 py-5 flex items-center justify-between z-20 max-w-3xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <AngelHexLogo size={26} />
          <span className="font-display text-xl font-bold tracking-tight text-[#00f0ff]">
            Angel
          </span>
        </div>

        <div className="w-9 h-9 rounded-full bg-[#201f20] border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer transition">
          <User className="w-4 h-4" />
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-3xl mx-auto w-full px-6 space-y-6">
        
        {/* Title & Description */}
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Project Library
          </h1>
          <p className="text-sm text-[#b9cacb] leading-relaxed max-w-xl">
            Access and manage all autonomous agent workspaces, collaborative projects, and sandbox environments.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative flex items-center bg-[#161618] border border-white/[0.08] rounded-2xl px-4 py-3 focus-within:border-cyan-400/50 shadow-inner transition-all">
          <Search className="w-4 h-4 text-[#849495] mr-3 flex-shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects..."
            className="w-full bg-transparent text-sm text-[#e5e2e3] placeholder-[#849495] focus:outline-none"
          />
        </div>

        {/* Filters Row */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="label-caps text-xs text-[#849495] mr-2 font-mono uppercase tracking-wider">
            FILTERS:
          </span>
          {filterCategories.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`label-caps px-4 py-1.5 rounded-full text-xs font-mono transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-[#201f20] border border-white/80 text-white font-medium shadow-sm'
                    : 'bg-[#161618] border border-white/[0.06] text-[#849495] hover:text-[#e5e2e3] hover:border-white/20'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        {/* Project Cards Grid */}
        <div className="space-y-4">
          
          {/* Sample Card 1: Quantum Physics Data Modeling */}
          <div
            onClick={() => onStartNewProjectChat('proj-1')}
            className="group cursor-pointer rounded-2xl bg-[#161618] border border-white/[0.08] overflow-hidden hover:border-cyan-400/40 transition-all shadow-xl"
          >
            <div className="relative h-44 w-full overflow-hidden bg-zinc-900">
              <img
                src="https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80"
                alt="Quantum Physics"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#161618] via-transparent to-black/40" />
              <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-black/80 border border-white/20 text-[10px] font-mono text-white flex items-center gap-1.5 backdrop-blur-md">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>ACTIVE</span>
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="w-3.5 h-3.5 text-purple-400" />
                <span className="label-caps text-xs font-mono tracking-wider uppercase text-purple-300">
                  RESEARCH
                </span>
              </div>

              <h3 className="font-display text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                Quantum Physics Data Modeling
              </h3>

              <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between">
                <span className="text-xs text-[#849495] font-mono">Updated 2h ago</span>
                <div className="w-8 h-8 rounded-full bg-[#2a2a2b] group-hover:bg-cyan-500 group-hover:text-black text-white flex items-center justify-center transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          {/* Sample Card 2: Abstract Brand Strategy '24 */}
          <div
            onClick={() => onStartNewProjectChat('proj-2')}
            className="group cursor-pointer rounded-2xl bg-[#161618] border border-white/[0.08] overflow-hidden hover:border-purple-400/40 transition-all shadow-xl"
          >
            <div className="relative h-44 w-full overflow-hidden bg-zinc-900">
              <img
                src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80"
                alt="Brand Strategy"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#161618] via-transparent to-black/40" />
              <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-black/80 border border-white/20 text-[10px] font-mono text-zinc-400 backdrop-blur-md">
                PAUSED
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-center gap-2 mb-2">
                <Edit3 className="w-3.5 h-3.5 text-cyan-400" />
                <span className="label-caps text-xs font-mono tracking-wider uppercase text-cyan-300">
                  CREATIVE
                </span>
              </div>

              <h3 className="font-display text-lg font-bold text-white group-hover:text-purple-300 transition-colors">
                Abstract Brand Strategy '24
              </h3>

              <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between">
                <span className="text-xs text-[#849495] font-mono">Updated 1d ago</span>
                <div className="w-8 h-8 rounded-full bg-[#2a2a2b] group-hover:bg-purple-500 group-hover:text-black text-white flex items-center justify-center transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          {/* Sample Card 3: Neural Net Sandbox Beta */}
          <div
            onClick={() => onStartNewProjectChat('proj-3')}
            className="group cursor-pointer rounded-2xl bg-[#161618] border border-white/[0.08] p-5 hover:border-cyan-400/40 transition-all shadow-xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#201f20] border border-white/[0.08] flex items-center justify-center text-cyan-400">
                <Terminal className="w-5 h-5" />
              </div>
              <div className="px-2.5 py-0.5 rounded-full bg-black/80 border border-white/20 text-[10px] font-mono text-white flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>ACTIVE</span>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-2">
              <Code2 className="w-3.5 h-3.5 text-cyan-400" />
              <span className="label-caps text-xs font-mono tracking-wider uppercase text-cyan-300">
                DEVELOPMENT
              </span>
            </div>

            <h3 className="font-display text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
              Neural Net Sandbox Beta
            </h3>

            {/* Gradient Progress Bar */}
            <div className="mt-4">
              <div className="w-full h-1.5 bg-[#2a2a2b] rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-400 via-purple-400 to-[#7701d0] rounded-full w-[75%]" />
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between">
              <span className="text-xs text-[#849495] font-mono">75% Complete</span>
              <div className="w-8 h-8 rounded-full bg-[#2a2a2b] group-hover:bg-cyan-500 group-hover:text-black text-white flex items-center justify-center transition-colors">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* User Created Custom Projects */}
          {projects.map((proj) => (
            <div
              key={proj.id}
              onClick={() => onStartNewProjectChat(proj.id)}
              className="group cursor-pointer rounded-2xl bg-[#161618] border border-white/[0.08] p-5 hover:border-cyan-400/40 transition-all shadow-xl"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="label-caps text-xs font-mono tracking-wider uppercase text-cyan-300">
                  {proj.category || 'PROJECT'}
                </span>
                <span className="text-[10px] font-mono text-zinc-500">
                  {proj.conversationIds.length} Conversations
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                {proj.name}
              </h3>
              <p className="text-xs text-[#849495] mt-1 line-clamp-2">
                {proj.description || 'Custom autonomous workspace.'}
              </p>
              <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between">
                <span className="text-xs text-[#849495] font-mono">Custom Sandbox</span>
                <div className="w-8 h-8 rounded-full bg-[#2a2a2b] group-hover:bg-cyan-500 group-hover:text-black text-white flex items-center justify-center transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}

          {/* Card 4: New Workspace (Dashed Card) */}
          <div
            onClick={() => setIsCreatingModal(true)}
            className="cursor-pointer rounded-2xl border-2 border-dashed border-white/15 hover:border-cyan-400/50 bg-[#161618]/40 hover:bg-[#161618]/80 p-8 flex flex-col items-center justify-center text-center transition-all group"
          >
            <div className="w-12 h-12 rounded-full bg-[#201f20] border border-white/10 group-hover:border-cyan-400/40 flex items-center justify-center text-zinc-300 group-hover:text-cyan-300 transition-colors mb-3">
              <Plus className="w-6 h-6" />
            </div>
            <h3 className="font-display text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
              New Workspace
            </h3>
            <p className="text-xs text-[#849495] mt-1 max-w-xs">
              Initialize a new autonomous agent environment.
            </p>
          </div>

        </div>
      </main>

      {/* Create Workspace Modal */}
      {isCreatingModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="w-full max-w-md bg-[#161618] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                Initialize Workspace
              </h3>
              <button
                onClick={() => setIsCreatingModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-[#849495] mb-1 uppercase">
                  Workspace Name
                </label>
                <input
                  type="text"
                  required
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  placeholder="e.g. Cross-Border FinTech Strategy"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#201f20] border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#849495] mb-1 uppercase">
                  Category
                </label>
                <select
                  value={newProjCategory}
                  onChange={(e) => setNewProjCategory(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#201f20] border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="Research">Research</option>
                  <option value="Creative">Creative</option>
                  <option value="Strategy">Strategy</option>
                  <option value="Development">Development</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#849495] mb-1 uppercase">
                  Description
                </label>
                <textarea
                  value={newProjDesc}
                  onChange={(e) => setNewProjDesc(e.target.value)}
                  placeholder="Briefly state the focus of this environment..."
                  rows={3}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#201f20] border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400 resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreatingModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#201f20] text-zinc-300 text-xs font-mono hover:bg-[#2a2a2b]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary-gradient px-5 py-2 rounded-xl text-xs font-mono font-medium text-white shadow-lg"
                >
                  Create Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
