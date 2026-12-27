import { Pencil, RotateCcw } from 'lucide-react';
import { Streamdown } from 'streamdown';
import { code } from '@streamdown/code';
import { Button } from '@/components/ui/button';
import type { Message } from '@/types/chat';

export function Transcript({ messages, busy, edit, regenerate }: { messages: Message[]; busy: boolean; edit: (message: Message) => void; regenerate: () => void }) {
  return <div className="space-y-8" aria-label="Messages">{messages.map((message, index) => {
    const user = message.role === 'user';
    return <article key={message.id} className={user ? 'ml-auto w-fit max-w-[90%] rounded-2xl bg-[var(--hover)] px-4 py-3' : 'min-w-0'}>
      <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">{user ? 'You' : 'Assistant'}
        {user && <Button variant="ghost" aria-label="Edit message" disabled={busy} onClick={() => edit(message)}><Pencil size={13}/></Button>}
        {!user && index === messages.length - 1 && !busy && <Button variant="ghost" aria-label="Regenerate response" onClick={regenerate}><RotateCcw size={14}/></Button>}
      </div>
      {user ? <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{message.content}</p> : <Streamdown className="min-w-0 [overflow-wrap:anywhere]" mode={busy && index === messages.length - 1 ? 'streaming' : 'static'} isAnimating={busy && index === messages.length - 1} plugins={{ code }} skipHtml components={{ img: () => null }}>{message.content || 'Thinking…'}</Streamdown>}
    </article>;
  })}</div>;
}
