import {
  StoredConversation,
  Project,
  LibraryItem,
  AgentTask,
  ConnectedAccount,
  AuditLogEntry,
  MemoryItem,
  ApprovalRequest,
} from '../types';

export class AngelDataStore {
  memories: MemoryItem[] = [
    {
      id: 'mem-1',
      category: 'personal',
      content: 'Prefers concise, high-yield summaries when under high workload.',
      timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
      importance: 'high',
    },
    {
      id: 'mem-2',
      category: 'business',
      content: 'Focuses on high-leverage digital strategy, scalable ventures, and cross-continental trade velocity.',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      importance: 'high',
    },
    {
      id: 'mem-3',
      category: 'health',
      content: 'Tracks circadian rhythm, hydration, and micro-break routines during prolonged deep work sprints.',
      timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
      importance: 'medium',
    },
  ];

  conversations: StoredConversation[] = [
    {
      id: 'conv-init-1',
      title: 'Executive Strategy & Venture Architecture',
      summary: 'Introductory calibration on high-yield strategy, health safeguards, and cross-continental venture intelligence.',
      messageCount: 4,
      createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
      isPinned: true,
      isLiveSession: false,
      tags: ['Strategy', 'Executive'],
      messages: [
        {
          id: 'm-1',
          sender: 'user',
          text: "Angel, glad to connect. What's your top priority when advising me?",
          timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
        },
        {
          id: 'm-2',
          sender: 'angel',
          text: "Simple: protecting your focus, calling out blind spots without sugarcoating, and ensuring your high-stakes decisions compound sustainably.",
          timestamp: new Date(Date.now() - 3540000 * 3).toISOString(),
          feedback: 'up',
        },
        {
          id: 'm-3',
          sender: 'user',
          text: "And when I'm burning the midnight oil?",
          timestamp: new Date(Date.now() - 3480000 * 3).toISOString(),
        },
        {
          id: 'm-4',
          sender: 'angel',
          text: "I step in as your resident doctor. Hydration first, strategic rest second, zero excuses. Burnout is an expensive amateur tax you shouldn't be paying.",
          timestamp: new Date(Date.now() - 3420000 * 3).toISOString(),
          feedback: 'up',
        },
      ],
    },
    {
      id: 'conv-init-2',
      title: 'Live Voice Strategy Calibration',
      summary: 'Spoken dialogue on European & African venture ecosystems, liquidity corridors, and talent acquisition.',
      messageCount: 2,
      createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
      isPinned: false,
      isLiveSession: true,
      tags: ['Voice', 'Global'],
      messages: [
        {
          id: 'm-v1',
          sender: 'user',
          text: "Give me your read on cross-border payment rails in West Africa right now.",
          timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
        },
        {
          id: 'm-v2',
          sender: 'angel',
          text: "The energy in Lagos and Accra is unmatched. Settlement friction is dropping fast with API-first rails. The highest leverage is in direct B2B settlement corridors that cut out dual-FX conversions.",
          timestamp: new Date(Date.now() - 3590000 * 12).toISOString(),
        },
      ],
    },
  ];

