const runtime = globalThis as typeof globalThis & { localAiActiveChats?: Set<string> };
export const activeChats = runtime.localAiActiveChats ??= new Set<string>();
