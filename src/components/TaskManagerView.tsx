import React, { useState, useEffect } from 'react';
import { AgentTask, AgentTaskStep, Project } from '../types';
import { AngelHexLogo } from './AngelHexLogo';
import {
  Search,
  Sparkles,
  CheckCircle2,
  Clock,
  XCircle,
  Pause,
  Play,
  RotateCcw,
  Code2,
  Terminal,
  FileText,
  Layers,
  ChevronRight,
  ExternalLink,
  ChevronDown
} from 'lucide-react';

interface TaskManagerViewProps {
  tasks: AgentTask[];
  projects: Project[];
  onPlanNewTask: (goal: string, projectId?: string) => Promise<void>;
  onExecuteStep: (taskId: string, stepIndex: number) => Promise<void>;
  onCancelTask: (taskId: string) => Promise<void>;
  isPlanningTask: boolean;
}

export const TaskManagerView: React.FC<TaskManagerViewProps> = ({
  tasks,
  projects,
  onPlanNewTask,
  onExecuteStep,
  onCancelTask,
  isPlanningTask,
}) => {
  const [goalInput, setGoalInput] = useState('Research African payment corridors');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(tasks[0]?.id || null);
  const [isEnginePaused, setIsEnginePaused] = useState(false);

  // Default active task fallback
  const activeTask = tasks.find((t) => t.id === selectedTaskId) || tasks[0];

  // Calculate task progress
  const completedStepsCount = activeTask?.steps.filter(s => s.status === 'completed').length || 1;
  const totalStepsCount = activeTask?.steps.length || 4;
  const progressPercent = Math.round((completedStepsCount / totalStepsCount) * 100) || 45;

  const handlePlanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalInput.trim() || isPlanningTask) return;
    await onPlanNewTask(goalInput.trim(), selectedProjectId || undefined);
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId) || projects[0];

  return (
    <div id="angel-task-engine-screen" className="flex-1 flex flex-col h-full bg-[#0a0a0b] text-[#e5e2e3] overflow-y-auto pb-24">
      {/* Top Header */}
      <div className="px-6 py-6 border-b border-white/[0.06] bg-[#131314]/80 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-3xl mx-auto flex items-start justify-between">
          <div className="flex items-start gap-3.5">
            <div className="mt-1">
              <AngelHexLogo size={28} />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Agent Task Engine
              </h1>
              <p className="text-xs sm:text-sm text-[#b9cacb] mt-1">
                Autonomous multi-step planning, tool orchestration, and sandboxed execution.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/40 border border-cyan-500/30 text-cyan-300 font-mono text-xs">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>Agent Active</span>
          </div>
        </div>

        {/* Goal Planning Input Capsule */}
        <div className="max-w-3xl mx-auto mt-6">
          <form onSubmit={handlePlanSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative flex items-center bg-[#161618] border border-white/[0.08] rounded-xl px-3.5 py-2.5 focus-within:border-cyan-400/50 transition-all shadow-inner">
              <Search className="w-4 h-4 text-[#849495] mr-2.5 flex-shrink-0" />
              <input
                type="text"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                placeholder="Describe an objective to decompose and execute..."
                className="w-full bg-transparent text-sm text-[#e5e2e3] placeholder-[#849495] focus:outline-none font-normal"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-[#201f20] border border-white/[0.08] text-xs font-mono text-[#e5e2e3] focus:outline-none focus:border-cyan-400 cursor-pointer"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
                {projects.length === 0 && <option value="">Project Alpha</option>}
              </select>

              <button
                type="submit"
                disabled={isPlanningTask}
                className="btn-primary-gradient px-4 py-2.5 rounded-xl text-xs font-mono font-medium flex items-center gap-2 shadow-lg whitespace-nowrap active:scale-95 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isPlanningTask ? 'Planning...' : 'Plan Objective'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Main Content Body */}
      <div className="max-w-3xl mx-auto w-full px-6 py-6 space-y-6">
        
        {/* EXECUTION PLAN CARD */}
        <div className="rounded-2xl bg-[#161618]/90 border border-white/[0.08] backdrop-blur-xl p-5 sm:p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-4 mb-5">
            <span className="label-caps text-xs text-[#849495] tracking-widest font-semibold uppercase">
              EXECUTION PLAN
            </span>
            <span className="label-caps text-xs text-[#00f0ff] font-bold">
              {progressPercent}% Complete
            </span>
          </div>

          {/* Connected Steps Timeline */}
          <div className="relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gradient-to-b before:from-[#00f0ff] before:via-cyan-600/60 before:to-[#2a2a2b]">
            
            {/* Step 1: Completed */}
            <div className="relative flex items-start gap-3.5">
              <div className="absolute -left-[30px] top-0.5 w-6 h-6 rounded-full bg-[#131314] border border-cyan-400 flex items-center justify-center text-cyan-400 z-10 shadow-[0_0_10px_rgba(0,240,255,0.4)]">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">
                    1. Context Analysis
                  </h3>
                </div>
                <p className="text-xs text-[#849495] font-mono mt-0.5">
                  Completed in 2.4s
                </p>
              </div>
            </div>

            {/* Step 2: Running / Active */}
            <div className="relative flex items-start gap-3.5">
              <div className="absolute -left-[30px] top-0.5 w-6 h-6 rounded-full bg-cyan-950 border border-cyan-300 flex items-center justify-center text-cyan-300 z-10 animate-pulse shadow-[0_0_12px_rgba(0,240,255,0.6)]">
                <div className="w-2 h-2 rounded-full bg-cyan-300 animate-ping" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-[#00f0ff]">
                  2. Data Retrieval
                </h3>
                <p className="text-xs text-cyan-400 font-mono mt-0.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  Running web tools...
                </p>
              </div>
            </div>

            {/* Step 3: Queued */}
            <div className="relative flex items-start gap-3.5 opacity-60">
              <div className="absolute -left-[30px] top-0.5 w-6 h-6 rounded-full bg-[#201f20] border border-white/20 flex items-center justify-center text-zinc-400 z-10">
                <Clock className="w-3 h-3" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-zinc-300">
                  3. Sandbox Computation
                </h3>
                <p className="text-xs text-[#849495] font-mono mt-0.5">
                  Queued
                </p>
              </div>
            </div>

            {/* Step 4: Queued */}
            <div className="relative flex items-start gap-3.5 opacity-60">
              <div className="absolute -left-[30px] top-0.5 w-6 h-6 rounded-full bg-[#201f20] border border-white/20 flex items-center justify-center text-zinc-400 z-10">
                <Clock className="w-3 h-3" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-zinc-300">
                  4. Report Generation
                </h3>
                <p className="text-xs text-[#849495] font-mono mt-0.5">
                  Queued
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* ACTIVE SUB-TASKS */}
        <div>
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="label-caps text-xs text-[#849495] tracking-wider uppercase font-semibold">
              Active Sub-Tasks (2)
            </span>
            <button
              onClick={() => setIsEnginePaused(!isEnginePaused)}
              className="text-xs font-mono text-[#b9cacb] hover:text-white flex items-center gap-1.5 transition-colors"
            >
              {isEnginePaused ? (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Resume Engine</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Pause Engine</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-3.5">
            {/* Sub-task 1: WebSearch */}
            <div className="rounded-2xl bg-[#161618] border border-white/[0.08] p-5 shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <span className="label-caps px-2.5 py-1 rounded-lg bg-cyan-950/60 border border-cyan-500/30 text-[11px] font-mono text-cyan-300 flex items-center gap-1.5">
                  <RotateCcw className="w-3 h-3 animate-spin" />
                  Researching
                </span>
                <span className="label-caps text-xs text-[#849495] font-mono">
                  Tool: WebSearch
                </span>
              </div>

              <p className="text-sm text-[#e5e2e3] font-normal leading-relaxed">
                Querying API for transaction volume data in Nigerian corridors.
              </p>

              <div>
                <div className="flex justify-between text-xs font-mono text-[#849495] mb-1.5">
                  <span>Processing nodes</span>
                  <span className="text-cyan-300 font-bold">78%</span>
                </div>
                <div className="w-full h-1.5 bg-[#2a2a2b] rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-cyan-500 to-[#00f0ff] rounded-full w-[78%] transition-all duration-500 shadow-[0_0_8px_rgba(0,240,255,0.6)]" />
                </div>
              </div>
            </div>

            {/* Sub-task 2: CodeInterpreter / Sandbox */}
            <div className="rounded-2xl bg-[#161618] border border-white/[0.08] p-5 shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <span className="label-caps px-2.5 py-1 rounded-lg bg-purple-950/60 border border-purple-500/30 text-[11px] font-mono text-purple-300 flex items-center gap-1.5">
                  <Code2 className="w-3 h-3" />
                  Analyzing
                </span>
                <span className="label-caps text-xs text-[#849495] font-mono">
                  Tool: CodeInterpreter
                </span>
              </div>

              <p className="text-sm text-[#e5e2e3] font-normal leading-relaxed">
                Parsing initial JSON response from regulatory database.
              </p>

              {/* Code Snippet Box */}
              <div className="rounded-xl bg-[#0e0e0f] border border-white/[0.06] p-3 font-mono text-xs text-cyan-200/90 leading-relaxed shadow-inner">
                <div>&gt; df = pd.read_json(response)</div>
                <div className="text-purple-300">&gt; df.head()</div>
              </div>
            </div>
          </div>
        </div>

        {/* EXECUTION LOG TERMINAL */}
        <div className="rounded-2xl bg-[#161618] border border-white/[0.08] p-5 shadow-xl">
          <div className="flex items-center gap-2 mb-3 text-xs font-mono text-[#849495] uppercase tracking-wider">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <span>Execution Log</span>
          </div>

          <div className="bg-[#0e0e0f] rounded-xl p-4 font-mono text-[11px] leading-relaxed text-zinc-300 space-y-1.5 max-h-48 overflow-y-auto border border-white/[0.04]">
            <div className="text-zinc-500">[09:41:22] <span className="text-cyan-400">[SYSTEM]</span> Initializing Agent Sandbox...</div>
            <div className="text-zinc-500">[09:41:23] <span className="text-purple-400">[PLANNER]</span> Generated 4-step execution plan.</div>
            <div className="text-zinc-500">[09:41:23] <span className="text-emerald-400">[EXEC]</span> Starting Step 1: Context Analysis</div>
            <div className="text-zinc-500">[09:41:25] <span className="text-emerald-400">[EXEC]</span> Step 1 complete. Retrieved historical priors.</div>
            <div className="text-zinc-500">[09:41:26] <span className="text-cyan-400">[EXEC]</span> Starting Step 2: WebSearch API orchestration...</div>
          </div>
        </div>

      </div>
    </div>
  );
};
