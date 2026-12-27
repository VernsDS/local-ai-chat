export function ModelSelect({ model, models, disabled, select }: { model: string; models: string[]; disabled: boolean; select: (model: string) => void }) {
  return <select aria-label="Chat model" className="field max-w-[70%] truncate text-xs" value={model} disabled={disabled} onChange={event => select(event.target.value)}>
    {!model && <option value="">Select a model</option>}{[...new Set([model, ...models])].filter(Boolean).map(id => <option key={id} value={id}>{id}</option>)}
  </select>;
}
