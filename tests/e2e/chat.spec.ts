import { expect, test } from '@playwright/test';

test('configures the provider, streams and manages a persistent conversation', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Configure provider' }).click();
  await page.getByLabel('API base URL').fill('http://127.0.0.1:3301/v1');
  await page.getByLabel('API key').fill('e2e-key');
  await page.getByLabel('Default model').fill('local-test');
  await page.getByLabel('System prompt').fill('Test system prompt');
  await page.getByLabel('Temperature').fill('0.5');
  await page.getByLabel('Max output tokens').fill('256');
  await page.getByLabel('Theme').selectOption('light');
  await page.getByRole('button', { name: 'Save settings' }).click();
  await expect(page.locator('main')).toHaveAttribute('data-theme', 'light');

  await page.locator('header').getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Test saved connection' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Connected · 2 models available.' })).toBeVisible();
  await expect(page.getByLabel('API key')).toHaveValue('');
  await page.getByRole('button', { name: 'Cancel' }).click();

  await page.getByRole('button', { name: 'Start a chat' }).click();
  await page.getByLabel('Chat model').selectOption('second-model');
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello workspace');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('article').filter({ hasText: 'second-model: Hello workspace' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Regenerate response' })).toBeVisible();
  await expect(page.getByRole('button', { name: /copy/i })).toBeVisible();

  await page.getByRole('button', { name: 'Edit message' }).click();
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Edited workspace');
  await page.getByRole('button', { name: 'Resend edited message' }).click();
  await expect(page.getByRole('article').filter({ hasText: 'second-model: Edited workspace' })).toBeVisible();
  await page.getByRole('button', { name: 'Regenerate response' }).click();
  await expect(page.getByRole('button', { name: 'Regenerate response' })).toBeVisible();
  await expect(page.getByRole('article').filter({ hasText: 'second-model: Edited workspace' })).toHaveCount(1);

  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Fail this request');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Provider rate limit reached' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Retry last message' })).toBeEnabled();
  await page.getByRole('button', { name: 'Retry last message' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Provider rate limit reached' })).toBeVisible();
  await expect(page.getByRole('article').filter({ hasText: 'Fail this request' })).toHaveCount(1);

  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Stop this response');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText('Partial response')).toBeVisible();
  await page.getByRole('button', { name: 'Stop generation' }).click();
  await expect(page.getByRole('button', { name: 'Stop generation' })).toBeHidden();

  page.once('dialog', dialog => dialog.accept('Renamed workspace'));
  await page.getByRole('button', { name: 'Rename conversation' }).click();
  await expect(page.getByRole('heading', { name: 'Renamed workspace' })).toBeVisible();
  await page.reload();
  await expect(page.locator('main')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('textbox', { name: 'Search chats' }).fill('Edited workspace');
  await page.getByRole('button', { name: 'Renamed workspace' }).click();
  await expect(page.getByRole('article').filter({ hasText: 'second-model: Edited workspace' })).toBeVisible();
  await page.getByLabel('Export conversation').click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export JSON' }).click();
  expect((await download).suggestedFilename()).toBe('Renamed-workspace.json');
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Delete conversation' }).click();
  await expect(page.getByRole('button', { name: 'Renamed workspace' })).toHaveCount(0);
});

test('mobile history can be opened and dismissed', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Close history' }).click();
  await expect(page.getByRole('heading', { name: 'A space to think.' })).toBeVisible();
  await page.getByRole('button', { name: 'Open history' }).click();
  await expect(page.getByRole('complementary', { name: 'Chat history' })).toBeVisible();
});
