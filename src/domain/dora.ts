/**
 * Pure DORA (DevOps Research and Assessment) metric calculations.
 *
 * This module is intentionally free of I/O and framework dependencies so it can
 * be unit-tested in isolation. The HTTP layer ({@link ../routes/metrics.ts})
 * validates input at the boundary and then delegates to these functions.
 */

/** A single production deployment event. */
export interface Deployment {
  /** Unique deployment identifier. */
  readonly id: string;
  /** ISO-8601 timestamp when the change reached production. */
  readonly deployedAt: string;
  /** ISO-8601 timestamp of the first commit included in the change. */
  readonly firstCommitAt: string;
  /** `false` indicates the deployment caused a failure/incident. */
  readonly success: boolean;
  /** ISO-8601 timestamp service was restored, present only for failures. */
  readonly restoredAt?: string;
}

/** DORA performance tiers, from best to worst. */
export type PerformanceLevel = 'Elite' | 'High' | 'Medium' | 'Low';

/** Aggregated DORA metrics for a set of deployments over a period. */
export interface DoraMetrics {
  readonly deploymentFrequencyPerDay: number;
  /** Median lead time for changes, in hours. */
  readonly leadTimeHours: number;
  readonly changeFailureRatePct: number;
  /** Mean time to restore service after a failed deployment, in hours. */
  readonly meanTimeToRestoreHours: number;
  readonly performanceLevel: PerformanceLevel;
  readonly sampleSize: number;
}

const MS_PER_HOUR = 1000 * 60 * 60;
const LEVELS: readonly PerformanceLevel[] = ['Elite', 'High', 'Medium', 'Low'];

function hoursBetween(startIso: string, endIso: string): number {
  return (Date.parse(endIso) - Date.parse(startIso)) / MS_PER_HOUR;
}

function median(values: readonly number[]): number {
  if (values.length === 0) {
    return 0;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1]! + sorted[mid]!) / 2;
  }
  return sorted[mid]!;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Returns the worst (lowest) of the supplied performance levels. */
function worstLevel(levels: readonly PerformanceLevel[]): PerformanceLevel {
  return levels.reduce<PerformanceLevel>(
    (acc, level) => (LEVELS.indexOf(level) > LEVELS.indexOf(acc) ? level : acc),
    'Elite',
  );
}

/** Average number of production deployments per day across the period. */
export function deploymentFrequencyPerDay(
  deployments: readonly Deployment[],
  periodDays: number,
): number {
  if (periodDays <= 0) {
    return 0;
  }
  return deployments.length / periodDays;
}

/** Median time, in hours, from first commit to production deployment. */
export function leadTimeForChangesHours(deployments: readonly Deployment[]): number {
  const leadTimes = deployments.map((d) => hoursBetween(d.firstCommitAt, d.deployedAt));
  return median(leadTimes);
}

/** Percentage of deployments that resulted in a failure. */
export function changeFailureRatePct(deployments: readonly Deployment[]): number {
  if (deployments.length === 0) {
    return 0;
  }
  const failures = deployments.filter((d) => !d.success).length;
  return (failures / deployments.length) * 100;
}

/** Mean time, in hours, to restore service after failed deployments. */
export function meanTimeToRestoreHours(deployments: readonly Deployment[]): number {
  const restoreTimes = deployments
    .filter(
      (d): d is Deployment & { restoredAt: string } => !d.success && d.restoredAt !== undefined,
    )
    .map((d) => hoursBetween(d.deployedAt, d.restoredAt));
  if (restoreTimes.length === 0) {
    return 0;
  }
  const total = restoreTimes.reduce((sum, hours) => sum + hours, 0);
  return total / restoreTimes.length;
}

function classifyDeploymentFrequency(perDay: number): PerformanceLevel {
  if (perDay >= 1) {
    return 'Elite';
  }
  if (perDay >= 1 / 7) {
    return 'High';
  }
  if (perDay >= 1 / 30) {
    return 'Medium';
  }
  return 'Low';
}

function classifyLeadTime(hours: number): PerformanceLevel {
  if (hours < 24) {
    return 'Elite';
  }
  if (hours < 24 * 7) {
    return 'High';
  }
  if (hours < 24 * 30) {
    return 'Medium';
  }
  return 'Low';
}

function classifyChangeFailureRate(pct: number): PerformanceLevel {
  if (pct <= 5) {
    return 'Elite';
  }
  if (pct <= 10) {
    return 'High';
  }
  if (pct <= 15) {
    return 'Medium';
  }
  return 'Low';
}

function classifyMeanTimeToRestore(hours: number): PerformanceLevel {
  if (hours < 1) {
    return 'Elite';
  }
  if (hours < 24) {
    return 'High';
  }
  if (hours < 24 * 7) {
    return 'Medium';
  }
  return 'Low';
}

/**
 * Computes the four DORA metrics plus an overall performance level for a set
 * of deployments. The overall level is the worst of the four individual tiers,
 * reflecting that the weakest metric gates real-world delivery performance.
 */
export function computeDoraMetrics(
  deployments: readonly Deployment[],
  periodDays: number,
): DoraMetrics {
  const frequency = deploymentFrequencyPerDay(deployments, periodDays);
  const leadTime = leadTimeForChangesHours(deployments);
  const failureRate = changeFailureRatePct(deployments);
  const timeToRestore = meanTimeToRestoreHours(deployments);

  const performanceLevel = worstLevel([
    classifyDeploymentFrequency(frequency),
    classifyLeadTime(leadTime),
    classifyChangeFailureRate(failureRate),
    classifyMeanTimeToRestore(timeToRestore),
  ]);

  return {
    deploymentFrequencyPerDay: round2(frequency),
    leadTimeHours: round2(leadTime),
    changeFailureRatePct: round2(failureRate),
    meanTimeToRestoreHours: round2(timeToRestore),
    performanceLevel,
    sampleSize: deployments.length,
  };
}
