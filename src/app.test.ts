import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';

const app = createApp();

const validBody = {
  periodDays: 7,
  deployments: [
    {
      id: 'dep-1',
      firstCommitAt: '2026-01-01T00:00:00.000Z',
      deployedAt: '2026-01-01T01:00:00.000Z',
      success: true,
    },
    {
      id: 'dep-2',
      firstCommitAt: '2026-01-02T00:00:00.000Z',
      deployedAt: '2026-01-02T03:00:00.000Z',
      success: false,
      restoredAt: '2026-01-02T04:00:00.000Z',
    },
  ],
};

describe('GET /health', () => {
  it('returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('POST /api/metrics/dora', () => {
  it('returns computed metrics for a valid request', async () => {
    const res = await request(app).post('/api/metrics/dora').send(validBody);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      sampleSize: 2,
      changeFailureRatePct: 50,
      meanTimeToRestoreHours: 1,
    });
    expect(['Elite', 'High', 'Medium', 'Low']).toContain(res.body.performanceLevel);
  });

  it('rejects an empty deployments array', async () => {
    const res = await request(app)
      .post('/api/metrics/dora')
      .send({ periodDays: 7, deployments: [] });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('ValidationError');
  });

  it('rejects a malformed deployment', async () => {
    const res = await request(app)
      .post('/api/metrics/dora')
      .send({
        periodDays: 7,
        deployments: [
          { id: 'bad', deployedAt: 'not-a-date', firstCommitAt: 'nope', success: true },
        ],
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('ValidationError');
  });

  it('rejects a non-positive periodDays', async () => {
    const res = await request(app)
      .post('/api/metrics/dora')
      .send({ ...validBody, periodDays: 0 });

    expect(res.status).toBe(400);
  });
});

describe('unknown routes', () => {
  it('returns 404', async () => {
    const res = await request(app).get('/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'NotFound' });
  });
});
