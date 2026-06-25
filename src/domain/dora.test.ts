import { describe, expect, it } from 'vitest';
import {
  changeFailureRatePct,
  computeDoraMetrics,
  deploymentFrequencyPerDay,
  leadTimeForChangesHours,
  meanTimeToRestoreHours,
  type Deployment,
} from './dora.js';

function makeDeployment(overrides: Partial<Deployment> = {}): Deployment {
  return {
    id: 'dep-1',
    firstCommitAt: '2026-01-01T00:00:00.000Z',
    deployedAt: '2026-01-01T02:00:00.000Z',
    success: true,
    ...overrides,
  };
}

describe('deploymentFrequencyPerDay', () => {
  it('divides deployment count by the period in days', () => {
    const deployments = [makeDeployment(), makeDeployment(), makeDeployment({ id: 'd3' })];
    expect(deploymentFrequencyPerDay(deployments, 3)).toBe(1);
  });

  it('returns 0 for a non-positive period', () => {
    expect(deploymentFrequencyPerDay([makeDeployment()], 0)).toBe(0);
  });
});

describe('leadTimeForChangesHours', () => {
  it('computes the median lead time in hours', () => {
    const deployments = [
      makeDeployment({
        firstCommitAt: '2026-01-01T00:00:00.000Z',
        deployedAt: '2026-01-01T01:00:00.000Z',
      }),
      makeDeployment({
        firstCommitAt: '2026-01-01T00:00:00.000Z',
        deployedAt: '2026-01-01T03:00:00.000Z',
      }),
      makeDeployment({
        firstCommitAt: '2026-01-01T00:00:00.000Z',
        deployedAt: '2026-01-01T05:00:00.000Z',
      }),
    ];
    expect(leadTimeForChangesHours(deployments)).toBe(3);
  });

  it('averages the two middle values for an even sample', () => {
    const deployments = [
      makeDeployment({ deployedAt: '2026-01-01T02:00:00.000Z' }),
      makeDeployment({ deployedAt: '2026-01-01T04:00:00.000Z' }),
    ];
    expect(leadTimeForChangesHours(deployments)).toBe(3);
  });
});

describe('changeFailureRatePct', () => {
  it('returns the percentage of failed deployments', () => {
    const deployments = [
      makeDeployment({ success: true }),
      makeDeployment({ success: false }),
      makeDeployment({ success: true }),
      makeDeployment({ success: true }),
    ];
    expect(changeFailureRatePct(deployments)).toBe(25);
  });

  it('returns 0 for an empty list', () => {
    expect(changeFailureRatePct([])).toBe(0);
  });
});

describe('meanTimeToRestoreHours', () => {
  it('averages restore time across failed deployments only', () => {
    const deployments = [
      makeDeployment({ success: true }),
      makeDeployment({
        success: false,
        deployedAt: '2026-01-01T00:00:00.000Z',
        restoredAt: '2026-01-01T02:00:00.000Z',
      }),
      makeDeployment({
        success: false,
        deployedAt: '2026-01-01T00:00:00.000Z',
        restoredAt: '2026-01-01T04:00:00.000Z',
      }),
    ];
    expect(meanTimeToRestoreHours(deployments)).toBe(3);
  });

  it('returns 0 when there are no failures with restore times', () => {
    expect(meanTimeToRestoreHours([makeDeployment({ success: true })])).toBe(0);
  });
});

describe('computeDoraMetrics', () => {
  it('classifies a fast, reliable team as Elite', () => {
    const deployments = Array.from({ length: 30 }, (_, i) =>
      makeDeployment({
        id: `dep-${i}`,
        firstCommitAt: '2026-01-01T00:00:00.000Z',
        deployedAt: '2026-01-01T01:00:00.000Z',
        success: true,
      }),
    );

    const metrics = computeDoraMetrics(deployments, 10);

    expect(metrics.sampleSize).toBe(30);
    expect(metrics.deploymentFrequencyPerDay).toBe(3);
    expect(metrics.leadTimeHours).toBe(1);
    expect(metrics.changeFailureRatePct).toBe(0);
    expect(metrics.performanceLevel).toBe('Elite');
  });

  it('downgrades the overall level to the worst individual metric', () => {
    const deployments = [
      makeDeployment({
        id: 'slow',
        firstCommitAt: '2026-01-01T00:00:00.000Z',
        // ~45 days lead time -> Low
        deployedAt: '2026-02-15T00:00:00.000Z',
        success: true,
      }),
    ];

    const metrics = computeDoraMetrics(deployments, 1);
    expect(metrics.performanceLevel).toBe('Low');
  });
});
