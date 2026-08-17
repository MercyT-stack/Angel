import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  StoredConversation,
  ChatMessage,
  MemoryItem,
  Project,
  LibraryItem,
  AgentTask,
  AuditLogEntry,
  UserProfile,
} from '../types';
import { globalStore } from './store';

let supabaseClient: SupabaseClient | null = null;
let supabaseAdminClient: SupabaseClient | null = null;

export const isSupabaseConfigured = (): boolean => {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  return Boolean(url && anonKey && !url.includes('your-project-ref') && !anonKey.includes('your-anon-public-key'));
};

export const getSupabaseClient = (): SupabaseClient | null => {
  if (!isSupabaseConfigured()) return null;
  if (!supabaseClient) {
    const url = process.env.SUPABASE_URL!;
    const key = process.env.SUPABASE_ANON_KEY!;
    supabaseClient = createClient(url, key, {
      auth: {
        persistSession: false,
      },
    });
  }
  return supabaseClient;
};

export const getSupabaseAdminClient = (): SupabaseClient | null => {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !serviceKey || url.includes('your-project-ref')) return null;

  if (!supabaseAdminClient) {
    supabaseAdminClient = createClient(url, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return supabaseAdminClient;
};

// Default system user ID when running in unified single-user/guest mode
export const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001';

// ============================================================================
// REPOSITORY LAYER (Supabase First with In-Memory / Local Fallback)
// ============================================================================

export const supabaseDb = {
  // 1. User Profiles
  async getProfile(userId: string = DEFAULT_USER_ID): Promise<UserProfile | null> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        const { data, error } = await sb
          .from('profiles')
          .select('*')
          .eq('user_id', userId)
          .single();

        if (data && !error) {
          return {
            id: data.id,
            userId: data.user_id,
            displayName: data.display_name,
            preferredName: data.preferred_name,
            country: data.country,
            timezone: data.timezone,
            language: data.language,
            preferences: data.preferences,
            createdAt: data.created_at,
            updatedAt: data.updated_at,
          };
        }
      } catch (err) {
        console.warn('[Supabase] getProfile fallback:', err);
      }
    }
    return {
      id: 'profile-default',
      userId: DEFAULT_USER_ID,
      displayName: 'Mercy Brown',
      preferredName: 'Mercy',
      country: 'Global Citizen (US / Korea / Nigeria / SA)',
      timezone: 'UTC',
      language: 'en-US',
      preferences: { theme: 'dark', voice: 'Kore', wake_word_enabled: true },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  },

  async updateProfile(userId: string = DEFAULT_USER_ID, profileData: Partial<UserProfile>): Promise<UserProfile> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        const payload: any = {
          updated_at: new Date().toISOString(),
        };
        if (profileData.displayName !== undefined) payload.display_name = profileData.displayName;
        if (profileData.preferredName !== undefined) payload.preferred_name = profileData.preferredName;
        if (profileData.country !== undefined) payload.country = profileData.country;
        if (profileData.timezone !== undefined) payload.timezone = profileData.timezone;
        if (profileData.language !== undefined) payload.language = profileData.language;
        if (profileData.preferences !== undefined) payload.preferences = profileData.preferences;

        const { data, error } = await sb
          .from('profiles')
          .upsert({ user_id: userId, ...payload }, { onConflict: 'user_id' })
          .select()
          .single();

        if (data && !error) {
          return {
            id: data.id,
            userId: data.user_id,
            displayName: data.display_name,
            preferredName: data.preferred_name,
            country: data.country,
            timezone: data.timezone,
            language: data.language,
            preferences: data.preferences,
            createdAt: data.created_at,
            updatedAt: data.updated_at,
          };
        }
      } catch (err) {
        console.warn('[Supabase] updateProfile fallback:', err);
      }
    }
    return {
      id: 'profile-default',
      userId,
      displayName: profileData.displayName || 'Mercy Brown',
      preferredName: profileData.preferredName || 'Mercy',
      country: profileData.country || 'Global Citizen',
      timezone: profileData.timezone || 'UTC',
      language: profileData.language || 'en-US',
      preferences: profileData.preferences || {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  },

  // 2. Conversations
  async getConversations(userId: string = DEFAULT_USER_ID): Promise<StoredConversation[]> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        const { data: convs, error } = await sb
          .from('conversations')
          .select('*, messages(*)')
          .order('updated_at', { ascending: false });

        if (convs && !error && convs.length > 0) {
          return convs.map((c: any) => ({
            id: c.id,
            title: c.title,
            summary: c.summary,
            projectId: c.project_id,
            isPinned: c.is_pinned,
            isArchived: c.is_archived,
            isLiveSession: c.is_live_session,
            tags: c.tags || ['General'],
            messageCount: Array.isArray(c.messages) ? c.messages.length : 0,
            messages: (c.messages || [])
              .sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
              .map((m: any) => ({
                id: m.id,
                sender: m.role === 'assistant' ? 'angel' : (m.role as any),
                text: m.content,
                timestamp: m.created_at,
                audioBase64: m.audio_base64,
                imageUrl: m.image_url,
                sources: m.sources,
                feedback: m.feedback,
                attachments: m.metadata?.attachments,
              })),
            createdAt: c.created_at,
            updatedAt: c.updated_at,
          }));
        }
      } catch (err) {
        console.warn('[Supabase] getConversations fallback:', err);
      }
    }
    return globalStore.conversations;
  },

  async saveConversation(conv: StoredConversation, userId: string = DEFAULT_USER_ID): Promise<StoredConversation> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        const { error: convErr } = await sb.from('conversations').upsert(
          {
            id: conv.id,
            user_id: userId,
            title: conv.title,
            summary: conv.summary || '',
            project_id: conv.projectId || null,
            is_pinned: !!conv.isPinned,
            is_archived: !!conv.isArchived,
            is_live_session: !!conv.isLiveSession,
            tags: conv.tags || ['General'],
            updated_at: conv.updatedAt || new Date().toISOString(),
          },
          { onConflict: 'id' }
        );

        if (!convErr && Array.isArray(conv.messages) && conv.messages.length > 0) {
          const msgsPayload = conv.messages.map((m) => ({
            id: m.id,
            conversation_id: conv.id,
            user_id: userId,
            role: m.sender === 'angel' ? 'assistant' : m.sender,
            content: m.text,
            input_type: m.audioBase64 ? 'voice' : m.imageUrl ? 'image' : 'text',
            audio_base64: m.audioBase64 || null,
            image_url: m.imageUrl || null,
            sources: m.sources || null,
            feedback: m.feedback || null,
            metadata: { attachments: m.attachments },
            created_at: m.timestamp || new Date().toISOString(),
          }));

          await sb.from('messages').upsert(msgsPayload, { onConflict: 'id' });
        }
      } catch (err) {
        console.warn('[Supabase] saveConversation error:', err);
      }
    }

    // Mirror in globalStore for memory cache
    const idx = globalStore.conversations.findIndex((c) => c.id === conv.id);
    if (idx >= 0) {
      globalStore.conversations[idx] = conv;
    } else {
      globalStore.conversations.unshift(conv);
    }
    return conv;
  },

  async saveMessage(conversationId: string, message: ChatMessage, userId: string = DEFAULT_USER_ID): Promise<void> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        await sb.from('messages').upsert(
          {
            id: message.id,
            conversation_id: conversationId,
            user_id: userId,
            role: message.sender === 'angel' ? 'assistant' : message.sender,
            content: message.text,
            input_type: message.audioBase64 ? 'voice' : message.imageUrl ? 'image' : 'text',
            audio_base64: message.audioBase64 || null,
            image_url: message.imageUrl || null,
            sources: message.sources || null,
            feedback: message.feedback || null,
            metadata: { attachments: message.attachments },
            created_at: message.timestamp || new Date().toISOString(),
          },
          { onConflict: 'id' }
        );

        // Update parent conversation timestamp
        await sb
          .from('conversations')
          .update({ updated_at: new Date().toISOString() })
          .eq('id', conversationId);
      } catch (err) {
        console.warn('[Supabase] saveMessage error:', err);
      }
    }

    const conv = globalStore.conversations.find((c) => c.id === conversationId);
    if (conv) {
      const mIdx = conv.messages.findIndex((m) => m.id === message.id);
      if (mIdx >= 0) {
        conv.messages[mIdx] = message;
      } else {
        conv.messages.push(message);
      }
      conv.messageCount = conv.messages.length;
      conv.updatedAt = new Date().toISOString();
    }
  },

  async deleteConversation(id: string, userId: string = DEFAULT_USER_ID): Promise<boolean> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        await sb.from('conversations').delete().eq('id', id);
      } catch (err) {
        console.warn('[Supabase] deleteConversation error:', err);
      }
    }
    globalStore.conversations = globalStore.conversations.filter((c) => c.id !== id);
    return true;
  },

  // 3. Memories (Explicit User Long-Term Memory)
  async getMemories(userId: string = DEFAULT_USER_ID, activeOnly: boolean = true): Promise<MemoryItem[]> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        let query = sb.from('memories').select('*');
        if (activeOnly) {
          query = query.eq('active', true);
        }
        const { data, error } = await query.order('created_at', { ascending: false });
        if (data && !error && data.length > 0) {
          return data.map((m: any) => ({
            id: m.id,
            category: m.category,
            content: m.memory,
            timestamp: m.created_at,
            importance: m.importance,
            projectId: m.project_id,
            active: m.active,
          }));
        }
      } catch (err) {
        console.warn('[Supabase] getMemories fallback:', err);
      }
    }
    return globalStore.memories;
  },

  async saveMemory(memory: MemoryItem, userId: string = DEFAULT_USER_ID): Promise<MemoryItem> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        await sb.from('memories').upsert(
          {
            id: memory.id,
            user_id: userId,
            memory: memory.content,
            category: memory.category || 'personal',
            importance: memory.importance || 'medium',
            active: memory.active !== false,
            project_id: memory.projectId || null,
            created_at: memory.timestamp || new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );
      } catch (err) {
        console.warn('[Supabase] saveMemory error:', err);
      }
    }

    const idx = globalStore.memories.findIndex((m) => m.id === memory.id);
    if (idx >= 0) {
      globalStore.memories[idx] = memory;
    } else {
      globalStore.memories.unshift(memory);
    }
    return memory;
  },

  async deleteMemory(id: string, userId: string = DEFAULT_USER_ID): Promise<boolean> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        await sb.from('memories').delete().eq('id', id);
      } catch (err) {
        console.warn('[Supabase] deleteMemory error:', err);
      }
    }
    globalStore.memories = globalStore.memories.filter((m) => m.id !== id);
    return true;
  },

  async clearAllMemories(userId: string = DEFAULT_USER_ID): Promise<boolean> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        await sb.from('memories').delete().eq('user_id', userId);
      } catch (err) {
        console.warn('[Supabase] clearAllMemories error:', err);
      }
    }
    globalStore.memories = [];
    return true;
  },

  // 4. Projects
  async getProjects(userId: string = DEFAULT_USER_ID): Promise<Project[]> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        const { data, error } = await sb.from('projects').select('*').order('updated_at', { ascending: false });
        if (data && !error && data.length > 0) {
          return data.map((p: any) => ({
            id: p.id,
            name: p.name,
            description: p.description,
            customInstructions: p.custom_instructions,
            color: p.color,
            category: p.category,
            conversationIds: p.conversation_ids || [],
            fileIds: p.file_ids || [],
            taskIds: p.task_ids || [],
            createdAt: p.created_at,
            updatedAt: p.updated_at,
          }));
        }
      } catch (err) {
        console.warn('[Supabase] getProjects fallback:', err);
      }
    }
    return globalStore.projects;
  },

  async saveProject(project: Project, userId: string = DEFAULT_USER_ID): Promise<Project> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        await sb.from('projects').upsert(
          {
            id: project.id,
            user_id: userId,
            name: project.name,
            description: project.description || '',
            custom_instructions: project.customInstructions || '',
            color: project.color || '#00f0ff',
            category: project.category || 'business',
            conversation_ids: project.conversationIds || [],
            file_ids: project.fileIds || [],
            task_ids: project.taskIds || [],
            created_at: project.createdAt || new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );
      } catch (err) {
        console.warn('[Supabase] saveProject error:', err);
      }
    }
    const idx = globalStore.projects.findIndex((p) => p.id === project.id);
    if (idx >= 0) {
      globalStore.projects[idx] = project;
    } else {
      globalStore.projects.unshift(project);
    }
    return project;
  },

  async deleteProject(id: string, userId: string = DEFAULT_USER_ID): Promise<boolean> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        await sb.from('projects').delete().eq('id', id);
      } catch (err) {
        console.warn('[Supabase] deleteProject error:', err);
      }
    }
    globalStore.projects = globalStore.projects.filter((p) => p.id !== id);
    return true;
  },

  // 5. Library Items
  async getLibrary(userId: string = DEFAULT_USER_ID): Promise<LibraryItem[]> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        const { data, error } = await sb.from('library_items').select('*').order('created_at', { ascending: false });
        if (data && !error && data.length > 0) {
          return data.map((l: any) => ({
            id: l.id,
            name: l.name,
            type: l.type,
            mimeType: l.mime_type,
            size: l.size,
            content: l.content,
            summary: l.summary,
            projectId: l.project_id,
            conversationId: l.conversation_id,
            isGenerated: l.is_generated,
            tags: l.tags || [],
            createdAt: l.created_at,
            updatedAt: l.updated_at,
          }));
        }
      } catch (err) {
        console.warn('[Supabase] getLibrary fallback:', err);
      }
    }
    return globalStore.library;
  },

  async saveLibraryItem(item: LibraryItem, userId: string = DEFAULT_USER_ID): Promise<LibraryItem> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        await sb.from('library_items').upsert(
          {
            id: item.id,
            user_id: userId,
            name: item.name,
            type: item.type,
            mime_type: item.mimeType,
            size: item.size,
            content: item.content,
            summary: item.summary || '',
            project_id: item.projectId || null,
            conversation_id: item.conversationId || null,
            is_generated: !!item.isGenerated,
            tags: item.tags || [],
            created_at: item.createdAt || new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );
      } catch (err) {
        console.warn('[Supabase] saveLibraryItem error:', err);
      }
    }
    const idx = globalStore.library.findIndex((l) => l.id === item.id);
    if (idx >= 0) {
      globalStore.library[idx] = item;
    } else {
      globalStore.library.unshift(item);
    }
    return item;
  },

  async deleteLibraryItem(id: string, userId: string = DEFAULT_USER_ID): Promise<boolean> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        await sb.from('library_items').delete().eq('id', id);
      } catch (err) {
        console.warn('[Supabase] deleteLibraryItem error:', err);
      }
    }
    globalStore.library = globalStore.library.filter((l) => l.id !== id);
    return true;
  },

  // 6. Audit Logs
  async getAuditLogs(userId: string = DEFAULT_USER_ID): Promise<AuditLogEntry[]> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        const { data, error } = await sb.from('audit_logs').select('*').order('timestamp', { ascending: false }).limit(100);
        if (data && !error && data.length > 0) {
          return data.map((a: any) => ({
            id: a.id,
            timestamp: a.timestamp,
            toolName: a.tool_name,
            action: a.action,
            scope: a.scope,
            status: a.status,
            parameters: a.parameters,
            resultSummary: a.result_summary,
            executionDurationMs: a.execution_duration_ms,
            verified: a.verified,
            taskId: a.task_id,
            userEmail: a.user_email,
          }));
        }
      } catch (err) {
        console.warn('[Supabase] getAuditLogs fallback:', err);
      }
    }
    return globalStore.auditLogs;
  },

  async saveAuditLog(log: AuditLogEntry, userId: string = DEFAULT_USER_ID): Promise<void> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      try {
        await sb.from('audit_logs').insert({
          id: log.id,
          user_id: userId,
          timestamp: log.timestamp || new Date().toISOString(),
          tool_name: log.toolName,
          action: log.action,
          scope: log.scope,
          status: log.status,
          parameters: log.parameters,
          result_summary: log.resultSummary,
          execution_duration_ms: log.executionDurationMs,
          verified: log.verified,
          task_id: log.taskId,
          user_email: log.userEmail,
        });
      } catch (err) {
        console.warn('[Supabase] saveAuditLog error:', err);
      }
    }
    globalStore.auditLogs.unshift(log);
  },
};
