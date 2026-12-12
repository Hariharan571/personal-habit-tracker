const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { PassThrough } = require('node:stream');
const http = require('node:http');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-key';
const app = require('../server');

/**
 * Invokes the Express app in memory without binding a TCP port,
 * so tests run reliably in restricted or sandboxed environments.
 */
const invokeExpressApp = (method, url, headers = {}) =>
  new Promise((resolve, reject) => {
    const socket = new PassThrough();
    const req = new http.IncomingMessage(socket);
    req.method = method;
    req.url = url;
    req.headers = { host: 'localhost', ...headers };

    const res = new http.ServerResponse(req);
    const chunks = [];

    res.write = (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      return true;
    };

    res.end = (chunk) => {
      if (chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const rawBody = Buffer.concat(chunks).toString('utf8');
      let json = null;
      try {
        json = rawBody ? JSON.parse(rawBody) : null;
      } catch {
        json = rawBody;
      }
      resolve({ status: res.statusCode, body: json });
    };

    app(req, res, (err) => {
      if (err) reject(err);
    });

    req.push(null);
  });

describe('Express API Security & Health Smoke Tests', () => {
  it('GET /api/health returns 200 OK', async () => {
    const res = await invokeExpressApp('GET', '/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('protects private routes (/api/habits, /api/progress, /api/auth/profile) with 401 when unauthenticated', async () => {
    for (const path of ['/api/habits', '/api/progress', '/api/auth/profile']) {
      const res = await invokeExpressApp('GET', path);
      assert.equal(res.status, 401, `Expected 401 for ${path}`);
      assert.equal(res.body.success, false);
    }
  });

  it('rejects invalid JWT Bearer tokens with 401', async () => {
    const res = await invokeExpressApp('GET', '/api/habits', {
      authorization: 'Bearer invalid.jwt.token',
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await invokeExpressApp('GET', '/api/non-existent-endpoint');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });

  it('serves React index.html for client routes when NODE_ENV=production', async () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    delete require.cache[require.resolve('../server')];
    const prodApp = require('../server');

    const { PassThrough } = require('node:stream');
    const http = require('node:http');

    const status = await new Promise((resolve) => {
      const req = new http.IncomingMessage(new PassThrough());
      req.method = 'GET';
      req.url = '/dashboard';
      req.headers = { host: 'localhost' };

      const res = new http.ServerResponse(req);
      res.write = () => true;
      res.end = () => resolve(res.statusCode);
      prodApp(req, res, () => {});
      req.push(null);
    });

    process.env.NODE_ENV = prevEnv;
    delete require.cache[require.resolve('../server')];
    assert.equal(status, 200);
  });
});
