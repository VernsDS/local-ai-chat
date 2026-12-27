export type Conversation = { id: string; title: string; model: string; systemPrompt: string; createdAt: string; updatedAt: string };
export type Message = { id: string; role: 'user' | 'assistant' | 'system'; content: string; createdAt?: string };
export type Chat = { conversation: Conversation; messages: Message[] };
export type Settings = { configured: boolean; baseUrl: string; defaultModel: string; systemPrompt: string; temperature: number; maxTokens: number; theme: 'dark' | 'light' | 'system' };
export type Turn = { action: 'send'; content: string } | { action: 'edit'; messageId: string; content: string } | { action: 'retry' };
