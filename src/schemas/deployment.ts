import { z } from 'zod';

/**
 * Validation schemas for the metrics API. All external input is validated here,
 * at the system boundary, before it reaches the pure domain layer.
 */

export const deploymentSchema = z
  .object({
    id: z.string().min(1, 'id is required'),
    deployedAt: z.string().datetime({ message: 'deployedAt must be an ISO-8601 datetime' }),
    firstCommitAt: z.string().datetime({ message: 'firstCommitAt must be an ISO-8601 datetime' }),
    success: z.boolean(),
    restoredAt: z
      .string()
      .datetime({ message: 'restoredAt must be an ISO-8601 datetime' })
      .optional(),
  })
  .refine((d) => Date.parse(d.deployedAt) >= Date.parse(d.firstCommitAt), {
    message: 'deployedAt must be on or after firstCommitAt',
    path: ['deployedAt'],
  })
  .refine(
    (d) =>
      d.success ||
      d.restoredAt === undefined ||
      Date.parse(d.restoredAt) >= Date.parse(d.deployedAt),
    {
      message: 'restoredAt must be on or after deployedAt',
      path: ['restoredAt'],
    },
  );

export const metricsRequestSchema = z.object({
  periodDays: z.number().positive('periodDays must be greater than 0'),
  deployments: z.array(deploymentSchema).min(1, 'at least one deployment is required'),
});

export type MetricsRequest = z.infer<typeof metricsRequestSchema>;
