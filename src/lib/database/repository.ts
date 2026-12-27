import { and, asc, desc, eq, gt, sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import type { z } from 'zod';
import { db } from './index';
import { conversations, messages, providerConfigs, settings } from './schema';
import { decrypt, encrypt } from '../security/crypto';
import { preferences, type providerSchema, type chatSchema } from '../validation/schemas';

export function getProvider() {
  return db.select().from(providerConfigs).where(eq(providerConfigs.id, 'primary')).get();
}

export function getPreferences() {
  const row = db.select().from(settings).where(eq(settings.key, 'chat')).get();
  return preferences.parse(row ? JSON.parse(row.value) : {});
}

export function saveProvider(input: z.infer<typeof providerSchema>) {
  const now = new Date();
  const current = getProvider();
  const encryptedApiKey = input.apiKey ? encrypt(input.apiKey) : current?.encryptedApiKey;
  if (!encryptedApiKey) throw new Error('An API key is required.');
  const values = { name: 'Fahriapiai', baseUrl: input.baseUrl, encryptedApiKey, defaultModel: input.defaultModel, updatedAt: now };
  db.transaction(tx => {
    tx.insert(providerConfigs).values({ id: 'primary', ...values, createdAt: now })
      .onConflictDoUpdate({ target: providerConfigs.id, set: values }).run();
    const value = JSON.stringify(preferences.parse(input));
    tx.insert(settings).values({ id: 'chat', key: 'chat', value, updatedAt: now })
      .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: now } }).run();
  });
}

export function providerCredentials() {
  const row = getProvider();
  return row && { baseUrl: row.baseUrl, apiKey: decrypt(row.encryptedApiKey) };
}

export function listConversations(query = '') {
  return db.select().from(conversations).where(query ? sql`instr(lower(${conversations.title}), lower(${query})) > 0 OR EXISTS (
    SELECT 1 FROM ${messages} WHERE ${messages.conversationId} = ${conversations.id} AND instr(lower(${messages.content}), lower(${query})) > 0
  )` : undefined).orderBy(desc(conversations.updatedAt)).all();
}

export function getConversation(id: string) {
  const conversation = db.select().from(conversations).where(eq(conversations.id, id)).get();
  return conversation && { conversation, messages: db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(asc(messages.createdAt), sql`rowid`).all() };
}

export function createConversation(model: string) {
  const now = new Date();
  return db.insert(conversations).values({ id: randomUUID(), title: 'New conversation', model, systemPrompt: getPreferences().systemPrompt, createdAt: now, updatedAt: now }).returning().get();
}

export function renameConversation(id: string, title: string) {
  return db.update(conversations).set({ title, updatedAt: new Date() }).where(eq(conversations.id, id)).returning().get();
}

export function deleteConversation(id: string) {
  return db.delete(conversations).where(eq(conversations.id, id)).run();
}

export function prepareTurn(input: z.infer<typeof chatSchema>) {
  return db.transaction(tx => {
    const current = getConversation(input.conversationId);
    if (!current) return;
    const { conversation, messages: history } = current;
    const now = new Date(Math.max(Date.now(), (history.at(-1)?.createdAt.getTime() ?? 0) + 1));
    let context = history.map(({ role, content }) => ({ role, content }));
    if (input.action === 'send') {
      tx.insert(messages).values({ id: randomUUID(), conversationId: conversation.id, role: 'user', content: input.content, createdAt: now }).run();
      context.push({ role: 'user', content: input.content });
    } else {
      const index = input.action === 'edit'
        ? history.findIndex(message => message.id === input.messageId && message.role === 'user')
        : history.findLastIndex(message => message.role === 'user');
      if (index < 0) return;
      const target = history[index];
      tx.delete(messages).where(and(eq(messages.conversationId, conversation.id), gt(messages.createdAt, target.createdAt))).run();
      context = context.slice(0, index + 1);
      if (input.action === 'edit') {
        tx.update(messages).set({ content: input.content }).where(eq(messages.id, target.id)).run();
        context[index].content = input.content;
      }
    }
    tx.update(conversations).set({ model: input.model, updatedAt: now,
      title: history.length === 0 && input.action === 'send' && conversation.title === 'New conversation' ? input.content.replace(/\s+/g, ' ').slice(0, 75) : conversation.title,
    }).where(eq(conversations.id, conversation.id)).run();
    if (conversation.systemPrompt) context.unshift({ role: 'system', content: conversation.systemPrompt });
    return { context, time: now };
  });
}

export function saveAnswer(id: string, content: string, after: Date) {
  const now = new Date(Math.max(Date.now(), after.getTime() + 1));
  db.transaction(tx => {
    tx.insert(messages).values({ id: randomUUID(), conversationId: id, role: 'assistant', content, createdAt: now }).run();
    tx.update(conversations).set({ updatedAt: now }).where(eq(conversations.id, id)).run();
  });
}
