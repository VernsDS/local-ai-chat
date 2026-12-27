import { createServer } from 'node:http';

createServer(async (request, response) => {
  if (request.url === '/health') return response.end('ok');
  if (request.headers.authorization !== 'Bearer e2e-key') return response.writeHead(401).end('{}');
  if (request.url === '/v1/models') return response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ data: [{ id: 'local-test' }, { id: 'second-model' }] }));
  if (request.url !== '/v1/chat/completions') return response.writeHead(404).end();
  let payload = '';
  for await (const chunk of request) payload += chunk;
  const body = JSON.parse(payload);
  const last = body.messages.at(-1)?.content;
  if (!body.stream || body.messages[0]?.content !== 'Test system prompt' || body.temperature !== 0.5 || body.max_tokens !== 256) return response.writeHead(400).end('{}');
  if (last === 'Fail this request') return response.writeHead(429).end('{}');
  response.writeHead(200, { 'content-type': 'text/event-stream' });
  const send = (content, finishReason = null) => response.write(`data: ${JSON.stringify({ choices: [{ delta: { content }, finish_reason: finishReason }] })}\n\n`);
  send(last === 'Stop this response' ? 'Partial response' : `**${body.model}: ${last}**\n\n`);
  const timer = setTimeout(() => {
    send('```js\nconst value = 42;\n```');
    response.end('data: [DONE]\n\n');
  }, last === 'Stop this response' ? 10000 : 30);
  response.once('close', () => clearTimeout(timer));
}).listen(3301, '127.0.0.1');
