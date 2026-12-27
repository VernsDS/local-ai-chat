'use client';

import { Bot, Download, PanelLeftOpen, Pencil, Send, Settings as SettingsIcon, Square, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Transcript } from '@/components/chat/transcript';
import { ModelSelect } from '@/components/models/model-select';
import { SettingsDialog } from '@/components/settings/settings-dialog';
import { History } from '@/components/sidebar/history';
import { Button } from '@/components/ui/button';
import { api, json, readTurn } from '@/lib/utils/client';
import type { Chat, Conversation, Message, Settings, Turn } from '@/types/chat';

const initialSettings: Settings = { configured: false, baseUrl: 'https://ai.fahridev.my.id/v1', defaultModel: '', systemPrompt: '', temperature: 0.7, maxTokens: 4096, theme: 'dark' };

export default function Home() {
  const [items, setItems] = useState<Conversation[]>([]);
  const [chat, setChat] = useState<Chat | null>(null);
  const [settings, setSettings] = useState(initialSettings);
  const [models, setModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState('');
  const [query, setQuery] = useState('');
  const [revision, setRevision] = useState(0);
  const [sidebar, setSidebar] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [input, setInput] = useState('');
  const [editing, setEditing] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const request = useRef<AbortController | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const composer = useRef<HTMLTextAreaElement>(null);
  const model = selectedModel || chat?.conversation.model || settings.defaultModel;
  const activeId = chat?.conversation.id;
  const messages = chat?.messages;

  useEffect(() => {
    const controller = new AbortController();
    api<Settings>('/api/provider', { signal: controller.signal }).then(setSettings).catch(cause => { if (!controller.signal.aborted) setError(cause.message); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!settings.configured) return;
    const controller = new AbortController();
    api<{ models: string[] }>('/api/models', { signal: controller.signal }).then(result => setModels(result.models)).catch(() => {
      if (!controller.signal.aborted) setNotice('Model discovery is unavailable. You can enter a model ID in Settings.');
    });
    return () => controller.abort();
  }, [settings]);

  useEffect(() => {
    const controller = new AbortController();
    api<{ conversations: Conversation[] }>(`/api/conversations?q=${encodeURIComponent(query)}`, { signal: controller.signal })
      .then(result => setItems(result.conversations)).catch(cause => { if (!controller.signal.aborted) setError(cause.message); });
    return () => controller.abort();
  }, [query, revision]);

  useEffect(() => {
    const node = viewport.current;
    if (node && stickToBottom.current) node.scrollTop = node.scrollHeight;
  }, [messages]);

  function report(cause: unknown) { setError(cause instanceof Error ? cause.message : 'Something went wrong.'); }
  function resetComposer() { setInput(''); setEditing(undefined); setSelectedModel(''); stickToBottom.current = true; }
  function refresh() { setRevision(previous => previous + 1); }

  async function select(id: string) {
    if (busy || loading) return;
    setLoading(true); setError('');
    try {
      const result = await api<Chat>(`/api/conversations/${id}`);
      resetComposer(); setChat(result);
      if (!window.matchMedia('(min-width: 640px)').matches) setSidebar(false);
    } catch (cause) { report(cause); }
    finally { setLoading(false); }
  }

  async function create() {
    if (busy || loading) return;
    if (!settings.configured) { setShowSettings(true); return; }
    setLoading(true); setError('');
    try {
      const { conversation } = await api<{ conversation: Conversation }>('/api/conversations', json('POST', { model: settings.defaultModel }));
      resetComposer(); setChat({ conversation, messages: [] }); setQuery(''); refresh();
      if (!window.matchMedia('(min-width: 640px)').matches) setSidebar(false);
      requestAnimationFrame(() => composer.current?.focus());
    } catch (cause) { report(cause); }
    finally { setLoading(false); }
  }

  async function generate(turn: Turn) {
    if (!chat || !model || request.current || loading) return;
    const previous = chat;
    const id = chat.conversation.id;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true); setError(''); setInput(''); setEditing(undefined); stickToBottom.current = true;
    const userIndex = turn.action === 'edit' ? chat.messages.findIndex(message => message.id === turn.messageId) : chat.messages.findLastIndex(message => message.role === 'user');
    const next = turn.action === 'send' ? [...chat.messages, { id: 'draft-user', role: 'user' as const, content: turn.content }] : chat.messages.slice(0, userIndex + 1);
    if (turn.action === 'edit' && userIndex >= 0) next[userIndex] = { ...next[userIndex], content: turn.content };
    const pending: Message = { id: 'draft-assistant', role: 'assistant', content: '' };
    setChat({ ...chat, messages: [...next, pending] });
    try {
      const response = await fetch('/api/chat', { ...json('POST', { ...turn, conversationId: id, model }), signal: controller.signal });
      let text = '';
      await readTurn(response, delta => { text += delta; setChat({ ...previous, messages: [...next, { ...pending, content: text }] }); });
    } catch (cause) { if (!controller.signal.aborted) report(cause); }
    finally {
      try { setChat(await api<Chat>(`/api/conversations/${id}`)); }
      catch (cause) { setChat(previous); report(cause); }
      request.current = null; setBusy(false); refresh();
    }
  }

  function submit(event?: FormEvent) {
    event?.preventDefault();
    const content = input.trim();
    if (!content) return;
    void generate(editing ? { action: 'edit', messageId: editing, content } : { action: 'send', content });
  }

  async function rename() {
    if (!activeId || !chat) return;
    const title = window.prompt('Conversation title', chat.conversation.title)?.trim();
    if (!title) return;
    try { const result = await api<{ conversation: Conversation }>(`/api/conversations/${activeId}`, json('PATCH', { title })); setChat(current => current?.conversation.id === activeId ? { ...current, conversation: result.conversation } : current); refresh(); }
    catch (cause) { report(cause); }
  }

  async function remove() {
    if (!activeId || !window.confirm('Delete this conversation and its messages?')) return;
    setLoading(true);
    try { await api(`/api/conversations/${activeId}`, { method: 'DELETE' }); setChat(null); resetComposer(); refresh(); }
    catch (cause) { report(cause); }
    finally { setLoading(false); }
  }

  function download(format: 'md' | 'json') {
    if (!chat) return;
    const body = format === 'json' ? JSON.stringify(chat, null, 2) : `# ${chat.conversation.title}\n\n${chat.messages.map(message => `## ${message.role === 'user' ? 'You' : 'Assistant'}\n\n${message.content}`).join('\n\n')}\n`;
    const url = URL.createObjectURL(new Blob([body], { type: format === 'json' ? 'application/json' : 'text/markdown' }));
    const link = document.createElement('a'); link.href = url; link.download = `${chat.conversation.title.replace(/[^\p{L}\p{N}_-]+/gu, '-').slice(0, 80) || 'conversation'}.${format}`; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <main data-theme={settings.theme} className="workspace relative flex h-dvh overflow-hidden bg-[var(--bg)] text-[var(--fg)]">
    {sidebar && <><button aria-label="Dismiss history" className="absolute inset-0 z-10 bg-black/60 sm:hidden" onClick={() => setSidebar(false)}/><History items={items} active={activeId} query={query} busy={busy || loading} search={setQuery} select={select} create={create} close={() => setSidebar(false)} settings={() => setShowSettings(true)}/></>}
    <section className="flex min-w-0 flex-1 flex-col">
      <header className="flex min-h-16 items-center gap-2 border-b border-[var(--line)] px-3 sm:px-5">
        {!sidebar && <Button variant="ghost" aria-label="Open history" onClick={() => setSidebar(true)}><PanelLeftOpen size={18}/></Button>}
        <div className="min-w-0 flex-1"><h1 className="truncate text-sm font-semibold">{chat?.conversation.title ?? 'Local workspace'}</h1><p className="truncate text-xs text-[var(--muted)]">{model || 'No model configured'}</p></div>
        {chat && <><Button variant="ghost" aria-label="Rename conversation" disabled={busy || loading} onClick={rename}><Pencil size={16}/></Button><details className="relative"><summary className="cursor-pointer list-none rounded-lg p-2 hover:bg-[var(--hover)]" aria-label="Export conversation"><Download size={17}/></summary><div className="absolute right-0 z-10 grid w-40 gap-1 rounded-lg border border-[var(--line)] bg-[var(--panel)] p-2"><Button disabled={busy} variant="ghost" onClick={() => download('md')}>Export Markdown</Button><Button disabled={busy} variant="ghost" onClick={() => download('json')}>Export JSON</Button></div></details><Button variant="ghost" aria-label="Delete conversation" disabled={busy || loading} onClick={remove}><Trash2 size={16}/></Button></>}
        <Button variant="ghost" aria-label="Settings" onClick={() => setShowSettings(true)}><SettingsIcon size={17}/></Button>
      </header>
      <div ref={viewport} className="min-h-0 flex-1 overflow-y-auto" onScroll={event => { const node = event.currentTarget; stickToBottom.current = node.scrollHeight - node.scrollTop - node.clientHeight < 100; }}>
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8">
          {!messages?.length && <div className="grid min-h-[45dvh] place-content-center justify-items-center text-center"><span className="mb-5 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 text-[var(--accent)]"><Bot size={30}/></span><h2 className="text-2xl font-semibold tracking-tight">A space to think.</h2><p className="mt-2 max-w-sm text-sm leading-6 text-[var(--muted)]">Chat with Fahriapiai. Your conversation history is stored on this computer.</p>{!chat && <Button className="mt-5" disabled={loading} onClick={() => settings.configured ? void create() : setShowSettings(true)}>{settings.configured ? 'Start a chat' : 'Configure provider'}</Button>}</div>}
          {messages && <Transcript messages={messages} busy={busy} edit={message => { setEditing(message.id); setInput(message.content); composer.current?.focus(); }} regenerate={() => void generate({ action: 'retry' })}/>}
        </div>
      </div>
      <div className="mx-auto w-full max-w-3xl px-4 pb-4 sm:px-8 sm:pb-6">
        {notice && <p role="status" className="mb-2 text-xs text-[var(--muted)]">{notice}</p>}
        {error && <div className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-[var(--line)] px-3 py-2"><p role="alert" className="text-sm text-[var(--danger)]">{error}</p>{messages?.some(message => message.role === 'user') && <Button variant="outline" disabled={busy} onClick={() => generate({ action: 'retry' })}>Retry last message</Button>}</div>}
        <form onSubmit={submit} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-2 focus-within:border-[var(--accent)]">
          {editing && <div className="flex items-center justify-between px-2 text-xs text-[var(--muted)]">Editing will replace subsequent messages.<Button variant="ghost" onClick={() => { setEditing(undefined); setInput(''); }}>Cancel edit</Button></div>}
          <textarea ref={composer} aria-label="Message" value={input} onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); submit(); } }} disabled={!chat || busy || loading} maxLength={64000} rows={2} placeholder={chat ? 'Message the assistant…' : 'Open or start a conversation'} className="w-full resize-y bg-transparent px-2 py-2 text-sm outline-none placeholder:text-[var(--muted)]"/>
          <div className="flex items-center justify-between gap-2"><ModelSelect model={model} models={models} disabled={busy || loading} select={setSelectedModel}/>{busy ? <Button aria-label="Stop generation" onClick={() => request.current?.abort()}><Square size={16}/></Button> : <Button type="submit" aria-label={editing ? 'Resend edited message' : 'Send message'} disabled={!chat || !input.trim() || !model || loading}><Send size={16}/></Button>}</div>
        </form><p className="mt-2 text-center text-xs text-[var(--muted)]">Enter to send · Shift+Enter for a new line</p>
      </div>
    </section>
    {showSettings && <SettingsDialog value={settings} models={models} close={() => setShowSettings(false)} saved={value => { setSettings(value); setNotice(''); setModels([]); setError(''); }} discovered={ids => { setModels(ids); setNotice(''); }}/>}
  </main>;
}
