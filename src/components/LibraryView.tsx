import React, { useState } from 'react';
import { LibraryItem, Project } from '../types';
import {
  Library,
  Upload,
  Search,
  FileText,
  FileSpreadsheet,
  Code2,
  Image as ImageIcon,
  Download,
  Trash2,
  ExternalLink,
  Plus,
  Sparkles,
  Tag,
  Check,
  X,
  Eye,
} from 'lucide-react';

interface LibraryViewProps {
  items: LibraryItem[];
  projects: Project[];
  onUploadItem: (item: { name: string; type: string; content: string; summary?: string; projectId?: string }) => void;
  onDeleteItem: (id: string) => void;
  onSendFileToChat?: (item: LibraryItem) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  items,
  projects,
  onUploadItem,
  onDeleteItem,
  onSendFileToChat,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [previewItem, setPreviewItem] = useState<LibraryItem | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Manual create document state
  const [isCreatingDoc, setIsCreatingDoc] = useState(false);
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocContent, setNewDocContent] = useState('');
  const [newDocType, setNewDocType] = useState<'document' | 'spreadsheet' | 'code'>('document');
  const [newDocProjectId, setNewDocProjectId] = useState('');

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.summary?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'all' || item.type === selectedType;
    return matchesSearch && matchesType;
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      const type = file.name.endsWith('.csv')
        ? 'spreadsheet'
        : file.name.endsWith('.json') || file.name.endsWith('.ts') || file.name.endsWith('.js')
        ? 'code'
        : file.type.startsWith('image/')
        ? 'image'
        : 'document';

      onUploadItem({
        name: file.name,
        type,
        content,
        summary: `User uploaded file (${(file.size / 1024).toFixed(1)} KB)`,
      });
    };

    if (file.type.startsWith('image/')) {
      reader.readAsDataURL(file);
    } else {
      reader.readAsText(file);
    }
    e.target.value = '';
  };

  const handleCreateDocSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocTitle.trim() || !newDocContent.trim()) return;

    onUploadItem({
      name: newDocTitle.trim(),
      type: newDocType,
      content: newDocContent,
      summary: `Created document: ${newDocTitle.trim()}`,
      projectId: newDocProjectId || undefined,
    });

    setNewDocTitle('');
    setNewDocContent('');
    setIsCreatingDoc(false);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'spreadsheet':
        return <FileSpreadsheet className="w-4 h-4 text-emerald-400" />;
      case 'code':
        return <Code2 className="w-4 h-4 text-blue-400" />;
      case 'image':
        return <ImageIcon className="w-4 h-4 text-purple-400" />;
      default:
        return <FileText className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <div id="angel-library-hub" className="flex-1 flex flex-col h-full bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-zinc-800/80 bg-zinc-950/80 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Library className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-zinc-100">Universal Library & Asset Hub</h1>
            <p className="text-[11px] text-zinc-400">
              Generated memos, uploaded datasets, sandboxed code scripts, and strategic media assets.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="file"
            id="library-file-input"
            onChange={handleFileUpload}
            className="hidden"
            accept=".txt,.csv,.json,.md,.js,.ts,.svg,image/*"
          />
          <button
            onClick={() => document.getElementById('library-file-input')?.click()}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-200 flex items-center gap-1.5 transition"
          >
            <Upload className="w-3.5 h-3.5" /> Upload File
          </button>
          <button
            onClick={() => setIsCreatingDoc(true)}
            className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-medium text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition"
          >
            <Plus className="w-3.5 h-3.5" /> Create Document
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="px-6 py-3 border-b border-zinc-800/60 bg-zinc-900/30 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar">
          {['all', 'document', 'spreadsheet', 'code', 'image'].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition ${
                selectedType === type
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
            >
              {type === 'all' ? 'All Files' : `${type}s`}
            </button>
          ))}
        </div>

        <div className="relative w-64">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search library..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-8 pr-3 py-1 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/50"
          />
        </div>
      </div>

      {/* Grid of Library Cards */}
      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        {filteredItems.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <Library className="w-12 h-12 text-zinc-600 mx-auto" />
            <h3 className="text-sm font-semibold text-zinc-300">No documents found</h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              Upload files or ask Angel to generate executive memos, spreadsheets, and scripts to populate your library.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredItems.map((item) => {
              const project = projects.find((p) => p.id === item.projectId);
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition flex flex-col justify-between space-y-3 group shadow-sm"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        {getTypeIcon(item.type)}
                        <span className="text-xs font-semibold text-zinc-200 truncate">{item.name}</span>
                      </div>
                      {item.isGenerated && (
                        <span className="px-1.5 py-0.2 rounded bg-amber-500/15 border border-amber-500/30 text-[9px] font-mono text-amber-300">
                          AI Synthesized
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                      {item.summary || 'No summary available.'}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-zinc-800/60">
                    <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                      <span>{(item.size / 1024).toFixed(1)} KB</span>
                      {project && (
                        <span className="text-amber-400 truncate max-w-[120px]">
                          📁 {project.name}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        onClick={() => setPreviewItem(item)}
                        className="px-2.5 py-1 rounded-lg bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 text-[11px] flex items-center gap-1 transition"
                      >
                        <Eye className="w-3 h-3" /> Preview
                      </button>

                      <div className="flex items-center gap-1">
                        <a
                          href={`/api/library/${item.id}/download`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1 rounded text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition"
                          title="Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                        <button
                          onClick={() => onDeleteItem(item.id)}
                          className="p-1 rounded text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 transition"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Preview File Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl max-h-[85vh] bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
              <div className="flex items-center gap-2">
                {getTypeIcon(previewItem.type)}
                <h3 className="text-sm font-semibold text-zinc-100">{previewItem.name}</h3>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`/api/library/${previewItem.id}/download`}
                  download
                  className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
                <button onClick={() => setPreviewItem(null)} className="text-zinc-400 hover:text-zinc-200">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar bg-zinc-950/60 font-mono text-xs text-zinc-200 leading-relaxed whitespace-pre-wrap">
              {previewItem.content || 'Content binary or unrenderable as raw text.'}
            </div>
          </div>
        </div>
      )}

      {/* Create Document Modal */}
      {isCreatingDoc && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-zinc-100">Create Library Document</h3>
              <button onClick={() => setIsCreatingDoc(false)} className="text-zinc-400 hover:text-zinc-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDocSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={newDocTitle}
                    onChange={(e) => setNewDocTitle(e.target.value)}
                    placeholder="e.g. Market_Expansion_Plan.md"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-amber-500/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Format Type</label>
                  <select
                    value={newDocType}
                    onChange={(e) => setNewDocType(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none"
                  >
                    <option value="document">Markdown (.md)</option>
                    <option value="spreadsheet">Spreadsheet (.csv)</option>
                    <option value="code">JSON / Code (.json)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Link to Project (Optional)</label>
                <select
                  value={newDocProjectId}
                  onChange={(e) => setNewDocProjectId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none"
                >
                  <option value="">None (Global Library)</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Content</label>
                <textarea
                  required
                  rows={8}
                  value={newDocContent}
                  onChange={(e) => setNewDocContent(e.target.value)}
                  placeholder="Enter raw text, markdown headers, or CSV columns..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-100 font-mono focus:outline-none focus:border-amber-500/50"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsCreatingDoc(false)}
                  className="px-4 py-2 rounded-xl text-xs text-zinc-400 hover:text-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold"
                >
                  Save to Library
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