  projects: Project[] = [
    {
      id: 'proj-1',
      name: 'Venture Capital & Market Expansion',
      description: 'Strategic analysis, competitive intelligence, and investment memos for global tech ventures.',
      customInstructions: 'Prioritize unit economics, moat durability, and international go-to-market speed.',
      color: '#f59e0b',
      category: 'business',
      conversationIds: ['conv-init-1'],
      fileIds: ['lib-1', 'lib-2'],
      taskIds: ['task-1'],
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      updatedAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 'proj-2',
      name: 'Angel Technical Architecture & Agent Tools',
      description: 'Design and deployment of sandboxed execution environments, document synthesis, and multi-modal voice.',
      customInstructions: 'Maintain strict separation between Angel personality layer, agent tool execution, and granular permission boundaries.',
      color: '#10b981',
      category: 'engineering',
      conversationIds: [],
      fileIds: ['lib-3'],
      taskIds: [],
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];

  library: LibraryItem[] = [
    {
      id: 'lib-1',
      name: 'Global_Fintech_Corridors_2026.pdf',
      type: 'pdf',
      mimeType: 'application/pdf',
      size: 2450000,
      summary: 'Comprehensive market breakdown of real-time payment corridors across Seoul, Singapore, London, and Lagos.',
      projectId: 'proj-1',
      isGenerated: false,
      tags: ['Research', 'Fintech', 'Global'],
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'lib-2',
      name: 'Executive_Q3_Strategic_Memo.md',
      type: 'document',
      mimeType: 'text/markdown',
      size: 42000,
      content: `# Executive Strategic Memo: Q3 Capital Allocation & Growth Trajectory\n\n## 1. Executive Summary\nStrategic positioning across tier-1 markets requires prioritizing high-velocity settlement and automated agentic workflows.\n\n## 2. Core Pillars\n- **Pillar A: Autonomous Infrastructure** - Reduce operational bottlenecks with server-side sandboxing.\n- **Pillar B: Cross-Continental Presence** - Leverage distributed liquidity corridors.\n- **Pillar C: Cognitive Endurance** - Maintain strict health and focus guardrails.`,
      summary: 'Synthesized executive memo outlining Q3 growth priorities and risk mitigations.',
      projectId: 'proj-1',
      isGenerated: true,
      tags: ['Executive', 'Strategy', 'Memo'],
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'lib-3',
      name: 'Agent_Tools_Specification.json',
      type: 'code',
      mimeType: 'application/json',
      size: 15400,
      content: JSON.stringify(
        {
          version: '2.5.0',
          engine: 'Angel Universal Tool Registry',
          scopes: ['READ', 'WRITE', 'EXECUTE', 'SEND', 'DELETE', 'TRANSACTION'],
          sandboxed: true,
        },
        null,
        2
      ),
      summary: 'JSON Schema and execution protocols for Angel agent tools.',
      projectId: 'proj-2',
      isGenerated: true,
      tags: ['Specification', 'Schema'],
      createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    },
  ];

  tasks: AgentTask[] = [
    {
      id: 'task-1',
      title: 'Analyze Cross-Continental Settlement Margins & Synthesize Memo',
      description: 'Decompose global settlement latency data, run statistical benchmarks in sandbox, and generate executive report.',
      status: 'completed',
      projectId: 'proj-1',
      currentStepIndex: 3,
      requiredPermissions: ['READ', 'EXECUTE', 'WRITE'],
      createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      steps: [
        {
          id: 'step-1',
          title: 'Query Global Settlement Data & Extract Metrics',
          status: 'completed',
          toolName: 'web.search',
          outputResult: 'Extracted 14 regional data points across West Africa and Southeast Asia.',
          verified: true,
        },
        {
          id: 'step-2',
          title: 'Execute Statistical Modeling in Sandbox',
          status: 'completed',
          toolName: 'code.execute',
          outputResult: 'Mean settlement speed: 1.4s. Cost variance: -42% vs legacy wire.',
          verified: true,
        },
        {
          id: 'step-3',
          title: 'Generate Formatted Executive Markdown Memo in Library',
          status: 'completed',
          toolName: 'documents.create',
          outputResult: 'Generated Executive_Q3_Strategic_Memo.md (saved to Library).',
          verified: true,
        },
      ],
      result: {
        status: 'success',
        summary: 'All 3 pipeline steps executed and verified. Output saved to Project Library.',
      },
    },
  ];

  approvals: ApprovalRequest[] = [];

  connectedAccounts: ConnectedAccount[] = [
    {
      id: 'acc-google',
      provider: 'google_workspace',
      name: 'Google Workspace',
      description: 'Access Gmail drafts, Google Calendar scheduling, and Drive documents with scoped user approvals.',
      status: 'connected',
      scopes: ['gmail.compose', 'calendar.events', 'drive.readonly'],
      accountEmail: 'mercy.brown.titi@gmail.com',
      lastConnected: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'acc-sandbox',
      provider: 'code_sandbox',
      name: 'Secure Code Sandbox',
      description: 'Isolated container runtime for statistical analysis, Python data modeling, and JavaScript execution.',
      status: 'connected',
      scopes: ['sandbox.execute', 'sandbox.file_io'],
      lastConnected: new Date().toISOString(),
    },
    {
      id: 'acc-search',
      provider: 'web_search',
      name: 'Google Search Grounding Engine',
      description: 'Real-time global web search grounding for verified live information and market citations.',
      status: 'connected',
      scopes: ['search.grounding'],
      lastConnected: new Date().toISOString(),
    },
    {
      id: 'acc-github',
      provider: 'github',
      name: 'GitHub Enterprise / Repositories',
      description: 'Sync project repositories, issue trackers, and pull requests.',
      status: 'needs_setup',
      scopes: ['repo:read', 'issues:write'],
    },
    {
      id: 'acc-custom-api',
      provider: 'custom_api',
      name: 'External Enterprise Webhook Plugin',
      description: 'Custom REST API connector for ERP, CRM, and internal databases.',
      status: 'needs_setup',
      scopes: ['api:read', 'api:write'],
    },
  ];

  auditLogs: AuditLogEntry[] = [
    {
      id: 'log-1',
      timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
      toolName: 'web.search',
      action: 'Query live market settlement data for West Africa & Asia',
      scope: 'READ',
      status: 'success',
      resultSummary: 'Retrieved 8 grounded sources with verified latency indexes.',
      executionDurationMs: 340,
      verified: true,
    },
    {
      id: 'log-2',
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      toolName: 'code.execute',
      action: 'Run Monte Carlo simulation for venture allocation variance',
      scope: 'EXECUTE',
      status: 'success',
      resultSummary: 'Computed 1,000 iterations in sandbox. StdDev: 4.2%.',
      executionDurationMs: 78,
      verified: true,
    },
    {
      id: 'log-3',
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      toolName: 'documents.create',
      action: 'Create Executive_Q3_Strategic_Memo.md',
      scope: 'WRITE',
      status: 'success',
      resultSummary: 'Saved structured markdown report to Library and linked to Project 1.',
      executionDurationMs: 120,
      verified: true,
    },
  ];
}

export const globalStore = new AngelDataStore();
