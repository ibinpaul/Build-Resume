import pool from '../config/db.js';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import { getJwtSecret, getGeminiApiKey } from '../config/env.js';
import {
  enhanceBulletPoint,
  generateTargetedSummary,
  tailorProfileForRole,
} from '../services/geminiService.js';

const originalJwt = process.env.JWT_SECRET;
const originalGemini = process.env.GEMINI_API_KEY;
const restore = (key, value) => {
  if (value === undefined) delete process.env[key];
  else process.env[key] = value;
};

test('JWT rejects missing, blank, short and placeholder secrets', () => {
  try {
    for (const secret of [undefined, '', 'short', 'your_' + 'x'.repeat(40)]) {
      restore('JWT_SECRET', secret);
      assert.throws(getJwtSecret, /JWT_SECRET must be configured/);
    }
    const randomSecret = randomBytes(32).toString('hex');
    process.env.JWT_SECRET = randomSecret;
    assert.equal(getJwtSecret(), randomSecret);
  } finally {
    restore('JWT_SECRET', originalJwt);
  }
});

test('server refuses to start without a properly configured JWT secret', () => {
  const result = spawnSync(process.execPath, ['server.js'], {
    cwd: new URL('../', import.meta.url),
    env: { ...process.env, JWT_SECRET: '' },
    encoding: 'utf8',
    timeout: 5000,
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /JWT_SECRET must be configured/);
  assert.doesNotMatch(result.stdout, /Backend server listening/);
});

test('registration, login and authenticated endpoint work; invalid tokens are rejected', async (t) => {
  const users = new Map();
  t.mock.method(pool, 'query', async (sql, params) => {
    if (sql.includes('INSERT INTO users')) {
      const [full_name, email, password_hash] = params;
      const row = { id: 'test-user-id', full_name, email, password_hash };
      users.set(email, row);
      return { rows: [row] };
    }
    if (sql.includes('WHERE email =')) return { rows: [users.get(params[0])].filter(Boolean) };
    if (sql.includes('WHERE id =')) {
      return { rows: [...users.values()].filter(user => user.id === params[0]) };
    }
    throw new Error('Unexpected database query');
  });
  const secret = randomBytes(32).toString('hex');
  process.env.JWT_SECRET = secret;
  const server = app.listen(0, '127.0.0.1');
  try {
    await new Promise((resolve, reject) => {
      server.once('listening', resolve);
      server.once('error', reject);
    });
    const root = 'http://127.0.0.1:' + server.address().port + '/api/auth';
    const email = 'test@example.invalid';
    const password = randomBytes(18).toString('hex');
    const post = (endpoint, data) => fetch(root + endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const registered = await post('/register', { fullName: 'Test User', email, password });
    assert.equal(registered.status, 201);
    const registration = await registered.json();
    const claims = jwt.verify(registration.token, secret, { algorithms: ['HS256'] });
    assert.equal(claims.email, email);
    const login = await post('/login', { email, password });
    assert.equal(login.status, 200);
    const { token } = await login.json();
    const me = (value) => fetch(root + '/me', { headers: value ? { Authorization: 'Bearer ' + value } : {} });
    assert.equal((await me(token)).status, 200);
    assert.equal((await me()).status, 401);
    const wrongSignature = jwt.sign({ userId: claims.userId }, randomBytes(32).toString('hex'));
    assert.equal((await me(wrongSignature)).status, 403);
    const expired = jwt.sign({ userId: claims.userId }, secret, { expiresIn: -1 });
    assert.equal((await me(expired)).status, 403);
    const unexpectedAlgorithm = jwt.sign({ userId: claims.userId }, secret, { algorithm: 'HS384' });
    assert.equal((await me(unexpectedAlgorithm)).status, 403);
  } finally {
    await new Promise(resolve => server.close(resolve));
    restore('JWT_SECRET', originalJwt);
  }
});

test('Gemini configuration is optional and missing keys fail safely without network calls', async () => {
  try {
    for (const key of [undefined, '', 'your_' + 'example']) {
      restore('GEMINI_API_KEY', key);
      assert.throws(getGeminiApiKey, { statusCode: 503 });
      await assert.rejects(enhanceBulletPoint('sample'), { statusCode: 503 });
      await assert.rejects(generateTargetedSummary({}, 'Engineer'), { statusCode: 503 });
      await assert.rejects(tailorProfileForRole({}, 'Engineer'), { statusCode: 503 });
    }
  } finally {
    restore('GEMINI_API_KEY', originalGemini);
  }
});
