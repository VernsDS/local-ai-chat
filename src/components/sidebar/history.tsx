import { Bot, PanelLeftClose, Plus, Search, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Conversation } from '@/types/chat';

type Props = { items: Conversation[]; active?: string; query: string; busy: boolean; search: (query: string) => void; select: (id: string) => void; create: () => void; close: () => void; settings: () => void };
export function History({ items, active, query, busy, search, select, create, close, settings }: Props) {
  return <aside aria-label="Chat history" className="absolute inset-y-0 left-0 z-20 flex w-72 max-w-[85vw] flex-col border-r border-[var(--line)] bg-[var(--panel)] p-4 shadow-xl sm:relative sm:shadow-none">
    <div className="mb-6 flex items-center gap-3"><Bot size={22} className="text-[var(--accent)]"/><span className="flex-1 font-semibold">Local AI Chat</span><Button variant="ghost" aria-label="Close history" onClick={close}><PanelLeftClose size={17}/></Button></div>
    <Button onClick={create} disabled={busy}><Plus size={16}/> New chat</Button>
    <label className="relative my-4 block"><Search className="absolute left-3 top-3 text-[var(--muted)]" size={16}/><input className="field pl-9" aria-label="Search chats" placeholder="Search chats" maxLength={200} value={query} onChange={event => search(event.target.value)}/></label>
    <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">History</p>
    <div className="flex-1 overflow-y-auto">{items.length === 0 && <p className="px-2 py-3 text-sm text-[var(--muted)]">{query ? 'No matching chats.' : 'No conversations yet.'}</p>}{items.map(item => <button key={item.id} disabled={busy} aria-current={active === item.id} onClick={() => select(item.id)} className="mb-1 w-full truncate rounded-lg px-3 py-2 text-left text-sm hover:bg-[var(--hover)] aria-[current=true]:bg-[var(--hover)] disabled:opacity-60">{item.title}</button>)}</div>
    <Button variant="ghost" onClick={settings} className="mt-3 justify-start border-t border-[var(--line)]"><Settings size={16}/> Settings</Button>
  </aside>;
}
