# CaseGuard Rules

## Stack
- NestJS on Fastify only. No Express packages anywhere (banned by lint).
- Prisma is the only ORM. No second data-access library.
- TypeScript strict mode with the flags in `tsconfig.base.json`. No `any` without a written reason.

## Architecture
- Modular monolith: one deployable app, many modules in `apps/api/src/modules`.
- Modules talk to each other only through `index.ts`. No deep imports.
- Layers point inward: `api -> application -> domain`. `infrastructure` implements what `application` needs.
- `domain/` is pure TypeScript: no Nest, no Prisma, no Fastify.
- `common/` and `config/` never import from `modules/`.
- `packages/shared` holds types and contracts only, and never imports from apps.

## Config and logging
- The environment is validated with Zod at boot. Invalid config means the app does not start.
- All logs go through Pino. Secrets (auth headers, cookies) are redacted in logger config.

## Security
- Every endpoint and resolver checks authorization.
- No unvalidated input reaches application code.

## Decisions
- Every important decision gets an ADR in `docs/decisions/`.

## Workflow
- `pnpm check` (typecheck and lint) must pass before every commit.
- Never skip tests, the audit ledger, the outbox, idempotency, sagas, or the DBA drills.