import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { generateVoiceRecordingV2Narration } from './tts-service.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

const PUBLIC_PORT = Number(process.env.DEV_PROXY_PORT || 3000);
const INTERNAL_HOST = '127.0.0.1';
const INTERNAL_PORT = Number(process.env.REMOTION_INTERNAL_PORT || 3001);
const INTERNAL_AUTHORITY = `${INTERNAL_HOST}:${INTERNAL_PORT}`;

const ALLOWED_ORIGINS = new Set();
const ALLOWED_HOSTS = new Set(['localhost', '127.0.0.1']);

if (process.env.APP_URL) {
  try {
    const parsed = new URL(process.env.APP_URL);
    ALLOWED_ORIGINS.add(parsed.origin);
    ALLOWED_HOSTS.add(parsed.host);
  } catch {
    // Ignore malformed APP_URL
  }
}

if (process.env.NG_ALLOWED_HOSTS) {
  for (const rawHost of process.env.NG_ALLOWED_HOSTS.split(',')) {
    const trimmed = rawHost.trim();
    if (trimmed) {
      ALLOWED_HOSTS.add(trimmed);
      ALLOWED_ORIGINS.add(`https://${trimmed}`);
      ALLOWED_ORIGINS.add(`http://${trimmed}`);
    }
  }
}

function isTrustedOrigin(originHeader, reqHeaders) {
  let originUrl;
  try {
    originUrl = new URL(originHeader);
  } catch {
    return false;
  }

  if (ALLOWED_ORIGINS.has(originUrl.origin)) {
    return true;
  }

  if (
    ALLOWED_HOSTS.has(originUrl.host) ||
    ALLOWED_HOSTS.has(originUrl.hostname)
  ) {
    return true;
  }

  const reqHost = reqHeaders.host;
  if (typeof reqHost === 'string' && originUrl.host === reqHost) {
    return true;
  }

  const forwardedHost = reqHeaders['x-forwarded-host'];
  if (typeof forwardedHost === 'string') {
    const primaryForwardedHost = forwardedHost.split(',')[0].trim();
    if (primaryForwardedHost && originUrl.host === primaryForwardedHost) {
      return true;
    }
  }

  if (
    originUrl.protocol === 'https:' &&
    originUrl.hostname.startsWith('ais-') &&
    originUrl.hostname.endsWith('.run.app')
  ) {
    return true;
  }

  return false;
}

function buildProxyHeaders(rawHeaders) {
  const headers = { ...rawHeaders };
  headers.host = INTERNAL_AUTHORITY;

  if (
    typeof rawHeaders.origin === 'string' &&
    isTrustedOrigin(rawHeaders.origin, rawHeaders)
  ) {
    headers.origin = `http://${INTERNAL_AUTHORITY}`;
  }

  return headers;
}

const remotionCliPath = path.join(
  PROJECT_ROOT,
  'node_modules',
  '@remotion',
  'cli',
  'remotion-cli.js'
);

const extraArgs = process.argv.slice(2);
const childEnv = {
  ...process.env,
  PORT: String(INTERNAL_PORT),
};

const studioProcess = spawn(
  process.execPath,
  [
    remotionCliPath,
    'studio',
    '--ipv4',
    '--port',
    String(INTERNAL_PORT),
    '--no-open',
    ...extraArgs,
  ],
  {
    cwd: PROJECT_ROOT,
    env: childEnv,
    stdio: 'inherit',
  }
);

let isShuttingDown = false;

function proxyRequest(req, res, attempt = 0) {
  const headers = buildProxyHeaders(req.headers);

  const proxyReq = http.request(
    {
      hostname: INTERNAL_HOST,
      port: INTERNAL_PORT,
      path: req.url,
      method: req.method,
      headers,
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      if (
        typeof proxyRes.headers['content-type'] === 'string' &&
        proxyRes.headers['content-type'].includes('text/event-stream')
      ) {
        res.flushHeaders();
      }
      proxyRes.pipe(res);
    }
  );

  proxyReq.setTimeout(0);

  proxyReq.on('error', (err) => {
    if (
      err.code === 'ECONNREFUSED' &&
      attempt < 25 &&
      !isShuttingDown &&
      !req.destroyed &&
      (req.method === 'GET' || req.method === 'HEAD')
    ) {
      setTimeout(() => {
        if (!req.destroyed && !res.writableEnded) {
          proxyRequest(req, res, attempt + 1);
        }
      }, 200);
      return;
    }

    if (!res.headersSent) {
      res.writeHead(503, {
        'content-type': 'text/plain; charset=utf-8',
        'retry-after': '1',
      });
    }
    if (!res.writableEnded) {
      res.end('Remotion Studio is starting...');
    }
  });

  res.on('close', () => {
    if (!res.writableEnded && !proxyReq.destroyed) {
      proxyReq.destroy();
    }
  });

  req.pipe(proxyReq);
}

const server = http.createServer(async (req, res) => {
  req.setTimeout(0);
  res.setTimeout(0);

  if (req.method === 'POST' && req.url === '/api/tts/generate-voiceover') {
    try {
      const chunks = [];
      for await (const chunk of req) {
        chunks.push(chunk);
      }
      const rawBody = Buffer.concat(chunks).toString('utf8').trim();
      const body = rawBody ? JSON.parse(rawBody) : {};
      const voiceName = typeof body.voiceName === 'string' ? body.voiceName : 'Nika';
      const model =
        typeof body.model === 'string' ? body.model : 'gemini-3.8-flash-tts';
      const edgeVoiceName =
        typeof body.edgeVoiceName === 'string' ? body.edgeVoiceName : 'fa-IR-DilaraNeural';
      const provider = typeof body.provider === 'string' ? body.provider : 'gemini';
      const result = await generateVoiceRecordingV2Narration({
        projectRoot: PROJECT_ROOT,
        provider,
        model,
        voiceName,
        edgeVoiceName,
      });
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(result));
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: message }));
    }
    return;
  }

  proxyRequest(req, res);
});

server.on('upgrade', (req, clientSocket, head) => {
  const upstream = net.connect(INTERNAL_PORT, INTERNAL_HOST, () => {
    const headers = buildProxyHeaders(req.headers);
    const headerLines = Object.entries(headers)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
      .join('\r\n');

    upstream.write(
      `${req.method} ${req.url} HTTP/${req.httpVersion}\r\n${headerLines}\r\n\r\n`
    );
    if (head && head.length > 0) {
      upstream.write(head);
    }
    upstream.pipe(clientSocket);
    clientSocket.pipe(upstream);
  });

  upstream.on('error', () => {
    clientSocket.destroy();
  });
  clientSocket.on('error', () => {
    upstream.destroy();
  });
});

server.listen(PUBLIC_PORT, '0.0.0.0', () => {
  console.log(
    `Remotion Studio proxy listening on http://0.0.0.0:${PUBLIC_PORT} -> http://${INTERNAL_AUTHORITY}`
  );
});

function shutdown(signal) {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;
  server.close();
  if (!studioProcess.killed) {
    studioProcess.kill(signal);
  }
  setTimeout(() => process.exit(0), 2000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGHUP', () => shutdown('SIGHUP'));

studioProcess.on('exit', (code, signal) => {
  if (isShuttingDown) {
    process.exit(0);
    return;
  }
  isShuttingDown = true;
  server.close();
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 1);
});
