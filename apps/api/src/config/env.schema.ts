import { z } from "zod";


export const envSchema = z.object({
    NODE_ENV: z.enum(
        ['development', 'test', 'production']
    ).default('development'),

    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    LOG_LEVEL: z.enum([
        'fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'
    ]).default('info'),

    DATABASE_URL: z.url(),
})

export type Env = z.infer<typeof envSchema>;


export function validateEnv(raw: Record<string, unknown>): Env {
    const result = envSchema.safeParse(raw);

    if (!result.success) {
        const issues = result.error.issues.map((i) => `${i.path.join('.')}:${i.message}`).join('\n');

        throw new Error(`Invalid environment:\n${issues}`);
    }

    return result.data;
}