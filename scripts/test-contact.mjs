/**
 * test-contact.mjs
 * Mock unit tests for api/contact.js with stubbed fetch.
 */
import assert from 'node:assert/strict';
import handler, { resetRateLimit } from '../api/contact.js';

process.env.RESEND_API_KEY = 're_test_key';
process.env.CONTACT_TO_EMAIL = 'owner@example.com';
process.env.CONTACT_FROM_EMAIL = 'onboarding@resend.dev';
process.env.ALLOWED_ORIGINS = 'https://indra.example';

const validPayload = {
  name: 'Recruiter',
  email: 'recruiter@example.com',
  interest: 'UI/UX Design',
  message: 'Interested in discussing a UI/UX role.',
  website: '',
};

function makeRes() {
  return {
    statusCode: 0,
    headers: {},
    body: '',
    setHeader(key, value) {
      this.headers[key] = value;
    },
    end(chunk) {
      this.body = chunk;
    },
    json() {
      return JSON.parse(this.body);
    },
  };
}

function makeReq(overrides = {}) {
  return {
    method: 'POST',
    headers: {
      origin: 'https://indra.example',
      'x-forwarded-for': '203.0.113.10',
      ...overrides.headers,
    },
    body: overrides.body !== undefined ? overrides.body : validPayload,
    ...overrides,
  };
}

let fetchCalls = [];
let fetchStatus = 200;
globalThis.fetch = async (url, init) => {
  fetchCalls.push({ url, init });
  return { ok: fetchStatus >= 200 && fetchStatus < 300, status: fetchStatus };
};

// 1. Wrong method
{
  const res = makeRes();
  await handler(makeReq({ method: 'GET' }), res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.json().ok, false);
}

// 2. Bad origin
{
  const res = makeRes();
  await handler(makeReq({ headers: { origin: 'https://evil.example' } }), res);
  assert.equal(res.statusCode, 403);
  assert.equal(res.json().ok, false);
}

// 3. Honeypot filled
{
  fetchCalls = [];
  const res = makeRes();
  await handler(makeReq({ body: { ...validPayload, website: 'https://spam.example' } }), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.json().ok, true);
  assert.equal(fetchCalls.length, 0);
}

// 4. Invalid input
{
  const res = makeRes();
  await handler(makeReq({ body: { ...validPayload, message: 'short' } }), res);
  assert.equal(res.statusCode, 400);
  assert.equal(res.json().error, 'invalid_input');
}

// 5. Unknown interest
{
  const res = makeRes();
  await handler(makeReq({ body: { ...validPayload, interest: 'Unknown Topic' } }), res);
  assert.equal(res.statusCode, 400);
  assert.equal(res.json().error, 'invalid_input');
}

// 6. Success
{
  resetRateLimit();
  fetchCalls = [];
  fetchStatus = 200;
  const res = makeRes();
  await handler(makeReq(), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.json().ok, true);
  assert.equal(fetchCalls.length, 1);
  const sent = JSON.parse(fetchCalls[0].init.body);
  assert.equal(sent.reply_to, validPayload.email);
  assert.equal(typeof sent.text, 'string');
  assert.ok(sent.text.includes('Interest: UI/UX Design'));
  assert.equal(sent.html, undefined);
}

// 7. Rate limit (5 allowed per 10 min, 6th rejected)
{
  resetRateLimit();
  fetchStatus = 200;
  for (let i = 0; i < 5; i += 1) {
    const res = makeRes();
    await handler(makeReq(), res);
    assert.equal(res.statusCode, 200);
  }
  const blocked = makeRes();
  await handler(makeReq(), blocked);
  assert.equal(blocked.statusCode, 429);
  assert.equal(blocked.json().error, 'rate_limited');
}

// 8. Resend failure
{
  resetRateLimit();
  fetchStatus = 500;
  const res = makeRes();
  await handler(makeReq(), res);
  assert.equal(res.statusCode, 502);
  assert.deepEqual(res.json(), { ok: false, error: 'send_failed' });
}

console.log('All 8 contact function tests passed.');
