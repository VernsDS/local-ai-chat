import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { api, json } from '@/lib/utils/client';
import type { Settings } from '@/types/chat';

export function SettingsDialog({ value, models, close, saved, discovered }: { value: Settings; models: string[]; close: () => void; saved: (settings: Settings) => void; discovered: (models: string[]) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(value);
  const [key, setKey] = useState('');
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState('');
  const [failure, setFailure] = useState('');
  useEffect(() => { dialog.current?.showModal(); }, []);
  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => setDraft(previous => ({ ...previous, [key]: value }));
  async function save(event: FormEvent) {
    event.preventDefault(); setPending(true); setFailure('');
    try { saved(await api<Settings>('/api/provider', json('POST', { ...draft, apiKey: key }))); close(); }
    catch (cause) { setFailure((cause as Error).message); }
    finally { setPending(false); }
  }
  async function test() {
    setStatus(''); setFailure(''); setPending(true);
    try {
      const result = await api<{ models: string[] }>('/api/provider/test', { method: 'POST' });
      discovered(result.models); setStatus(`Connected · ${result.models.length} models available.`);
    } catch (cause) { setFailure((cause as Error).message); }
    finally { setPending(false); }
  }
  return <dialog ref={dialog} onCancel={close} aria-labelledby="settings-title" className="m-auto max-h-[90dvh] w-[min(94vw,36rem)] overflow-auto rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-6 text-[var(--fg)] backdrop:bg-black/65">
    <form onSubmit={save} className="grid gap-4"><div><h2 id="settings-title" className="text-xl font-semibold">Settings</h2><p className="mt-1 text-sm text-[var(--muted)]">Configure Fahriapiai and your chat defaults.</p></div>
      <label>API base URL<input className="field mt-1" type="url" required value={draft.baseUrl} onChange={event => update('baseUrl', event.target.value)}/></label>
      <label>API key<input className="field mt-1" type="password" autoComplete="off" required={!value.configured || draft.baseUrl !== value.baseUrl} placeholder={value.configured ? 'Leave blank to keep saved key' : 'Enter your provider key'} value={key} onChange={event => setKey(event.target.value)}/></label>
      <label>Default model<input className="field mt-1" list="model-ids" required maxLength={256} placeholder="Enter a model ID" value={draft.defaultModel} onChange={event => update('defaultModel', event.target.value)}/></label>
      <datalist id="model-ids">{models.map(id => <option key={id} value={id}/>)}</datalist>
      <label>System prompt<textarea className="field mt-1" rows={3} maxLength={16000} placeholder="Instructions for new chats" value={draft.systemPrompt} onChange={event => update('systemPrompt', event.target.value)}/></label>
      <div className="grid grid-cols-2 gap-3"><label>Temperature<input className="field mt-1" type="number" required step="0.01" min={0} max={2} value={Number.isFinite(draft.temperature) ? draft.temperature : ''} onChange={event => update('temperature', event.target.valueAsNumber)}/></label><label>Max output tokens<input className="field mt-1" type="number" required min={1} max={200000} value={Number.isFinite(draft.maxTokens) ? draft.maxTokens : ''} onChange={event => update('maxTokens', event.target.valueAsNumber)}/></label></div>
      <label>Theme<select className="field mt-1" value={draft.theme} onChange={event => update('theme', event.target.value as Settings['theme'])}><option value="dark">Dark</option><option value="light">Light</option><option value="system">System</option></select></label>
      {failure && <p role="alert" className="text-sm text-[var(--danger)]">{failure}</p>}{status && <p role="status" className="text-sm">{status}</p>}
      <div className="flex flex-wrap justify-end gap-2"><Button variant="outline" disabled={!value.configured || pending} onClick={test}>Test saved connection</Button><Button variant="ghost" onClick={close}>Cancel</Button><Button type="submit" disabled={pending}>Save settings</Button></div>
    </form>
  </dialog>;
}
